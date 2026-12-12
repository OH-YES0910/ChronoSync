package com.chronosync.nativebridge

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.webkit.JavascriptInterface
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.nio.ByteBuffer
import java.util.Locale
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicLong

/**
 * 桥接契约（与 iOS Swift 实现同名同签名）：
 * 网页侧通过 window.NativeBridge.xxx() 调用。
 * - 导出为异步任务：立即返回，进度/结果经 evaluateJavascript 回调
 *   window.__onNativeExport({...})
 * - 文件持久化与桌面版 Tauri 契约一致（persist_file_begin/append/end）
 */
class NativeBridge(private val context: Context) {

    companion object {
        const val VERSION = "phase3-android"
    }

    /** MainActivity 注入：在 UI 线程 evaluateJavascript */
    @Volatile
    var evaluator: ((js: String) -> Unit)? = null

    private val exportExecutor = Executors.newSingleThreadExecutor()

    // 抽帧线程池：2 并发（多视频真并行，同时不会耗尽低端机的硬件解码会话）
    private val extractExecutor = Executors.newFixedThreadPool(2)
    private val extractCancelFlag = AtomicBoolean(false)

    @Volatile
    private var currentExporter: FfmpegExport? = null

    @JavascriptInterface
    fun version(): String = VERSION

    @JavascriptInterface
    fun platform(): String = "android"

    /** 当前应用 versionCode，供更新检查比较 */
    @JavascriptInterface
    fun appVersionCode(): Int = context.packageManager.getPackageInfo(context.packageName, 0).versionCode

    /** 当前应用 versionName（真实版本号，供首页标签显示） */
    @JavascriptInterface
    fun appVersionName(): String = try {
        context.packageManager.getPackageInfo(context.packageName, 0).versionName ?: ""
    } catch (_: Exception) {
        ""
    }

    /** 原生 HTTP GET（异步），绕过 WebView 的 CORS 限制；结果经回调 window.__onHttpGet 返回 */
    @JavascriptInterface
    fun httpGetAsync(url: String, callbackId: String) {
        java.util.concurrent.Executors.newSingleThreadExecutor().execute {
            var result: String
            try {
                if (!url.startsWith("https://") && !url.startsWith("http://")) throw IllegalArgumentException("仅支持 http/https")
                val conn = java.net.URL(url).openConnection() as java.net.HttpURLConnection
                conn.connectTimeout = 15000
                conn.readTimeout = 15000
                conn.instanceFollowRedirects = true
                conn.requestMethod = "GET"
                if (conn.responseCode !in 200..299) throw IllegalStateException("HTTP ${conn.responseCode}")
                result = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                conn.disconnect()
            } catch (e: Exception) {
                result = "!" + (e.message ?: e.javaClass.simpleName)
            }
            val payload = JSONObject().put("id", callbackId).put("text", result)
            evaluator?.invoke("window.__onHttpGet && window.__onHttpGet($payload)")
        }
    }

    /** 用系统浏览器打开外部链接（更新下载等） */
    @JavascriptInterface
    fun openUrl(url: String): Boolean {
        return try {
            val intent = Intent(Intent.ACTION_VIEW, android.net.Uri.parse(url)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    /**
     * 异步流式下载更新包，进度经 evaluateJavascript 回调 window.__onUpdateDownload：
     * {"stage":"progress","pct":n,"downloaded":n,"total":n} / {"stage":"done","path":"..."} / {"stage":"error","error":"..."}
     * 立即返回 true；文件存到缓存目录，安装由 installUpdate 触发。
     */
    @JavascriptInterface
    fun downloadUpdateAsync(url: String, name: String): Boolean {
        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            evaluator?.invoke("window.__onUpdateDownload && window.__onUpdateDownload(${JSONObject().put("stage","error").put("error","仅支持 http/https 链接")})")
            return false
        }
        val safe = name.map { c ->
            if (c.isLetterOrDigit() || c == '.' || c == '-' || c == '_') c else '_'
        }.joinToString("")
        if (safe.isEmpty()) {
            evaluator?.invoke("window.__onUpdateDownload && window.__onUpdateDownload(${JSONObject().put("stage","error").put("error","无效文件名")})")
            return false
        }
        java.util.concurrent.Executors.newSingleThreadExecutor().execute {
            try {
                val conn = java.net.URL(url).openConnection() as java.net.HttpURLConnection
                conn.connectTimeout = 30000
                conn.readTimeout = 30000
                conn.instanceFollowRedirects = true
                conn.connect()
                if (conn.responseCode !in 200..299) throw IllegalStateException("HTTP ${conn.responseCode}")
                val total = conn.contentLength.toLong().coerceAtLeast(0)
                val file = File(context.cacheDir, "update_$safe")
                // 先下到 .part，完整下载后再改名；避免中途失败留下半成品被误认已下载
                val part = File(context.cacheDir, "update_$safe.part")
                if (part.exists()) part.delete()
                val buf = ByteArray(64 * 1024)
                var downloaded = 0L
                var lastEmit = 0L
                conn.inputStream.use { input ->
                    java.io.FileOutputStream(part, false).use { out ->
                        while (true) {
                            val n = input.read(buf)
                            if (n <= 0) break
                            out.write(buf, 0, n)
                            downloaded += n
                            val now = System.currentTimeMillis()
                            if (now - lastEmit > 120) {
                                val pct = if (total > 0) (downloaded * 100 / total).coerceAtMost(100).toInt() else 0
                                val p = JSONObject().put("stage", "progress").put("pct", pct)
                                    .put("downloaded", downloaded).put("total", total)
                                evaluator?.invoke("window.__onUpdateDownload && window.__onUpdateDownload($p)")
                                lastEmit = now
                            }
                        }
                    }
                }
                conn.disconnect()
                if (downloaded < 1024) {
                    part.delete()
                    throw IllegalStateException("下载文件过小")
                }
                // 完整下载后才改名，checkUpdateDownloaded 只认正式名
                if (file.exists()) file.delete()
                if (!part.renameTo(file)) throw IllegalStateException("保存更新包失败")
                val done = JSONObject().put("stage", "done").put("path", file.absolutePath)
                evaluator?.invoke("window.__onUpdateDownload && window.__onUpdateDownload($done)")
            } catch (e: Throwable) {
                val err = JSONObject().put("stage", "error")
                    .put("error", e.message ?: e.javaClass.simpleName)
                evaluator?.invoke("window.__onUpdateDownload && window.__onUpdateDownload($err)")
            }
        }
        return true
    }

    /**
     * 检查更新包是否已下载过：缓存目录里存在同名文件且大小合理，
     * 直接复用其路径，避免每次重开应用重复下载。返回空串表示需要重新下载。
     */
    @JavascriptInterface
    fun checkUpdateDownloaded(name: String): String {
        return try {
            val safe = name.map { c ->
                if (c.isLetterOrDigit() || c == '.' || c == '-' || c == '_') c else '_'
            }.joinToString("")
            if (safe.isEmpty()) return ""
            val file = File(context.cacheDir, "update_$safe")
            if (file.isFile && file.length() >= 1024) file.absolutePath else ""
        } catch (_: Throwable) {
            ""
        }
    }

    /** 安装更新包：把缓存 APK 注册到 Downloads 并用系统安装器打开；成功返回 true */
    @JavascriptInterface
    fun installUpdate(path: String): Boolean {
        return try {
            val src = File(path)
            if (!src.exists()) return false
            var uri: android.net.Uri? = null
            if (android.os.Build.VERSION.SDK_INT >= 29) {
                val values = android.content.ContentValues().apply {
                    put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, src.name)
                    put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/vnd.android.package-archive")
                    put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                        android.os.Environment.DIRECTORY_DOWNLOADS + "/ChronoSync")
                }
                val u = context.contentResolver.insert(
                    android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                if (u != null) {
                    context.contentResolver.openOutputStream(u)?.use { out -> src.inputStream().use { it.copyTo(out) } }
                    uri = u
                }
            }
            if (uri == null) {
                uri = androidx.core.content.FileProvider.getUriForFile(
                    context, "${context.packageName}.fileprovider", src)
            }
            val intent = android.content.Intent(android.content.Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION or
                        android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    // ===== 上传文件持久化（供原生导出读盘，契约同 Tauri）=====

    private fun uploadsDir(): File = File(context.cacheDir, "uploads").apply { mkdirs() }

    /** 成功返回文件路径；失败返回 "!" + 错误信息（JS 侧据此判断） */
    @JavascriptInterface
    fun persistFileBegin(fileName: String): String {
        return try {
            val safe = fileName.map { c ->
                if (c.isLetterOrDigit() || c == '.' || c == '-' || c == '_') c else '_'
            }.joinToString("")
            val f = File(uploadsDir(), "${System.currentTimeMillis()}_$safe")
            f.createNewFile()
            f.absolutePath
        } catch (e: Exception) {
            "!persistFileBegin: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 成功返回空串；失败返回 "!" + 错误信息（常见：base64 块超过 binder 1MB 限制） */
    @JavascriptInterface
    fun persistFileAppend(path: String, dataB64: String): String {
        return try {
            FileOutputStream(File(path), true).use { out ->
                out.write(android.util.Base64.decode(dataB64, android.util.Base64.DEFAULT))
            }
            ""
        } catch (e: Exception) {
            "!persistFileAppend: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    @JavascriptInterface
    fun persistFileEnd(path: String): String {
        return try {
            if (File(path).exists()) "" else "!persistFileEnd: 文件不存在"
        } catch (e: Exception) {
            "!persistFileEnd: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    // ===== 原生导出 =====

    /**
     * 异步导出：进度回调 window.__onNativeExport({"stage":"encode","pct":n,...})，
     * 完成回调 {"stage":"done","result":{size,width,height,frames,elapsedMs,path}}，
     * 失败回调 {"stage":"error","error":str}
     */
    @JavascriptInterface
    fun exportVideoAsync(jobId: Int, paramsJson: String): Boolean {
        exportExecutor.execute {
            val exporter = FfmpegExport(context)
            currentExporter = exporter
            try {
                val res = exporter.run(paramsJson) { pct, frames, total ->
                    val p = JSONObject()
                        .put("stage", "encode")
                        .put("pct", pct)
                        .put("frames", frames)
                        .put("total", total)
                        .put("jobId", jobId)
                    evaluator?.invoke("window.__onNativeExport && window.__onNativeExport($p)")
                }
                val done = JSONObject()
                    .put("stage", "done")
                    .put("jobId", jobId)
                    .put("result", res)
                    .put("engine", res.optString("engine", ""))
                evaluator?.invoke("window.__onNativeExport && window.__onNativeExport($done)")
            } catch (e: Throwable) {
                val err = JSONObject()
                    .put("stage", "error")
                    .put("jobId", jobId)
                    .put("error", e.message ?: e.toString())
                evaluator?.invoke("window.__onNativeExport && window.__onNativeExport($err)")
            } finally {
                currentExporter = null
            }
        }
        return true
    }

    @JavascriptInterface
    fun cancelExport(): Boolean {
        currentExporter?.cancel()
        return true
    }

    /** 把文本（运行日志等）保存到 下载/ChronoSync/，返回可见路径；失败返回空串 */
    @JavascriptInterface
    fun saveTextFile(name: String, content: String): String {
        return try {
            if (android.os.Build.VERSION.SDK_INT >= 29) {
                val safe = name.map { c ->
                    if (c.isLetterOrDigit() || c == '.' || c == '-' || c == '_') c else '_'
                }.joinToString("")
                val values = android.content.ContentValues().apply {
                    put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, safe)
                    put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "text/plain")
                    put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                        android.os.Environment.DIRECTORY_DOWNLOADS + "/ChronoSync")
                    put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1)
                }
                val uri = context.contentResolver.insert(
                    android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values
                ) ?: return ""
                context.contentResolver.openOutputStream(uri)?.use { out ->
                    out.write(content.toByteArray(Charsets.UTF_8))
                } ?: return ""
                values.clear()
                values.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0)
                context.contentResolver.update(uri, values, null, null)
                var actual = safe
                context.contentResolver.query(
                    uri, arrayOf(android.provider.MediaStore.MediaColumns.DISPLAY_NAME),
                    null, null, null)?.use { c -> if (c.moveToFirst()) actual = c.getString(0) ?: safe }
                "/storage/emulated/0/${android.os.Environment.DIRECTORY_DOWNLOADS}/ChronoSync/$actual"
            } else {
                val dir = java.io.File(
                    context.getExternalFilesDir(android.os.Environment.DIRECTORY_DOCUMENTS), "logs"
                ).apply { mkdirs() }
                val f = java.io.File(dir, name)
                f.writeText(content, Charsets.UTF_8)
                f.absolutePath
            }
        } catch (_: Exception) {
            ""
        }
    }

    /** 把导出结果复制到系统下载目录（API 29+ 免权限），返回可见路径，失败返回空串 */
    @JavascriptInterface
    fun publishToDownloads(path: String): String {
        return try {
            if (android.os.Build.VERSION.SDK_INT < 29) return ""
            val src = File(path)
            if (!src.exists()) return ""
            val values = android.content.ContentValues().apply {
                put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, src.name)
                put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "video/mp4")
                put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                    android.os.Environment.DIRECTORY_DOWNLOADS)
            }
            val uri = context.contentResolver.insert(
                android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values
            ) ?: return ""
            context.contentResolver.openOutputStream(uri)?.use { out ->
                src.inputStream().use { it.copyTo(out) }
            } ?: return ""
            (android.os.Environment.getExternalStoragePublicDirectory(
                android.os.Environment.DIRECTORY_DOWNLOADS
            ).absolutePath + "/" + src.name)
        } catch (_: Exception) {
            ""
        }
    }

    // ===== MediaCodec 硬解提取帧（速度曲线扫描用）=====

    private fun speedFramesDir(): File = File(context.cacheDir, "speed_frames").apply { mkdirs() }

    /** 返回速度帧缓存目录（JS 侧用此路径构造 JPEG 输出路径） */
    @JavascriptInterface
    fun getSpeedFramesDir(): String = speedFramesDir().absolutePath

    /**
     * 读取抽出的速度帧为 data URL。Android WebView 以 https 源加载页面，
     * 禁止 file:// 图片，OCR 用 file:// src 会全部加载失败 → 速度曲线显示「暂无速度数据」。
     * 只接受纯文件名（禁止路径穿越），返回 data:image/jpeg;base64,...，失败返回空串。
     */
    @JavascriptInterface
    fun readSpeedFrameBase64(name: String): String {
        return try {
            if (name.isEmpty() || name.contains('/') || name.contains('\\') || name.contains("..")) return ""
            val file = File(speedFramesDir(), name)
            if (!file.isFile) return ""
            val b64 = android.util.Base64.encodeToString(file.readBytes(), android.util.Base64.NO_WRAP)
            "data:image/jpeg;base64,$b64"
        } catch (_: Throwable) {
            ""
        }
    }

    /**
     * 异步批量抽帧（对齐 exportVideoAsync 模式，取代旧的同步版本）：
     * 立即返回 true；进度/结果经 evaluateJavascript 回调 window.__onNativeExtract：
     * {"jobId":n,"stage":"progress","pct":p} / {"jobId":n,"stage":"done"} / {"stage":"error","error":str}
     * 线程池 2 并发实现多视频真并行；前端 30 秒无回调会调 cancelExtract() 兜底防卡死。
     * @return 成功提交返回 true
     */
    @JavascriptInterface
    fun extractSpeedFramesAsync(jobId: Int, videoPath: String, timestampsJson: String, prefix: String): Boolean {
        extractCancelFlag.set(false)
        extractExecutor.execute {
            try {
                val timestamps = org.json.JSONArray(timestampsJson)
                if (timestamps.length() == 0) throw IllegalArgumentException("empty timestamps")
                val lastEmit = AtomicLong(0L)
                val res = MediaCodecExtractor.extractFrames(
                    videoPath, timestamps, prefix, speedFramesDir(),
                    onProgress = { pct ->
                        // 每 400ms 上报一次，避免刷爆 evaluateJavascript
                        val now = System.currentTimeMillis()
                        if (now - lastEmit.getAndSet(now) > 400) {
                            val p = JSONObject().put("jobId", jobId).put("stage", "progress").put("pct", pct)
                            evaluator?.invoke("window.__onNativeExtract && window.__onNativeExtract($p)")
                        }
                    },
                    isCancelled = { extractCancelFlag.get() }
                )
                if (res.startsWith("!")) throw IllegalStateException(res)
                val d = JSONObject().put("jobId", jobId).put("stage", "done")
                evaluator?.invoke("window.__onNativeExtract && window.__onNativeExtract($d)")
            } catch (e: Throwable) {
                val err = JSONObject().put("jobId", jobId).put("stage", "error")
                    .put("error", e.message ?: e.toString())
                evaluator?.invoke("window.__onNativeExtract && window.__onNativeExtract($err)")
            }
        }
        return true
    }

    /** 取消正在进行的抽帧（前端看门狗超时调用），对齐 cancelExport */
    @JavascriptInterface
    fun cancelExtract(): Boolean {
        extractCancelFlag.set(true)
        return true
    }

    /** 清理速度帧缓存目录 */
    @JavascriptInterface
    fun cleanupSpeedFrames(): String {
        return try {
            val dir = speedFramesDir()
            dir.listFiles()?.forEach { it.delete() }
            ""
        } catch (e: Exception) {
            "!cleanupSpeedFrames: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    // ===== 历史记录管理：查看并清理上传缓存/速度帧占用的空间 =====
    // 与桌面 list_storage / delete_storage / clear_storage 契约一致。
    // 只操作 cacheDir/uploads 与 cacheDir/speed_frames 两个已知目录，绝不触碰其它路径。

    private fun knownStorageDirs(): List<File> = listOf(uploadsDir(), speedFramesDir())

    /** 列出缓存文件（JSON 数组字符串，字段 group/name/path/size/modifiedMs），按修改时间倒序；失败返回 "!" + 错误 */
    @JavascriptInterface
    fun listStorage(): String {
        return try {
            val arr = org.json.JSONArray()
            val groups = listOf("uploads" to uploadsDir(), "speedFrames" to speedFramesDir())
            val all = mutableListOf<Pair<String, File>>()
            for ((group, dir) in groups) {
                dir.listFiles()?.filter { it.isFile }?.forEach { all.add(group to it) }
            }
            all.sortByDescending { it.second.lastModified() }
            for ((group, f) in all) {
                arr.put(JSONObject()
                    .put("group", group)
                    .put("name", f.name)
                    .put("path", f.absolutePath)
                    .put("size", f.length())
                    .put("modifiedMs", f.lastModified()))
            }
            arr.toString()
        } catch (e: Throwable) {
            "!listStorage: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 删除单个缓存文件；路径必须在已知缓存目录内（防误删任意路径）；JSON 布尔字符串，失败 "!" + 错误 */
    @JavascriptInterface
    fun deleteStorage(path: String): String {
        return try {
            val f = File(path)
            // canonical 路径 + 分隔符边界，避免前缀相同的兄弟目录（如 uploads_backup）被误判为合法
            val canonical = f.canonicalFile.path
            if (!knownStorageDirs().any { canonical == it.canonicalFile.path ||
                    canonical.startsWith(it.canonicalFile.path + File.separator) }) {
                return "!路径不在缓存目录内，已拒绝删除"
            }
            if (!f.exists()) return "false"
            f.delete().toString()
        } catch (e: Throwable) {
            "!deleteStorage: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 清空全部缓存；返回释放的字节数（十进制字符串），失败返回 "!" + 错误 */
    @JavascriptInterface
    fun clearStorage(): String {
        return try {
            var freed = 0L
            for (dir in knownStorageDirs()) {
                dir.listFiles()?.filter { it.isFile }?.forEach {
                    val size = it.length()
                    if (it.delete()) freed += size
                }
            }
            freed.toString()
        } catch (e: Throwable) {
            "!clearStorage: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    // ===== 历史记录：每次识别结果一条，任务目录内保存 meta.json + 视频原件 =====

    private fun historyRoot(): File = File(context.filesDir, "history").apply { mkdirs() }

    /** 净化历史记录 id：只允许字母数字/下划线/连字符，防目录穿越 */
    private fun safeHistoryId(id: String): String? {
        val safe = id.map { c -> if (c.isLetterOrDigit() || c == '_' || c == '-') c else '_' }.joinToString("")
        return safe.ifEmpty { null }
    }

    /** 保存一条历史记录；成功返回空串，失败返回 "!" + 错误 */
    @JavascriptInterface
    fun saveHistory(id: String, metaJson: String, srcPathsJson: String): String {
        return try {
            val safeId = safeHistoryId(id) ?: return "!无效的记录 id"
            val dir = File(historyRoot(), safeId).apply { mkdirs() }
            val arr = org.json.JSONArray(srcPathsJson)
            for (i in 0 until arr.length()) {
                val src = arr.optString(i, "")
                if (src.isEmpty()) continue
                val sf = File(src)
                if (!sf.exists()) continue
                val ext = sf.extension.ifEmpty { "mp4" }
                sf.copyTo(File(dir, "v$i.$ext"), overwrite = true)
            }
            File(dir, "meta.json").writeText(metaJson, Charsets.UTF_8)
            ""
        } catch (e: Exception) {
            "!saveHistory: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 列出历史记录摘要（JSON 数组字符串，按时间倒序）；失败返回 "!" + 错误 */
    @JavascriptInterface
    fun listHistory(): String {
        return try {
            val items = mutableListOf<JSONObject>()
            historyRoot().listFiles()?.filter { it.isDirectory }?.forEach { dir ->
                val meta = File(dir, "meta.json")
                if (!meta.exists()) return@forEach
                try {
                    val v = JSONObject(meta.readText(Charsets.UTF_8))
                    val size = dir.walkTopDown().filter { it.isFile }.sumOf { it.length() }
                    items.add(JSONObject()
                        .put("id", dir.name)
                        .put("name", v.optString("name", "未命名记录"))
                        .put("module", v.optString("module", ""))
                        .put("createdAt", v.optLong("createdAt", 0))
                        .put("videoCount", v.optJSONArray("videos")?.length() ?: 0)
                        .put("totalSize", size)
                        .put("dir", dir.absolutePath))
                } catch (_: Exception) { }
            }
            items.sortByDescending { it.optLong("createdAt", 0) }
            val out = org.json.JSONArray()
            items.forEach { out.put(it) }
            out.toString()
        } catch (e: Exception) {
            "!listHistory: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 读取一条历史记录的完整 meta（附视频绝对路径）；失败返回 "!" + 错误 */
    @JavascriptInterface
    fun loadHistory(id: String): String {
        return try {
            val safeId = safeHistoryId(id) ?: return "!无效的记录 id"
            val dir = File(historyRoot(), safeId)
            val meta = File(dir, "meta.json")
            if (!meta.exists()) return "!记录不存在"
            val v = JSONObject(meta.readText(Charsets.UTF_8))
            val videos = v.optJSONArray("videos")
            if (videos != null) {
                for (i in 0 until videos.length()) {
                    val item = videos.optJSONObject(i) ?: continue
                    val file = item.optString("file", "")
                    if (file.isNotEmpty()) item.put("absPath", File(dir, file).absolutePath)
                }
            }
            v.toString()
        } catch (e: Exception) {
            "!loadHistory: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 删除一条历史记录；成功返回 "true"/"false"，失败返回 "!" + 错误 */
    @JavascriptInterface
    fun deleteHistory(id: String): String {
        return try {
            val safeId = safeHistoryId(id) ?: return "!无效的记录 id"
            val dir = File(historyRoot(), safeId)
            if (!dir.exists()) return "false"
            dir.deleteRecursively().toString()
        } catch (e: Exception) {
            "!deleteHistory: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 清空全部历史记录；返回释放的字节数（十进制字符串），失败返回 "!" + 错误 */
    @JavascriptInterface
    fun clearHistory(): String {
        return try {
            var freed = 0L
            historyRoot().listFiles()?.filter { it.isDirectory }?.forEach { dir ->
                val size = dir.walkTopDown().filter { it.isFile }.sumOf { it.length() }
                if (dir.deleteRecursively()) freed += size
            }
            freed.toString()
        } catch (e: Exception) {
            "!clearHistory: ${e.message ?: e.javaClass.simpleName}"
        }
    }

    /** 用系统播放器打开导出的视频（媒体库 content:// 打开），成功返回 true */
    @JavascriptInterface
    fun openVideo(path: String): Boolean {
        return try {
            val collection = android.provider.MediaStore.Video.Media.getContentUri(
                android.provider.MediaStore.VOLUME_EXTERNAL_PRIMARY)
            var uri: android.net.Uri? = null
            context.contentResolver.query(
                collection,
                arrayOf(android.provider.MediaStore.Video.Media._ID),
                "${android.provider.MediaStore.Video.Media.DATA} = ?", arrayOf(path), null
            )?.use { c ->
                if (c.moveToFirst()) {
                    uri = android.content.ContentUris.withAppendedId(collection, c.getLong(0))
                }
            }
            if (uri == null) {
                // 未收录（如应用目录产物）：先触发媒体扫描再取
                val latch = java.util.concurrent.CountDownLatch(1)
                var scanned: android.net.Uri? = null
                android.media.MediaScannerConnection.scanFile(
                    context, arrayOf(path), arrayOf("video/mp4")
                ) { _, u -> scanned = u; latch.countDown() }
                latch.await(3, java.util.concurrent.TimeUnit.SECONDS)
                uri = scanned
            }
            if (uri == null) return false
            val intent = android.content.Intent(android.content.Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "video/mp4")
                addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION or
                        android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }
}
