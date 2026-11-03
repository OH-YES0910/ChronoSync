# ChronoSync

狂野飙车自动化同帧对比工具 —— 上传游戏录屏，OCR 读取 HUD（路程/计时器/速度），
自动扫描片段、生成速度曲线对比，并按布局合成导出对比视频。

## 仓库结构（monorepo）

```
ChronoSync/
├─ www/        网页版源码（唯一一份，三端共享）
├─ desktop/    Windows 桌面壳（Tauri v2 + 原生 ffmpeg 导出）
├─ android/    安卓壳（WebView + 网页 WASM OCR / 原生导出）
├─ testdata/   测试用短视频（不打包进任何产物）
└─ tests/      解析器单元测试（node tests/parsers.test.mjs）
```

## 三端架构一览

| 能力 | 网页 | 桌面 | 安卓 |
|---|---|---|---|
| UI | 浏览器 | WebView2（无边框悬浮三键）| WebView |
| OCR | PP-OCRv5 ONNX (WASM) | 同网页（本地资产加载）| 同网页（WebView 内 WASM）|
| 导出 | ffmpeg.wasm 兜底 | 内置 ffmpeg.exe（硬件编码优先）| 内置静态 ffmpeg（libffmpeg_exec.so）|
| 保存位置 | 浏览器下载 | 另存为对话框 + 打开所在文件夹 | Movies/ChronoSync/（相册自动可见）|

三端使用同一份模型 / 字典 / 预处理参数，OCR 与导出结果可复现。

## 构建

### 网页
```bash
cd www && python -m http.server 8080   # 或 node server.js
```

### 桌面（需先放置 ffmpeg.exe，见 desktop/README.md）
```bash
cd desktop && npm install && npx tauri build
```

### 安卓（只出 release 包）
```bash
cd android && gradle assembleRelease
```

产物 `app/build/outputs/apk/release/app-release.apk`（release 构建需要本地签名配置，不入库）。

> 网页资产由构建系统直接引用 `www/`（Tauri frontendDist / Gradle assets.srcDirs），
> 改动 www 后无需任何同步步骤。

## License

MIT（见 LICENSE）
