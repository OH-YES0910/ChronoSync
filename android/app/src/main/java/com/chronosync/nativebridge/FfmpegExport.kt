package com.chronosync.nativebridge

import android.content.Context
import android.media.MediaExtractor
import android.media.MediaFormat
import android.os.Environment
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.ceil

/**
 * 原生视频导出：调用内置 ffmpeg（libffmpeg_exec.so，静态编译 8.1.2），
 * 多输入 filter_complex 合成，参数与桌面版 Rust 完全一致：
 * 每路 trim→setpts→scale→setsar→fps→format，再按布局 hstack/vstack/xstack。
 */
class FfmpegExport(private val context: Context) {

    @Volatile
    private var currentProcess: Process? = null

    fun cancel() {
        try { currentProcess?.destroy() } catch (_: Exception) {}
    }

    fun ffmpegBinary(): File {
        val f = File(context.applicationInfo.nativeLibraryDir, "libffmpeg_exec.so")
        require(f.exists()) { "未找到内置 ffmpeg (${f.absolutePath})" }
        return f
    }

    /** paramsJson 与桌面版 invoke('export_video_native') 参数一致 */
    fun run(paramsJson: String, onProgress: ((pct: Int, frames: Int, total: Int) -> Unit)?): JSONObject {
        val started = System.currentTimeMillis()
        val params = JSONObject(paramsJson)
        val inputsArr = params.getJSONArray("inputs")
        val n = inputsArr.length()
        require(n in 2..4) { "需要 2~4 个视频，收到 $n 个" }

        data class Seg(val path: String, val startSec: Double, val endSec: Double, val delaySec: Double = 0.0)
        val inputs = ArrayList<Seg>(n)
        for (i in 0 until n) {
            val o = inputsArr.getJSONObject(i)
            val s = o.optDouble("startSec", 0.0)
            val e = o.optDouble("endSec", 0.0)
            require(e > s) { "存在无效的片段范围" }
            inputs.add(Seg(o.getString("path"), s, e, o.optDouble("delaySec", 0.0)))
        }
        val layout = params.optString("layout", "vertical")
        val targetHeight = params.optInt("targetHeight", 720).coerceIn(240, 2160)
        val fps = params.optInt("targetFps", 30).coerceIn(10, 120)
        val kbps = (params.optInt("bitrateBps", 4_000_000) / 1000).coerceAtLeast(500)

        // 单元格尺寸基于第一个输入源分辨率（与 Rust 一致）
        val (srcW, srcH) = probeSize(inputs[0].path) ?: Pair(1920, 1080)
        val scale = minOf(1.0, targetHeight.toDouble() / srcH)
        var cw = ((srcW * scale).toInt()) and Int.MAX_VALUE - 1
        var ch = ((srcH * scale).toInt()) and Int.MAX_VALUE - 1
        if (cw < 2) cw = 2
        if (ch < 2) ch = 2

        val durs = inputs.map { it.endSec - it.startSec }
        val delays = inputs.map { maxOf(0.0, it.delaySec) }
        val maxDur = durs.max()
        val maxDelay = delays.max()
        // 输出总时长：最长片段 + 最大起始延时（延时的一路前面凑黑场）
        val outDur = maxDur + maxDelay
        val total = ceil(outDur * fps).toInt().coerceAtLeast(1)

        val filter = buildFilter(n, layout, cw, ch, fps, durs, delays)
            ?: throw IllegalArgumentException("不支持的布局/视频数量组合: layout=$layout n=$n")
        val (outW, outH) = canvasSize(layout, n, cw, ch)

        // 输出：先写临时文件，成功后入库公共媒体库 Movies/ChronoSync（相册自动可见）
        val stem = File(inputs[0].path).nameWithoutExtension.ifBlank { "video" }
        val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        val custom = params.optString("outputPath", "")
        val outFile = if (custom.isNotBlank()) File(custom)
                      else File.createTempFile("cs_export_", ".mp4", context.cacheDir)

        // ===== 首选：MediaCodec 硬解 + 硬编（CPU 占用低，3-5倍速） =====
        try {
val mediaCodecInputs = inputs.map {
                    MediaMuxerEncoder.InputSeg(it.path, it.startSec, it.endSec, it.delaySec)
                }
                val result = MediaMuxerEncoder.export(
                    mediaCodecInputs,
                    layout,
                    targetHeight,
                    fps,
                    kbps,
                    outFile,
                    onProgress
                )
                // 入库公共媒体库
                val finalPath = if (custom.isNotBlank()) outFile.absolutePath
                                else publishToGallery(outFile, stem, date)
                // 黑帧自检：抽最终产物的一帧算平均亮度（失败为 null，不影响导出）
                val luma = measureAvgLuma(finalPath)
                return JSONObject()
                    .put("size", result.getLong("size"))
                    .put("width", result.getInt("width"))
                    .put("height", result.getInt("height"))
                    .put("frames", result.getInt("frames"))
                    .put("elapsedMs", result.getLong("elapsedMs"))
                    .put("path", finalPath)
                    .put("avgLuma", luma ?: JSONObject.NULL)
                    .put("engine", "MediaCodec硬解+硬编")
            } catch (e: Throwable) {
                // MediaCodec 失败，回落到 ffmpeg
                android.util.Log.w("FfmpegExport", "MediaCodec 失败，回落 ffmpeg: ${e.toString()}")
            }

            // ===== 回落：FFmpeg 软编（libx264） =====
            val ff = ffmpegBinary()
        var lastErr = "导出失败"
        // 进度写入临时文件再由 Kotlin 轮询：静态构建未启用 pipe 协议，
        // -progress pipe:1 会在解析全局参数时报 "Protocol not found" 直接退出
        val progressFile = File(context.cacheDir, "cs_progress_${System.currentTimeMillis()}.txt")
        progressFile.delete()

        // 静态构建仅含 libx264 编码器；参数与桌面版 libx264 分支一致
        val cmd = mutableListOf<String>().apply {
            add(ff.absolutePath)
            add("-y"); add("-hide_banner"); add("-loglevel"); add("error")
            for (seg in inputs) {
                add("-ss"); add(String.format(Locale.US, "%.3f", seg.startSec))
                add("-i"); add(seg.path)
            }
            add("-filter_complex"); add(filter)
            add("-map"); add("[vout]")
            add("-preset"); add("veryfast")
            add("-crf"); add("18")
            add("-b:v"); add("${kbps}k")
            add("-maxrate"); add("${kbps * 2}k")
            add("-bufsize"); add("${kbps * 4}k")
            add("-pix_fmt"); add("yuv420p")
            add("-movflags"); add("+faststart")
            add("-progress"); add(progressFile.absolutePath)
            add("-nostats")
            add(outFile.absolutePath)
        }

        outFile.delete()
        val pb = ProcessBuilder(cmd)
        pb.environment()["LD_LIBRARY_PATH"] = context.applicationInfo.nativeLibraryDir
        pb.redirectErrorStream(false)
        val process = pb.start()
        currentProcess = process
        try {
            // stderr 后台消费防阻塞（loglevel error 输出很小）
            val stderrText = StringBuilder()
            val errThread = Thread {
                try {
                    process.errorStream.bufferedReader().forEachLine { line ->
                        synchronized(stderrText) { if (stderrText.length < 4096) stderrText.appendLine(line) }
                    }
                } catch (_: Exception) {}
            }
            errThread.isDaemon = true
            errThread.start()

            // stdout 持续排空，防止万一有输出时管道缓冲区写满导致 ffmpeg 阻塞
            val outDrain = Thread { try { process.inputStream.readBytes() } catch (_: Exception) {} }
            outDrain.isDaemon = true
            outDrain.start()

            // 轮询进度文件（ffmpeg 周期性写入 frame=N 等 key=value 行）
            var poller: Thread? = null
            if (onProgress != null) {
                poller = Thread {
                    var lastEmit = 0L
                    while (process.isAlive) {
                        try {
                            var done = -1
                            if (progressFile.exists()) {
                                for (line in progressFile.readText().lineSequence()) {
                                    if (line.startsWith("frame=")) {
                                        done = line.substringAfter('=').trim().toIntOrNull() ?: done
                                    }
                                }
                            }
                            if (done >= 0) {
                                val now = System.currentTimeMillis()
                                if (now - lastEmit > 120) {
                                    lastEmit = now
                                    val pct = ((done.toFloat() / total) * 100f).toInt().coerceIn(0, 99)
                                    onProgress(pct, done, total)
                                }
                            }
                        } catch (_: Exception) {}
                        try { Thread.sleep(250) } catch (_: InterruptedException) { return@Thread }
                    }
                }
                poller.isDaemon = true
                poller.start()
            }
            val code = process.waitFor()
            poller?.join(1500)
            errThread.join(2000)
            if (code == 0) {
                onProgress?.invoke(100, total, total)
                // 入库公共媒体库（API29+ 走 MediaStore，相册直接可见；旧版本直写公共目录+媒体扫描）
                val finalPath = if (custom.isNotBlank()) outFile.absolutePath
                                else publishToGallery(outFile, stem, date)
                val size = if (finalPath == outFile.absolutePath) outFile.length()
                           else File(finalPath).length().takeIf { it > 0 } ?: outFile.length()
                // 黑帧自检：抽最终产物的一帧算平均亮度（失败为 null，不影响导出）
                val luma = measureAvgLuma(finalPath)
                return JSONObject()
                    .put("size", size)
                    .put("width", outW)
                    .put("height", outH)
                    .put("frames", total)
                    .put("elapsedMs", System.currentTimeMillis() - started)
                    .put("path", finalPath)
                    .put("avgLuma", luma ?: JSONObject.NULL)
                    .put("engine", "FFmpeg libx264软编")
            }
            val err = synchronized(stderrText) { stderrText.toString().trim() }
            lastErr = "ffmpeg 失败(code=$code): ${err.lineSequence().lastOrNull()?.take(300) ?: "未知错误"}"
        } finally {
            currentProcess = null
            try { process.destroy() } catch (_: Exception) {}
            try { progressFile.delete() } catch (_: Exception) {}
        }
        throw IllegalStateException(lastErr)
    }

    /** 临时文件入库：Movies/ChronoSync/<name>.mp4，返回真实可见路径；失败则保留临时文件并返回其路径 */
    private fun publishToGallery(src: File, stem: String, date: String): String {
        val name = "片段对比_${stem}_${date}.mp4"
        // API 29+：MediaStore 免权限入库
        if (android.os.Build.VERSION.SDK_INT >= 29) {
            try {
                val values = android.content.ContentValues().apply {
                    put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name)
                    put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "video/mp4")
                    put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                        "${Environment.DIRECTORY_MOVIES}/ChronoSync")
                    put(android.provider.MediaStore.Video.Media.IS_PENDING, 1)
                }
                val uri = context.contentResolver.insert(
                    android.provider.MediaStore.Video.Media.getContentUri(
                        android.provider.MediaStore.VOLUME_EXTERNAL_PRIMARY), values)
                    ?: throw IllegalStateException("媒体库插入失败")
                context.contentResolver.openOutputStream(uri)?.use { out ->
                    src.inputStream().use { it.copyTo(out) }
                } ?: throw IllegalStateException("写入媒体库失败")
                values.clear()
                values.put(android.provider.MediaStore.Video.Media.IS_PENDING, 0)
                context.contentResolver.update(uri, values, null, null)
                // 回读实际文件名（重名时系统会自动加后缀）
                var actual = name
                context.contentResolver.query(
                    uri, arrayOf(android.provider.MediaStore.MediaColumns.DISPLAY_NAME),
                    null, null, null)?.use { c -> if (c.moveToFirst()) actual = c.getString(0) ?: name }
                src.delete()
                return "/storage/emulated/0/${Environment.DIRECTORY_MOVIES}/ChronoSync/$actual"
            } catch (_: Exception) {
                return src.absolutePath
            }
        }
        // API <29：直写公共目录 + 媒体扫描（需要已授予存储权限；失败回落应用目录）
        return try {
            val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), "ChronoSync")
            dir.mkdirs()
            val dst = File(dir, name)
            src.copyTo(dst, overwrite = true)
            src.delete()
            try {
                android.media.MediaScannerConnection.scanFile(
                    context, arrayOf(dst.absolutePath), arrayOf("video/mp4"), null)
            } catch (_: Exception) {}
            dst.absolutePath
        } catch (_: Exception) {
            src.absolutePath
        }
    }

    /** 抽第 1 秒的一帧，按稀疏采样算 0~255 平均亮度。失败返回 null（绝不影响导出结果）。 */
    private fun measureAvgLuma(path: String): Double? {
        return try {
            val r = android.media.MediaMetadataRetriever()
            r.setDataSource(path)
            val bmp = r.getFrameAtTime(1_000_000L, android.media.MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
            r.release()
            if (bmp == null) null else {
                val w = bmp.width
                val h = bmp.height
                val stepX = (w / 64).coerceAtLeast(1)
                val stepY = (h / 64).coerceAtLeast(1)
                var sum = 0L
                var n = 0L
                var y = 0
                while (y < h) {
                    var x = 0
                    while (x < w) {
                        val p = bmp.getPixel(x, y)
                        sum += ((p shr 16 and 0xFF) * 299 + (p shr 8 and 0xFF) * 587 + (p and 0xFF) * 114) / 1000
                        n++
                        x += stepX
                    }
                    y += stepY
                }
                bmp.recycle()
                if (n == 0L) null else sum.toDouble() / n
            }
        } catch (_: Throwable) {
            null
        }
    }

    private fun probeSize(path: String): Pair<Int, Int>? {
        val ex = MediaExtractor()
        return try {
            ex.setDataSource(path)
            for (i in 0 until ex.trackCount) {
                val fmt = ex.getTrackFormat(i)
                val mime = fmt.getString(MediaFormat.KEY_MIME) ?: continue
                if (mime.startsWith("video/")) {
                    return Pair(
                        fmt.getInteger(MediaFormat.KEY_WIDTH),
                        fmt.getInteger(MediaFormat.KEY_HEIGHT)
                    )
                }
            }
            null
        } catch (_: Exception) {
            null
        } finally {
            try { ex.release() } catch (_: Exception) {}
        }
    }

    private fun buildFilter(n: Int, layout: String, cw: Int, ch: Int, fps: Int, durs: List<Double>, delays: List<Double>): String? {
        val chains = (0 until n).joinToString(";") { k ->
            var chain = "[${k}:v]trim=end=${String.format(Locale.US, "%.3f", durs[k])},setpts=PTS-STARTPTS"
            if (delays[k] > 0.0) {
                // color=0x000000@0 兼容旧版 ffmpeg / wasm（不接受 color=black 命名色）
chain += ",setpts=PTS+${String.format(Locale.US, "%.3f", delays[k])}/TB,tpad=start_duration=${String.format(Locale.US, "%.3f", delays[k])}:color=0x000000@0"
            }
            chain += ",scale=${cw}:${ch},setsar=1,fps=${fps},format=yuv420p[${k}]"
            chain
        }
        val ins = (0 until n).joinToString("") { k -> "[${k}]" }
        val compose = when {
            layout == "horizontal" -> "${ins}hstack=inputs=${n}[vout]"
            layout == "top1-bottom2" && n == 3 ->
                "${ins}xstack=inputs=3:layout=${cw / 2}_0|0_${ch}|${cw}_${ch}:fill=black[vout]"
            layout == "top2-bottom1" && n == 3 ->
                "${ins}xstack=inputs=3:layout=0_0|${cw}_0|${cw / 2}_${ch}:fill=black[vout]"
            layout == "grid-4" && n == 4 ->
                "${ins}xstack=inputs=4:layout=0_0|${cw}_0|0_${ch}|${cw}_${ch}:fill=black[vout]"
            else -> "${ins}vstack=inputs=${n}[vout]"
        }
        return "$chains;$compose"
    }

    private fun canvasSize(layout: String, n: Int, cw: Int, ch: Int): Pair<Int, Int> = when {
        layout == "horizontal" -> Pair(cw * n, ch)
        (layout == "top1-bottom2" || layout == "top2-bottom1") && n == 3 -> Pair(cw * 2, ch * 2)
        layout == "grid-4" && n == 4 -> Pair(cw * 2, ch * 2)
        else -> Pair(cw, ch * n)
    }
}
