# ChronoSyncAndroid

ChronoSync 安卓壳：WebView 加载本地网页资产 + 原生能力桥接。

## 原生能力（NativeBridge，与 iOS 未来实现同名同签名）

- **OCR**：与网页端完全一致——WebView 内 PP-OCRv5 WASM（onnxruntime-web），
  无原生推理代码；模型/字典/预处理参数三端共享
- **原生导出**：内置静态编译的 ffmpeg 8.1.2（`jniLibs/arm64-v8a/libffmpeg_exec.so`，约 5.4MB），
  多输入 filter_complex 合成，参数与桌面版一致；
  成片自动入库 `Movies/ChronoSync/`（系统相册可见）
- **文件持久化**：上传视频分块写入 cacheDir 供 ffmpeg 读盘（契约同桌面 Tauri）

## 构建

```bash
# 需要 Android SDK（compileSdk 34）；NDK 非必需（ffmpeg 已预编译）
./gradlew assembleDebug
```

产物：`app/build/outputs/apk/debug/app-debug.apk`

## 结构

```
app/src/main/
├─ java/com/chronosync/nativebridge/
│  ├─ MainActivity.kt      WebView 壳 + 文件选择器 + JS 回调接线
│  ├─ NativeBridge.kt      @JavascriptInterface 桥（导出/文件持久化）
│  └─ FfmpegExport.kt      多输入合成导出 + MediaStore 入库
├─ jniLibs/arm64-v8a/libffmpeg_exec.so   静态 ffmpeg
└─ assets/                 网页资产（= ChronoSync 网站根目录）
```
