package com.chronosync.nativebridge

import android.graphics.Rect
import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.EGLContext
import android.opengl.EGLDisplay
import android.opengl.EGLSurface
import android.opengl.GLES11Ext
import android.opengl.GLES20
import android.opengl.GLES30
import android.view.Surface
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import kotlin.math.ceil
import kotlin.math.max

/**
 * 剪映式导出管线：解码到 Surface → GL（OES 纹理 → FBO）按布局合成 → 编码器 Surface 输入 → MediaMuxer。
 *
 * 与旧版（MediaCodec 解码 → CPU 逐像素转 Bitmap → lockCanvas 合成）的区别：
 *   全程像素不经过 CPU 内存——解码器显存 → GPU 纹理 → 编码器，合成在 GPU shader 中完成。
 *
 * 帧推进模型（每路视频一个 DecoderSurface）：
 *   1. step(): 解码器非阻塞推进一步（喂一个输入样例 + 渲染一个输出帧到 SurfaceTexture）
 *   2. pull(): SurfaceTexture.updateTexImage 取最新帧 → 经 OES shader 画进该路的 FBO（缓存末帧）
 *   3. 主循环把每路 FBO 纹理按布局画进编码器 Surface 的对应视口
 * 末帧冻结：某路 EOS 后其 FBO 保持最后一帧内容，合成阶段照常绘制。
 */
object MediaMuxerEncoder {

    data class InputSeg(val path: String, val startSec: Double, val endSec: Double, val delaySec: Double = 0.0)
    enum class Layout { HORIZONTAL, VERTICAL, GRID_4, TOP1_BOTTOM2, TOP2_BOTTOM1 }

    fun parseLayout(name: String): Layout = when (name) {
        "horizontal", "hstack" -> Layout.HORIZONTAL
        "vertical", "vstack" -> Layout.VERTICAL
        "top1-bottom2" -> Layout.TOP1_BOTTOM2
        "top2-bottom1" -> Layout.TOP2_BOTTOM1
        else -> Layout.GRID_4
    }

    /** 同步执行导出（签名与旧版一致，供 FfmpegExport 调用） */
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

        // 几何：单元格尺寸 + 画布尺寸（与旧版/桌面端一致）
        val (srcW, srcH) = probeSize(inputs[0].path) ?: Pair(1920, 1080)
        val scale = minOf(1.0, targetHeight.toDouble() / srcH)
        val cw = max(2, (srcW * scale).toInt())
        val ch = max(2, (srcH * scale).toInt())
        val (outW, outH) = canvasSize(layout, n, cw, ch)

        val durs = inputs.map { it.endSec - it.startSec }
        val maxDelay = inputs.map { maxOf(0.0, it.delaySec) }.max()
        val total = ceil((durs.max() + maxDelay) * fps).toInt().coerceAtLeast(1)

        val started = System.currentTimeMillis()

        // ===== 编码器（Surface 输入）=====
        val encFormat = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, outW, outH).apply {
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
            setInteger(MediaFormat.KEY_BIT_RATE, kbps * 1000)
            setInteger(MediaFormat.KEY_FRAME_RATE, fps)
            setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 2)
        }
        val encoder = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC)
        encoder.configure(encFormat, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
        val encInputSurface = encoder.createInputSurface()
        encoder.start()

        outFile.delete()
        val muxer = MediaMuxer(outFile.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
        var muxerStarted = false
        val encInfo = MediaCodec.BufferInfo()

        // ===== EGL / GL =====
        val gl = GlKit()
        var eglError: String? = null
        try {
            gl.initEncoderSurface(encInputSurface, outW, outH)

            // 单元格位置（Canvas 左上坐标），转为 GL 视口（左下原点）
            val cells = cellRects(layout, n, cw, ch).map { (x, y) ->
                intArrayOf(x, outH - y - ch, cw, ch)
            }

            // ===== 解码器（Surface 输出）=====
            val decoders = inputs.map { seg -> DecoderSurface(seg, cw, ch) }
            decoders.forEach { it.setPrograms(gl.progOES, gl.uSTOES) }
            decoders.forEach { it.start() }

            try {
                for (frameIdx in 0 until total) {
                    val outT = frameIdx / fps.toDouble()

                    // 每路推进：输出时间 t 对应源时间 startSec + (t - delay)，
                    // 与桌面端「输出 t = 各路源时间 start_v + t」语义一致；超出自身片段或垫片期 → 黑场
                    for ((idx, dec) in decoders.withIndex()) {
                        val localOut = outT - dec.seg.delaySec
                        val dur = dec.seg.endSec - dec.seg.startSec
                        if (localOut < 0 || localOut > dur) {
                            dec.setBlack()
                        } else {
                            dec.advanceTo(((dec.seg.startSec + localOut) * 1_000_000_000).toLong())
                        }
                    }

                    // 合成：清黑 → 各路 FBO 画进对应视口
                    GLES20.glViewport(0, 0, outW, outH)
                    GLES20.glClearColor(0f, 0f, 0f, 1f)
                    GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT)
                    GLES20.glUseProgram(gl.prog2D)
                    GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, 0)
                    for ((idx, dec) in decoders.withIndex()) {
                        val r = cells[idx]
                        GLES20.glViewport(r[0], r[1], r[2], r[3])
                        GLES20.glActiveTexture(GLES20.GL_TEXTURE0)
                        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, dec.fboTex)
                        GLES20.glUniformMatrix4fv(gl.uST2D, 1, false, gl.identity, 0)
                        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4)
                    }

                    gl.swapAndDrain(encoder, encInfo, startMuxer = {
                        muxer.addTrack(encoder.outputFormat); muxer.start(); muxerStarted = true
                    }, write = { b -> if (muxerStarted) muxer.writeSampleData(0, b, encInfo) })

                    if (onProgress != null && (frameIdx % fps == 0 || frameIdx == total - 1)) {
                        val pct = ((frameIdx.toFloat() / total) * 100).toInt().coerceIn(0, 99)
                        onProgress(pct, frameIdx + 1, total)
                    }
                }

                // ===== EOS：通知编码器输入流结束，排空编码输出 =====
                encoder.signalEndOfInputStream()
                GLES20.glUseProgram(0)
                while (true) {
                    val outIdx = encoder.dequeueOutputBuffer(encInfo, 10_000)
                    if (outIdx == MediaCodec.INFO_TRY_AGAIN_LATER) continue
                    if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                        if (!muxerStarted) { muxer.addTrack(encoder.outputFormat); muxer.start(); muxerStarted = true }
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
            }
        } catch (e: Throwable) {
            eglError = e.message ?: e.toString()
            throw e
        } finally {
            gl.release()
            try { encoder.stop() } catch (_: Throwable) {}
            try { encoder.release() } catch (_: Throwable) {}
            try { encInputSurface.release() } catch (_: Throwable) {}
            try { if (muxerStarted) muxer.stop() } catch (_: Throwable) {}
            try { muxer.release() } catch (_: Throwable) {}
            if (eglError != null) android.util.Log.w("SurfaceExport", "export end: $eglError")
        }
    }

    /** 各布局的单元格位置（Canvas 左上坐标，与旧 drawLayout 完全一致） */
    private fun cellRects(layout: Layout, n: Int, cw: Int, ch: Int): List<Pair<Int, Int>> = when (layout) {
        Layout.HORIZONTAL -> (0 until n).map { Pair(it * cw, 0) }
        Layout.VERTICAL -> (0 until n).map { Pair(0, it * ch) }
        Layout.GRID_4 -> when (n) {
            2 -> listOf(Pair(0, 0), Pair(cw, 0))
            else -> (0 until n).map { Pair((it % 2) * cw, (it / 2) * ch) }
        }
        Layout.TOP1_BOTTOM2 -> listOf(Pair(cw / 2, 0), Pair(0, ch), Pair(cw, ch))
        Layout.TOP2_BOTTOM1 -> listOf(Pair(0, 0), Pair(cw, 0), Pair(cw / 2, ch))
    }

    private fun canvasSize(layout: Layout, n: Int, cw: Int, ch: Int): Pair<Int, Int> = when (layout) {
        Layout.HORIZONTAL -> Pair(cw * n, ch)
        Layout.VERTICAL -> Pair(cw, ch * n)
        Layout.GRID_4 -> when (n) {
            2 -> Pair(cw * 2, ch)
            else -> Pair(cw * 2, ch * 2)
        }
        Layout.TOP1_BOTTOM2, Layout.TOP2_BOTTOM1 -> Pair(cw * 2, ch * 2)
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
}

// =====================================================================
// GL 工具：EGL 编码器 Surface + 两个着色程序（OES 视频纹理 / 2D FBO 纹理）
// =====================================================================
private class GlKit {
    lateinit var display: EGLDisplay
    lateinit var context: EGLContext
    var encEglSurface: EGLSurface? = null
    var config: EGLConfig? = null

    var progOES = 0
    var prog2D = 0
    var uSTOES = 0
    var uST2D = 0
    var quad: FloatBuffer? = null
    val identity = FloatArray(16)

    companion object {
        // 全屏四边形：xy=裁剪空间坐标，zw=纹理坐标
        private val QUAD = floatArrayOf(
            -1f, -1f, 0f, 0f,
            1f, -1f, 1f, 0f,
            -1f, 1f, 0f, 1f,
            1f, 1f, 1f, 1f
        )
        private val VERT_SRC = """
            attribute vec4 aPos;
            uniform mat4 uSTMatrix;
            varying vec2 vTex;
            void main() {
                gl_Position = vec4(aPos.xy, 0.0, 1.0);
                vTex = (uSTMatrix * vec4(aPos.zw, 0.0, 1.0)).xy;
            }
        """.trimIndent() + "\n"
        private val FRAG_OES = """
            #extension GL_OES_EGL_image_external : require
            precision mediump float;
            varying vec2 vTex;
            uniform samplerExternalOES uTex;
            void main() { gl_FragColor = texture2D(uTex, vTex); }
        """.trimIndent() + "\n"
        private val FRAG_2D = """
            precision mediump float;
            varying vec2 vTex;
            uniform sampler2D uTex;
            void main() { gl_FragColor = texture2D(uTex, vTex); }
        """.trimIndent() + "\n"
    }

    fun initEncoderSurface(surface: Surface, w: Int, h: Int) {
        display = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY)
        if (display === EGL14.EGL_NO_DISPLAY) throw IllegalStateException("eglGetDisplay 失败")
        val ver = IntArray(2)
        if (!EGL14.eglInitialize(display, ver, 0, ver, 1)) throw IllegalStateException("eglInitialize 失败")

        // EGL_RECORDABLE_ANDROID：编码器 Surface 输入模式的必需标志
        val attr = intArrayOf(
            EGL14.EGL_RED_SIZE, 8,
            EGL14.EGL_GREEN_SIZE, 8,
            EGL14.EGL_BLUE_SIZE, 8,
            EGL14.EGL_ALPHA_SIZE, 8,
            EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT,
            EGL_RECORDABLE_ANDROID, 1,
            EGL14.EGL_NONE
        )
        val configs = arrayOfNulls<EGLConfig>(1)
        val num = IntArray(1)
        if (!EGL14.eglChooseConfig(display, attr, 0, configs, 0, 1, num, 0) || num[0] == 0) {
            // 个别设备不支持该属性组合时退回基础配置
            val attr2 = intArrayOf(
                EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8,
                EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT, EGL14.EGL_NONE
            )
            if (!EGL14.eglChooseConfig(display, attr2, 0, configs, 0, 1, num, 0) || num[0] == 0) {
                throw IllegalStateException("EGL config 选择失败")
            }
        }
        config = configs[0]
        val ctxAttr = intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE)
        context = EGL14.eglCreateContext(display, config!!, EGL14.EGL_NO_CONTEXT, ctxAttr, 0)
        if (context === EGL14.EGL_NO_CONTEXT) throw IllegalStateException("EGL context 创建失败")

        // Android EGL 不允许「无 Surface 绑定 context」，context 必须直接绑定到编码器 window surface
        encEglSurface = EGL14.eglCreateWindowSurface(display, config, surface, intArrayOf(EGL14.EGL_NONE), 0)
        if (encEglSurface == null || encEglSurface === EGL14.EGL_NO_SURFACE) throw IllegalStateException("编码器 EGL Surface 创建失败")
        if (!EGL14.eglMakeCurrent(display, encEglSurface, encEglSurface, context)) {
            throw IllegalStateException("EGL makeCurrent 失败: " + Integer.toHexString(EGL14.eglGetError()))
        }

        progOES = buildProgram(VERT_SRC, FRAG_OES)
        prog2D = buildProgram(VERT_SRC, FRAG_2D)
        uSTOES = GLES20.glGetUniformLocation(progOES, "uSTMatrix")
        uST2D = GLES20.glGetUniformLocation(prog2D, "uSTMatrix")

        quad = ByteBuffer.allocateDirect(QUAD.size * 4).order(ByteOrder.nativeOrder()).asFloatBuffer()
        quad!!.put(QUAD).position(0)
        GLES20.glVertexAttribPointer(0, 4, GLES20.GL_FLOAT, false, 16, quad)
        GLES20.glEnableVertexAttribArray(0)

        android.opengl.Matrix.setIdentityM(identity, 0)
        GLES20.glDisable(GLES20.GL_DEPTH_TEST)
        GLES20.glDisable(GLES20.GL_BLEND)
    }

    /** 排空编码器输出并送 muxer（每帧 swap 后调用） */
    fun swapAndDrain(
        encoder: MediaCodec,
        info: MediaCodec.BufferInfo,
        startMuxer: () -> Unit,
        write: (ByteBuffer) -> Unit
    ) {
        EGL14.eglSwapBuffers(display, encEglSurface)
        while (true) {
            val outIdx = encoder.dequeueOutputBuffer(info, 0)
            if (outIdx == MediaCodec.INFO_TRY_AGAIN_LATER) break
            if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                startMuxer()
            } else if (outIdx >= 0) {
                val outBuf = encoder.getOutputBuffer(outIdx)!!
                outBuf.position(info.offset)
                outBuf.limit(info.offset + info.size)
                write(outBuf)
                encoder.releaseOutputBuffer(outIdx, false)
            }
        }
    }

    fun release() {
        try { encEglSurface?.let { EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT) } } catch (_: Throwable) {}
        try { encEglSurface?.let { EGL14.eglDestroySurface(display, it) } } catch (_: Throwable) {}
        try { if (context !== EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(display, context) } catch (_: Throwable) {}
        try { EGL14.eglTerminate(display) } catch (_: Throwable) {}
    }

    private fun buildProgram(vsrc: String, fsrc: String): Int {
        val vs = compile(GLES20.GL_VERTEX_SHADER, vsrc)
        val fs = compile(GLES20.GL_FRAGMENT_SHADER, fsrc)
        val p = GLES20.glCreateProgram()
        GLES20.glAttachShader(p, vs)
        GLES20.glAttachShader(p, fs)
        GLES20.glBindAttribLocation(p, 0, "aPos")
        GLES20.glLinkProgram(p)
        val status = IntArray(1)
        GLES20.glGetProgramiv(p, GLES20.GL_LINK_STATUS, status, 0)
        if (status[0] != GLES20.GL_TRUE) {
            val log = GLES20.glGetProgramInfoLog(p)
            throw IllegalStateException("GL program link 失败: $log")
        }
        return p
    }

    private fun compile(type: Int, src: String): Int {
        val s = GLES20.glCreateShader(type)
        GLES20.glShaderSource(s, src)
        GLES20.glCompileShader(s)
        val status = IntArray(1)
        GLES20.glGetShaderiv(s, GLES20.GL_COMPILE_STATUS, status, 0)
        if (status[0] != GLES20.GL_TRUE) {
            val log = GLES20.glGetShaderInfoLog(s)
            throw IllegalStateException("GL shader 编译失败: $log")
        }
        return s
    }

    private val EGL_RECORDABLE_ANDROID = 0x3142
}

// =====================================================================
// 单路解码器：MediaCodec 解码到 SurfaceTexture，OES→FBO 缓存末帧
// =====================================================================
private class DecoderSurface(val seg: MediaMuxerEncoder.InputSeg, val cellW: Int, val cellH: Int) {
    private val extractor = MediaExtractor()
    private var codec: MediaCodec? = null
    private var surfaceTexture: android.graphics.SurfaceTexture? = null
    private var surface: Surface? = null
    private var oesTex = 0
    var fboTex = 0
        private set
    private var fbo = 0
    var latestNs = Long.MIN_VALUE
        private set
    private var eosIn = false
    private var eosOut = false
    private var fboBlack = false
    private var lastStTs = Long.MIN_VALUE

    fun start() {
        // 视频轨。注意：setDataSource(String) 会让 mediaextractor 服务进程自己 open 文件，
        // 应用私有 cache 目录它进不去（静默得到 0 轨道）——必须由应用进程打开后传 fd
        var trackIdx = -1
        var format: MediaFormat? = null
        java.io.FileInputStream(File(seg.path)).use { fis ->
            extractor.setDataSource(fis.fd)
        }
        for (i in 0 until extractor.trackCount) {
            val f = extractor.getTrackFormat(i)
            if (f.getString(MediaFormat.KEY_MIME)?.startsWith("video/") == true) {
                trackIdx = i; format = f; break
            }
        }
        if (trackIdx < 0 || format == null) {
            val trackInfo = (0 until extractor.trackCount).mapNotNull { i ->
                extractor.getTrackFormat(i).getString(MediaFormat.KEY_MIME)
            }.joinToString(",")
            throw IllegalArgumentException("视频 ${seg.path} 无视频轨道 (tracks=${extractor.trackCount}[$trackInfo], len=${File(seg.path).length()})")
        }
        extractor.selectTrack(trackIdx)
        extractor.seekTo((seg.startSec * 1_000_000).toLong(), MediaExtractor.SEEK_TO_PREVIOUS_SYNC)

        // OES 纹理 + SurfaceTexture（必须在当前 GL 线程创建）
        val tex = IntArray(1)
        GLES20.glGenTextures(1, tex, 0)
        oesTex = tex[0]
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, oesTex)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE)
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE)
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, 0)

        surfaceTexture = android.graphics.SurfaceTexture(oesTex)
        surfaceTexture!!.setDefaultBufferSize(format.getInteger(MediaFormat.KEY_WIDTH), format.getInteger(MediaFormat.KEY_HEIGHT))
        surface = Surface(surfaceTexture)

        codec = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
        codec!!.configure(format, surface, null, 0)
        codec!!.start()

        // FBO（单元格尺寸的离屏纹理，缓存该路最新帧）
        val ft = IntArray(1); val fb = IntArray(1)
        GLES20.glGenTextures(1, ft, 0)
        GLES20.glGenFramebuffers(1, fb, 0)
        fboTex = ft[0]; fbo = fb[0]
        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, fboTex)
        GLES20.glTexImage2D(GLES20.GL_TEXTURE_2D, 0, GLES20.GL_RGBA, cellW, cellH, 0, GLES20.GL_RGBA, GLES20.GL_UNSIGNED_BYTE, null)
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR)
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR)
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE)
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE)
        GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, fbo)
        GLES20.glFramebufferTexture2D(GLES20.GL_FRAMEBUFFER, GLES20.GL_COLOR_ATTACHMENT0, GLES20.GL_TEXTURE_2D, fboTex, 0)
        val fboStatus = GLES20.glCheckFramebufferStatus(GLES20.GL_FRAMEBUFFER)
        if (fboStatus != GLES20.GL_FRAMEBUFFER_COMPLETE) {
            android.util.Log.w("SurfaceExport", "FBO 不完整: 0x" + Integer.toHexString(fboStatus))
        }
        GLES20.glClearColor(0f, 0f, 0f, 1f)
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT)
        GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, 0)
        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, 0)
        fboBlack = true
    }

    /** 推进到目标时间（ns）：循环 step+pull，最多 400 步防卡死 */
    fun advanceTo(targetNs: Long) {
        if (targetNs < 0) { setBlack(); return }
        var spins = 0
        while (!eosOut && (latestNs < targetNs) && spins < 400) {
            spins++
            val progressed = step()
            pull()
            if (!progressed && !eosIn && !eosOut) Thread.yield()
        }
        if (eosOut) pull() // 收尾再拉一次最后一帧
        if (spins >= 400 && latestNs < targetNs) {
            // SurfaceTexture 始终无帧（stTs==0）= 该环境的解码器不支持 Surface 输出模式
            // （模拟器 goldfish 解码器的已知限制）。显式失败让 FfmpegExport 回落 FFmpeg 软编。
            if (surfaceTexture?.timestamp == 0L) {
                throw IllegalStateException("解码器 Surface 输出无帧（当前环境不支持，应回落软编）")
            }
            android.util.Log.w("SurfaceExport", "advance 超步: latest=$latestNs target=$targetNs eosIn=$eosIn stTs=${surfaceTexture?.timestamp}")
        }
    }

    /** 解码器推进一步：喂一个输入样例 + 渲染一个输出帧（返回是否有任何进展） */
    private fun step(): Boolean {
        val c = codec ?: return false
        var progressed = false
        // 喂输入
        if (!eosIn) {
            val inIdx = c.dequeueInputBuffer(0)
            if (inIdx >= 0) {
                val inBuf = c.getInputBuffer(inIdx)!!
                val size = extractor.readSampleData(inBuf, 0)
                if (size < 0) {
                    c.queueInputBuffer(inIdx, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                    eosIn = true
                    progressed = true
                } else {
                    c.queueInputBuffer(inIdx, 0, size, extractor.sampleTime, 0)
                    extractor.advance()
                    progressed = true
                }
            }
        }
        // 读输出（渲染到 SurfaceTexture，时间戳 = 帧 PTS）
        val info = MediaCodec.BufferInfo()
        val outIdx = c.dequeueOutputBuffer(info, 0)
        if (outIdx >= 0) {
            progressed = true
            val isEos = info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0
            if (info.size >= 0 && !isEos) {
                // (index, timestampNs)：渲染到 Surface 并携带帧 PTS（SurfaceTexture 时间戳来源）
                c.releaseOutputBuffer(outIdx, info.presentationTimeUs.toLong() * 1000L)
            } else {
                c.releaseOutputBuffer(outIdx, false)
            }
            if (isEos) eosOut = true
        } else if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
            progressed = true
        }
        return progressed
    }

    /** 消费 SurfaceTexture 最新帧 → 经 OES shader 画进 FBO（末帧缓存） */
    private fun pull() {
        val st = surfaceTexture ?: return
        val ts = st.timestamp
        if (ts == lastStTs && latestNs != Long.MIN_VALUE) return // 无新帧
        try { st.updateTexImage() } catch (e: Throwable) {
            android.util.Log.w("SurfaceExport", "updateTexImage 失败: ${e.message}")
            return
        }
        lastStTs = st.timestamp
        latestNs = st.timestamp
        fboBlack = false
        // OES → FBO
        GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, fbo)
        GLES20.glViewport(0, 0, cellW, cellH)
        GLES20.glClearColor(0f, 0f, 0f, 1f)
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT)
        val m = FloatArray(16)
        st.getTransformMatrix(m)
        GLES20.glUseProgram(progOES)
        GLES20.glUniformMatrix4fv(uSTLoc, 1, false, m, 0)
        GLES20.glActiveTexture(GLES20.GL_TEXTURE0)
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, oesTex)
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4)
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, 0)
        GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, 0)
    }

    fun setBlack() {
        if (fboBlack) return
        GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, fbo)
        GLES20.glClearColor(0f, 0f, 0f, 1f)
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT)
        GLES20.glBindFramebuffer(GLES20.GL_FRAMEBUFFER, 0)
        fboBlack = true
    }

    fun setPrograms(progOES: Int, uST: Int) {
        this.progOES = progOES
        this.uSTLoc = uST
    }
    private var progOES = 0
    private var uSTLoc = 0

    fun release() {
        try { codec?.stop() } catch (_: Throwable) {}
        try { codec?.release() } catch (_: Throwable) {}
        try { extractor.release() } catch (_: Throwable) {}
        try { surface?.release() } catch (_: Throwable) {}
        try { surfaceTexture?.release() } catch (_: Throwable) {}
        try { if (fbo != 0) { GLES20.glDeleteFramebuffers(1, intArrayOf(fbo), 0) } } catch (_: Throwable) {}
        try { if (fboTex != 0) { GLES20.glDeleteTextures(1, intArrayOf(fboTex), 0) } } catch (_: Throwable) {}
        try { if (oesTex != 0) { GLES20.glDeleteTextures(1, intArrayOf(oesTex), 0) } } catch (_: Throwable) {}
    }
}
