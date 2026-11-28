# ChronoSync（网页版）

狂野飙车 9 自动化同帧对比工具的前端源码，三端共用这一份。

## 本地运行

```bash
cd www && python -m http.server 8080   # 或 node server.js
```

打开 http://localhost:8080 。

## 说明

- 桌面端（Tauri `frontendDist`）和安卓端（Gradle `assets.srcDirs`）都直接引用本目录，改完刷新即可，没有同步步骤。
- `app.js` 是全部应用逻辑；`index.html` 末尾的 `app.js?v=` / `style.css?v=` 用于缓存失效，改动后记得递增。
- OCR 模型在 `ocr/`，onnxruntime WASM 在 `ort-wasm-simd-threaded.jsep.*`。
- 浏览器端导出走 WebCodecs（解码+合成+硬件编码，`webcodecs-export.js` 内置 MP4 muxer，demux 用 `mp4box.min.js`），需要 Chrome/Edge 94+。
- 源视频要求：MP4（含分段式 fMP4）、H.264/HEVC/VP9/AV1 视频轨（随平台 WebCodecs 解码能力）；含音轨的录屏可直接用（demux 自动选视频轨，音轨在前在后都行）。
- 速度曲线支持「虚速 / 真实速度」两种显示：虚速是 OCR 读到的仪表读数，真实速度按游戏内实测的分段映射反算（见 `app.js` 里的 `SS_SPEED_MAP`）。
