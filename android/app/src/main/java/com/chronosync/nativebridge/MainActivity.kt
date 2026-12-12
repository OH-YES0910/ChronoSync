package com.chronosync.nativebridge

import android.os.Bundle
import android.view.View
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.webkit.ValueCallback
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.io.FileInputStream

/**
 * Phase 0：纯 WebView 壳。
 * UI 100% 复用 ChronoScan 网页资产（assets/ = 网站根目录），
 * 通过 WebViewAssetLoader 提供 https://appassets.androidplatform.net/ 源，
 * 使 wasmPaths:'/' 与根路径引用在安卓上语义与桌面版完全一致。
 */
class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private val fileChooserRequest = 1001

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 沉浸式：状态栏/导航栏透明，内容延伸到系统栏下方（网页用 safe-area-inset 避让）
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(window, false)
        window.statusBarColor = android.graphics.Color.TRANSPARENT
        window.navigationBarColor = android.graphics.Color.TRANSPARENT
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
            window.isStatusBarContrastEnforced = false
            window.isNavigationBarContrastEnforced = false
        }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        // 历史记录里的视频副本：/history/<记录id>/<文件>，需要 Range（视频 seek 必需）。
        // WebViewAssetLoader.PathHandler 拿不到请求头，所以在 shouldInterceptRequest 里单独拦截。
        val historyHandler = HistoryPathHandler(File(filesDir, "history"))

        webView = WebView(this)
        // WebView 远程调试：仅可调试版本开启（chrome://inspect / adb forward CDP），
        // 生产包关闭，避免拿到 USB 的人通过 devtools 调用全部 NativeBridge。
        android.webkit.WebView.setWebContentsDebuggingEnabled(
            (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = true
            allowContentAccess = true
            cacheMode = WebSettings.LOAD_DEFAULT
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                val url = request.url
                val path = url.path
                if (url.host == "appassets.androidplatform.net" && path != null && path.startsWith("/history/")) {
                    return historyHandler.handle(path.substring("/history/".length))
                }
                return assetLoader.shouldInterceptRequest(url)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                // 只允许应用自身源，外链交给系统浏览器
                return if (request.url.host == "appassets.androidplatform.net") false
                else run {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, request.url))
                    } catch (_: Exception) { }
                    true
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            // <input type="file"> → 安卓系统文件选择器（SAF）
            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                if (fileChooserCallback != null) {
                    fileChooserCallback?.onReceiveValue(null)
                }
                fileChooserCallback = callback
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "video/*"
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                }
                try {
                    @Suppress("DEPRECATION")
                    startActivityForResult(
                        Intent.createChooser(intent, "选择视频文件"),
                        fileChooserRequest
                    )
                } catch (_: Exception) {
                    fileChooserCallback = null
                    return false
                }
                return true
            }
        }

        // 桥接契约：网页侧统一走 window.NativeBridge，iOS 将实现同名同签名接口
        val bridge = NativeBridge(this)
        webView.addJavascriptInterface(bridge, "NativeBridge")
        // 原生任务结果回注 JS（OCR 结果 / 导出进度与完成事件）
        bridge.evaluator = { js ->
            runOnUiThread { webView.evaluateJavascript(js, null) }
        }

        webView.loadUrl("https://appassets.androidplatform.net/index.html")
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == fileChooserRequest) {
            var results: Array<Uri>? = null
            if (resultCode == RESULT_OK && data != null) {
                val clip = data.clipData
                results = if (clip != null) {
                    Array(clip.itemCount) { i -> clip.getItemAt(i).uri }
                } else {
                    data.data?.let { arrayOf(it) }
                }
            }
            fileChooserCallback?.onReceiveValue(results)
            fileChooserCallback = null
        }
    }

    override fun onBackPressed() {
        if (!::webView.isInitialized) { finish(); return }
        // 交给网页决定：工具页弹「确认返回」并存档，主页才真正退出。
        // 网页钩子未就绪/异常时回退为直接退出，避免返回键失效。
        webView.evaluateJavascript(
            "(typeof window.csOnAndroidBack === 'function') ? window.csOnAndroidBack() : true"
        ) { result ->
            val shouldExit = result == null || result.equals("true", ignoreCase = true) || result == "1"
            if (shouldExit) runOnUiThread { finish() }
        }
    }

    override fun onPause() {
        // 退到后台/退出前，让网页把本次识别结果存档为一条历史记录
        if (::webView.isInitialized) {
            webView.evaluateJavascript(
                "window.csSaveHistoryOnExit && window.csSaveHistoryOnExit()", null)
        }
        super.onPause()
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            (webView.parent as? View)?.let { }
            webView.apply {
                loadUrl("about:blank")
                onPause()
                removeAllViews()
                destroy()
            }
        }
        super.onDestroy()
    }
}

/**
 * 历史记录视频的 PathHandler：/history/<记录id>/<文件名>
 * 供前端 fetch 成 Blob 再转 objectURL 播放（安卓 WebView 对拦截流会二次应用 Range，
 * 直接给 <video> 会解码失败；完整流 fetch 后走 blob 则 seek 正常）。
 */
private class HistoryPathHandler(private val root: File) {

    fun handle(path: String): WebResourceResponse? {
        return try {
            val rootCanonical = root.canonicalFile
            val file = File(rootCanonical, path).canonicalFile
            // 防目录穿越：必须位于历史根目录内，且是普通文件
            if (!file.path.startsWith(rootCanonical.path + File.separator) || !file.isFile) {
                return error(404, "Not Found")
            }
            val mime = when (file.extension.lowercase()) {
                "mp4", "m4v" -> "video/mp4"
                "mov" -> "video/quicktime"
                "webm" -> "video/webm"
                "mkv" -> "video/x-matroska"
                else -> "application/octet-stream"
            }
            WebResourceResponse(mime, null, 200, "OK", mapOf(
                "Content-Length" to file.length().toString(),
                "Cache-Control" to "no-store"
            ), FileInputStream(file))
        } catch (e: Exception) {
            error(500, "Error")
        }
    }

    private fun error(code: Int, reason: String): WebResourceResponse =
        WebResourceResponse("text/plain", "utf-8", code, reason,
            mapOf("Cache-Control" to "no-store"), "error".byteInputStream())
}
