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

    @Volatile
    private var currentExporter: FfmpegExport? = null

    @JavascriptInterface
    fun version(): String = VERSION

    @JavascriptInterface
    fun platform(): String = "android"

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

    /** 返回速度帧缓存目录（JS 侧用此路径构造 PNG 输出路径） */
    @JavascriptInterface
    fun getSpeedFramesDir(): String = speedFramesDir().absolutePath

    /**
     * 批量提取帧：使用 MediaCodec 硬件解码，一次性提取一个视频的所有帧。
     * 比 FFmpeg 软解快 5-10 倍。
     * @param videoPath 视频文件路径
     * @param timestampsJson JSON 数组，如 "[0.5,1.0,1.5]"
     * @param prefix 输出文件名前缀
     * @return 成功返回 "ok"；失败返回 "!" + 错误信息
     */
    @JavascriptInterface
    fun extractSpeedFramesBatch(videoPath: String, timestampsJson: String, prefix: String): String {
        return try {
            val timestamps = org.json.JSONArray(timestampsJson)
            if (timestamps.length() == 0) return "!empty timestamps"

            val outDir = speedFramesDir()
            MediaCodecExtractor.extractFrames(videoPath, timestamps, prefix, outDir)
        } catch (e: Throwable) {
            "!extractSpeedFramesBatch: ${e.message ?: e.javaClass.simpleName}"
        }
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
