# ChronoSyncNative（桌面版）

Tauri v2 壳 + 原生 ffmpeg 导出（视频未持久化到磁盘时回退 WebCodecs）。UI 100% 复用仓库里的网页资产——`tauri.conf.json` 的
`frontendDist` 直接指向 `../../www`，改网页不需要任何同步步骤。

## 构建前准备

`src-tauri/bin/ffmpeg.exe` 不入库（231MB 超过 GitHub 单文件限制）。从本项目 Release 资产
下载 `ffmpeg-win64.zip`，解压得到 `ffmpeg.exe` 放到：

```
src-tauri/bin/ffmpeg.exe
```

## 构建

```bash
npm install
npx tauri build
```

产物：`src-tauri/target/release/bundle/nsis/ChronoSync_<版本>_x64-setup.exe`

## 结构

- `src-tauri/src/main.rs` — 窗口创建、无边框悬浮三键、命令注册
- `src-tauri/src/export_video.rs` — 原生导出：多输入 filter_complex 合成（hstack/vstack/xstack）、保存对话框、进度事件；速度帧批量抽取；缓存/历史管理（`list_storage` / `delete_storage` / `clear_storage`，带路径白名单）
- `src-tauri/bin/ffmpeg.exe` — 运行时捆绑的 ffmpeg 8.1.2（见上）
