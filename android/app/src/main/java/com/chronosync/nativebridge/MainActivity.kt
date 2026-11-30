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

        webView = WebView(this)
        // WebView 远程调试（chrome://inspect 或 adb forward CDP）
        android.webkit.WebView.setWebContentsDebuggingEnabled(true)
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
            ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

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
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            finish()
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
