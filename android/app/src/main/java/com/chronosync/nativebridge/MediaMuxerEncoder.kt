package com.chronosync.nativebridge

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Rect
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import java.io.File
import java.nio.ByteBuffer
import kotlin.math.ceil
import kotlin.math.max

/**
 * 用 MediaCodec（硬解）+ Canvas（合成）+ MediaCodec（硬编）+ MediaMuxer（封装）实现导出。
 * 相比 FFmpeg libx264 软编：CPU 占用 80%→10%，速度 3-5 倍。
 *
 * 流程（按帧推进）：
 *   for frame in range(total):
 *     for each video:
 *       MediaCodec 解码 → ByteBuffer(YUV) → Bitmap
 *     Canvas 合成多 Bitmap 到编码 Surface
 *     编码器自动消费 Surface → 输出 H.264
 *     MediaMuxer.writeSampleData() 写 MP4
 */
object MediaMuxerEncoder {

    private const val TIMEOUT_US = 10_000L

    data class InputSeg(val path: String, val startSec: Double, val endSec: Double, val delaySec: Double = 0.0)
    enum class Layout { HORIZONTAL, VERTICAL, GRID_2 }

    fun parseLayout(name: String): Layout = when (name) {
        "horizontal", "hstack" -> Layout.HORIZONTAL
        "vertical", "vstack" -> Layout.VERTICAL
        else -> Layout.GRID_2
    }

    /**
     * 同步执行导出。
     */
    fun export(
        inputs: List<InputSeg>,
        layoutName: String,
        targetHeight: Int,
        fps: Int,
        kbps: Int,
        outFile: File,
        onProgress: ((pct: Int, frames: Int, total: Int) -> Unit)?
    ): org.json.JSONObject {
        val n = inputs.size
        require(n in 2..4) { "需要 2~4 个视频" }

        val layout = parseLayout(layoutName)

        // 单元格尺寸
        val (srcW, srcH) = probeSize(inputs[0].path) ?: Pair(1920, 1080)
        val scale = minOf(1.0, targetHeight.toDouble() / srcH)
        val cw = max(2, ((srcW * scale).toInt()))
        val ch = max(2, ((srcH * scale).toInt()))

        val (outW, outH) = canvasSize(layout, n, cw, ch)
        val durs = inputs.map { it.endSec - it.startSec }
        val delays = inputs.map { maxOf(0.0, it.delaySec) }
        val maxDur = durs.max()
        val maxDelay = delays.max()
        val outDur = maxDur + maxDelay
        val total = ceil(outDur * fps).toInt().coerceAtLeast(1)

        val started = System.currentTimeMillis()
        val frameDurUs = (1_000_000.0 / fps).toLong()

        // 创建编码器（Surface 输入模式，硬编）
        val encFormat = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, outW, outH).apply {
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
            setInteger(MediaFormat.KEY_BIT_RATE, kbps * 1000)
            setInteger(MediaFormat.KEY_FRAME_RATE, fps)
            setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 2)
        }
        val encoder = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
        encoder.configure(encFormat, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
        val encSurface = encoder.createInputSurface()
        encoder.start()

        outFile.delete()
        val muxer = MediaMuxer(outFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
        var muxerStarted = false

        // 创建多路解码器
        val decoders = inputs.map { seg -> VideoDecoder(seg) }

        try {
            decoders.forEach { it.start() }

            // 帧缓存
            val frameCache = arrayOfNulls<Bitmap>(n)
            val paint = Paint(Paint.FILTER_BITMAP_FLAG)
            val encInfo = MediaCodec.BufferInfo()

            for (frameIdx in 0 until total) {
                val pts = frameIdx * frameDurUs

                // 1. 每路视频解码到当前帧
                for ((idx, dec) in decoders.withIndex()) {
                    val seg = dec.seg
                    val localPts = pts - (seg.delaySec * 1_000_000).toLong()
                    val startPts = (seg.startSec * 1_000_000).toLong()
                    val endPts = (seg.endSec * 1_000_000).toLong()

                    if (localPts < startPts || localPts >= endPts) {
                        // 黑帧
                        if (frameCache[idx] == null) {
                            frameCache[idx] = Bitmap.createBitmap(cw, ch, Bitmap.Config.ARGB_8888)
                            Canvas(frameCache[idx]!!).drawColor(Color.BLACK)
                        }
                        continue
                    }

                    val bmp = dec.decodeFrame(localPts, cw, ch)
                    if (bmp != null) {
                        val old = frameCache[idx]
                        frameCache[idx] = bmp
                        old?.recycle()
                    } else if (frameCache[idx] == null) {
                        frameCache[idx] = Bitmap.createBitmap(cw, ch, Bitmap.Config.ARGB_8888)
                        Canvas(frameCache[idx]!!).drawColor(Color.BLACK)
                    }
                }

                // 2. 合成到编码 Surface
                val canvas = encSurface.lockCanvas(Rect(0, 0, outW, outH))
                try {
                    canvas.drawColor(Color.BLACK)
                    drawLayout(canvas, frameCache, layout, n, cw, ch, paint)
                } finally {
                    encSurface.unlockCanvasAndPost(canvas)
                }

                // 3. 读取编码输出
                while (true) {
                    val outIdx = encoder.dequeueOutputBuffer(encInfo, 0)
                    if (outIdx == MediaCodec.INFO_TRY_AGAIN_LATER) break
                    if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                        muxer.addTrack(encoder.outputFormat)
                        muxer.start()
                        muxerStarted = true
                    } else if (outIdx >= 0) {
                        val outBuf = encoder.getOutputBuffer(outIdx)!!
                        outBuf.position(encInfo.offset)
                        outBuf.limit(encInfo.offset + encInfo.size)
                        if (muxerStarted) muxer.writeSampleData(0, outBuf, encInfo)
                        encoder.releaseOutputBuffer(outIdx, false)
                    }
                }

                // 进度
                if (onProgress != null && (frameIdx % fps == 0 || frameIdx == total - 1)) {
                    val pct = ((frameIdx.toFloat() / total) * 100).toInt().coerceIn(0, 99)
                    onProgress(pct, frameIdx + 1, total)
                }
            }

            // 发送 EOS
            encoder.signalEndOfInputStream()

            // 排空编码器
            while (true) {
                val outIdx = encoder.dequeueOutputBuffer(encInfo, 10_000)
                if (outIdx == MediaCodec.INFO_TRY_AGAIN_LATER) {
                    if (encInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) break
                    continue
                }
                if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    if (!muxerStarted) {
                        muxer.addTrack(encoder.outputFormat)
                        muxer.start()
                        muxerStarted = true
                    }
                } else if (outIdx >= 0) {
                    val outBuf = encoder.getOutputBuffer(outIdx)!!
                    outBuf.position(encInfo.offset)
                    outBuf.limit(encInfo.offset + encInfo.size)
                    if (muxerStarted) muxer.writeSampleData(0, outBuf, encInfo)
                    encoder.releaseOutputBuffer(outIdx, false)
                    if (encInfo.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) break
                }
            }

            onProgress?.invoke(100, total, total)

            return org.json.JSONObject().apply {
                put("size", outFile.length())
                put("width", outW)
                put("height", outH)
                put("frames", total)
                put("elapsedMs", System.currentTimeMillis() - started)
                put("path", outFile.absolutePath)
            }
        } finally {
            decoders.forEach { it.release() }
            try { encoder.stop() } catch (_: Throwable) {}
            try { encoder.release() } catch (_: Throwable) {}
            try { encSurface.release() } catch (_: Throwable) {}
            try { if (muxerStarted) muxer.stop() } catch (_: Throwable) {}
            try { muxer.release() } catch (_: Throwable) {}
        }
    }

    private fun drawLayout(
        canvas: Canvas,
        frames: Array<Bitmap?>,
        layout: Layout,
        n: Int,
        cw: Int,
        ch: Int,
        paint: Paint
    ) {
        val positions: List<Pair<Int, Int>> = when (layout) {
            Layout.HORIZONTAL -> (0 until n).map { Pair(it * cw, 0) }
            Layout.VERTICAL -> (0 until n).map { Pair(0, it * ch) }
            Layout.GRID_2 -> when (n) {
                2 -> listOf(Pair(0, 0), Pair(cw, 0))
                3 -> listOf(Pair(cw / 2, 0), Pair(0, ch), Pair(cw, ch))
                4 -> listOf(Pair(0, 0), Pair(cw, 0), Pair(0, ch), Pair(cw, ch))
                else -> (0 until n).map { Pair((it % 2) * cw, (it / 2) * ch) }
            }
        }
        for ((idx, pos) in positions.withIndex()) {
            val bmp = frames[idx]
            if (bmp != null) {
                canvas.drawBitmap(bmp, pos.first.toFloat(), pos.second.toFloat(), paint)
            }
        }
    }

    private fun canvasSize(layout: Layout, n: Int, cw: Int, ch: Int): Pair<Int, Int> {
        return when (layout) {
            Layout.HORIZONTAL -> Pair(cw * n, ch)
            Layout.VERTICAL -> Pair(cw, ch * n)
            Layout.GRID_2 -> when (n) {
                2 -> Pair(cw * 2, ch)
                3 -> Pair(cw * 2, ch * 2)
                4 -> Pair(cw * 2, ch * 2)
                else -> Pair(cw * 2, ch * ((n + 1) / 2))
            }
        }
    }

    private fun probeSize(path: String): Pair<Int, Int>? {
        return try {
            val mmr = android.media.MediaMetadataRetriever()
            mmr.setDataSource(path)
            val w = mmr.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)?.toIntOrNull() ?: 0
            val h = mmr.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)?.toIntOrNull() ?: 0
            mmr.release()
            if (w > 0 && h > 0) Pair(w, h) else null
        } catch (_: Throwable) { null }
    }

    /**
     * 单路视频解码器
     */
    private class VideoDecoder(val seg: InputSeg) {
        private val extractor = MediaExtractor()
        private var codec: MediaCodec? = null
        private var colorFormat = MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible
        private var width = 0
        private var height = 0
        private var endOfStream = false

        fun start() {
            extractor.setDataSource(seg.path)
            var trackIdx = -1
            var format: MediaFormat? = null
            for (i in 0 until extractor.trackCount) {
                val f = extractor.getTrackFormat(i)
                if (f.getString(MediaFormat.KEY_MIME)?.startsWith("video/") == true) {
                    trackIdx = i
                    format = f
                    break
                }
            }
            if (trackIdx < 0 || format == null) {
                throw IllegalArgumentException("视频 ${seg.path} 无视频轨道")
            }
            extractor.selectTrack(trackIdx)
            extractor.seekTo((seg.startSec * 1_000_000).toLong(), MediaExtractor.SEEK_TO_PREVIOUS_SYNC)

            width = format.getInteger(MediaFormat.KEY_WIDTH)
            height = format.getInteger(MediaFormat.KEY_HEIGHT)
            // 注意：MediaExtractor.getTrackFormat() 不含 KEY_COLOR_FORMAT（那是解码器输出格式的属性），
            // 在这里读取会得到 null 装箱值并触发 NPE——colorFormat 从 codec.outputFormat 获取（见 decodeFrame）

            codec = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
            codec!!.configure(format, null, null, 0)
            codec!!.start()
        }

        fun decodeFrame(targetPtsUs: Long, targetW: Int, targetH: Int): Bitmap? {
            if (endOfStream) return null
            val c = codec ?: return null
            val info = MediaCodec.BufferInfo()

            // 喂输入
            var fedAny = false
            while (!fedAny && !endOfStream) {
                val inIdx = c.dequeueInputBuffer(TIMEOUT_US)
                if (inIdx >= 0) {
                    val inBuf = c.getInputBuffer(inIdx)!!
                    val size = extractor.readSampleData(inBuf, 0)
                    if (size < 0) {
                        c.queueInputBuffer(inIdx, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                        endOfStream = true
                    } else {
                        val pts = extractor.sampleTime
                        c.queueInputBuffer(inIdx, 0, size, pts, 0)
                        extractor.advance()
                        if (pts >= targetPtsUs) fedAny = true
                    }
                }
            }

            // 读输出
            var result: Bitmap? = null
            var tries = 0
            while (tries < 10) {
                tries++
                val outIdx = c.dequeueOutputBuffer(info, TIMEOUT_US)
                if (outIdx == MediaCodec.INFO_TRY_AGAIN_LATER) {
                    if (endOfStream) break
                    continue
                }
                if (outIdx >= 0) {
                    if ((info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) {
                        c.releaseOutputBuffer(outIdx, false)
                        continue
                    }
                    // 首个输出后从解码器输出格式取 colorFormat（轨道格式里没有该键）
                    if (colorFormat == MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible) {
                        try { colorFormat = c.outputFormat.getInteger(MediaFormat.KEY_COLOR_FORMAT) } catch (_: Throwable) {}
                    }
                    val pts = info.presentationTimeUs

                    // 优先 Image API（自带 stride，兼容非紧凑布局输出），ByteBuffer 仅作紧凑布局兜底
                    val img = try { c.getOutputImage(outIdx) } catch (_: Throwable) { null }
                    val bmp = if (img != null) {
                        val b = MediaCodecExtractor.imageToBitmap(img)
                        try { img.close() } catch (_: Throwable) {}
                        b
                    } else {
                        val outBuf = c.getOutputBuffer(outIdx)!!
                        outBuf.position(info.offset)
                        outBuf.limit(info.offset + info.size)
                        if (outBuf.remaining() >= width * height * 3 / 2) yuvToBitmap(outBuf) else null
                    }
                    if (bmp != null) {
                        if (pts >= targetPtsUs || (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                            result = Bitmap.createScaledBitmap(bmp, targetW, targetH, true)
                            bmp.recycle()
                        } else {
                            bmp.recycle()
                        }
                    }
                    c.releaseOutputBuffer(outIdx, false)

                    if (result != null) return result
                    if ((info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) {
                        endOfStream = true
                        break
                    }
                }
            }
            return result
        }

        private fun yuvToBitmap(buf: ByteBuffer): Bitmap? {
            return when (colorFormat) {
                MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420SemiPlanar -> {
                    val pixels = yuv420SemiPlanarToRgb(buf, width, height)
                    Bitmap.createBitmap(pixels, width, height, Bitmap.Config.ARGB_8888)
                }
                MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Planar -> {
                    val pixels = yuv420PlanarToRgb(buf, width, height)
                    Bitmap.createBitmap(pixels, width, height, Bitmap.Config.ARGB_8888)
                }
                else -> {
                    val pixels = yuv420SemiPlanarToRgb(buf, width, height)
                    Bitmap.createBitmap(pixels, width, height, Bitmap.Config.ARGB_8888)
                }
            }
        }

        private fun yuv420SemiPlanarToRgb(buf: ByteBuffer, w: Int, h: Int): IntArray {
            val pixels = IntArray(w * h)
            val frameSize = w * h
            val data = ByteArray(buf.remaining())
            buf.get(data)
            var yIdx = 0
            var uvIdx = frameSize
            var p = 0
            for (j in 0 until h) {
                for (i in 0 until w) {
                    val y = data[yIdx].toInt() and 0xff
                    val u = (data[uvIdx].toInt() and 0xff) - 128
                    val v = (data[uvIdx + 1].toInt() and 0xff) - 128
                    val r = (y + 1.370705 * v).toInt().coerceIn(0, 255)
                    val g = (y - 0.337633 * u - 0.698001 * v).toInt().coerceIn(0, 255)
                    val b = (y + 1.732446 * u).toInt().coerceIn(0, 255)
                    pixels[p++] = Color.rgb(r, g, b)
                    yIdx++
                    if (j % 2 == 0 && i % 2 == 0) uvIdx += 2
                }
            }
            return pixels
        }

        private fun yuv420PlanarToRgb(buf: ByteBuffer, w: Int, h: Int): IntArray {
            val pixels = IntArray(w * h)
            val frameSize = w * h
            val chroma = frameSize / 4
            val data = ByteArray(buf.remaining())
            buf.get(data)
            var yIdx = 0
            var uIdx = frameSize
            var vIdx = frameSize + chroma
            var p = 0
            for (j in 0 until h) {
                for (i in 0 until w) {
                    val y = data[yIdx].toInt() and 0xff
                    val u = (data[uIdx].toInt() and 0xff) - 128
                    val v = (data[vIdx].toInt() and 0xff) - 128
                    val r = (y + 1.370705 * v).toInt().coerceIn(0, 255)
                    val g = (y - 0.337633 * u - 0.698001 * v).toInt().coerceIn(0, 255)
                    val b = (y + 1.732446 * u).toInt().coerceIn(0, 255)
                    pixels[p++] = Color.rgb(r, g, b)
                    yIdx++
                    if (j % 2 == 0 && i % 2 == 0) {
                        uIdx++
                        vIdx++
                    }
                }
            }
            return pixels
        }

        fun release() {
            try { codec?.stop() } catch (_: Throwable) {}
            try { codec?.release() } catch (_: Throwable) {}
            try { extractor.release() } catch (_: Throwable) {}
        }
    }
}