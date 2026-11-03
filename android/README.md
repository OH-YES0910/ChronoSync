# ChronoSyncAndroid

ChronoSync 安卓壳：WebView 加载本地网页资产 + 原生能力桥接。

## 原生能力（NativeBridge，与 iOS 未来实现同名同签名）

- **OCR**：与网页端完全一致——WebView 内 PP-OCRv5 WASM（onnxruntime-web），
  无原生推理代码；模型/字典/预处理参数三端共享
- **原生导出**：内置静态编译的 ffmpeg 8.1.2（`jniLibs/arm64-v8a/libffmpeg_exec.so`，约 5.4MB），
  多输入 filter_complex 合成，参数与桌面版一致；
  另有 MediaCodec 硬解硬编的 GL 管线（Surface 解码 → GL 合成 → 编码 Surface），
  成片自动入库 `Movies/ChronoSync/`（系统相册可见）
- **速度帧批量抽取**：按时间戳列表批量导出 JPEG（MediaCodec 批量解码），
  供速度曲线逐帧 OCR；异步任务、可取消、带进度回调
- **文件持久化**：上传视频分块写入 cacheDir 供 ffmpeg 读盘（契约同桌面 Tauri）
- **缓存管理**：`listStorage` / `deleteStorage` / `clearStorage`，对应设置页的历史记录管理

## 构建

```bash
# 需要 Android SDK（compileSdk 34）与 Gradle 8.11；NDK 非必需（ffmpeg 已预编译）
# 仓库内没有 gradlew，直接用本机 gradle
gradle assembleRelease
```

签名使用本地 release 配置（不入库）；产物：`app/build/outputs/apk/release/app-release.apk`

## 结构

```
app/src/main/
├─ java/com/chronosync/nativebridge/
│  ├─ MainActivity.kt        WebView 壳 + 文件选择器 + JS 回调接线
│  ├─ NativeBridge.kt        @JavascriptInterface 桥（导出/抽帧/文件持久化/缓存管理）
│  ├─ FfmpegExport.kt        多输入合成导出 + MediaStore 入库
│  ├─ MediaCodecExtractor.kt 速度帧批量解码（Image API，处理 stride）
│  └─ MediaMuxerEncoder.kt   GL 管线硬编导出
├─ jniLibs/arm64-v8a/libffmpeg_exec.so   静态 ffmpeg
└─ assets/                   网页资产（构建时直接引用 ../../www）
```
