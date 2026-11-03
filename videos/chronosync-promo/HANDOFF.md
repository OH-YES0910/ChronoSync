# ChronoSync 宣传视频 · 交接文档

> 编制：2026-10-07。用途：让一个不知情的新 AI 独立完成这支视频。
> **重要原则：本文档只规定「做什么、必须传达什么、环境怎么用」——画面怎么设计、分镜怎么排、动效怎么做，全部由你决定。`STORYBOARD.md` 里现有一版草稿仅供参考，可以整篇重写。**

---

## 1. 背景：ChronoSync 是什么

ChronoSync 是**狂野飙车 9（Asphalt 9）的自动化同帧对比工具**：上传两段游戏录屏 → OCR 读取 HUD（路程/计时器/速度）→ 自动扫描对比片段 → 生成速度曲线对比 → 按布局合成导出对比视频。

- 仓库：`C:\Users\houjia\Documents\GitHub\ChronoSync`（三端 monorepo：www 网页 / desktop Windows / android）
- 线上地址：https://oh-yes0910.github.io/ChronoSync/
- 适合的观众：狂野飙车 9 玩家、喜欢对比调校/路线的录像分析者

## 2. 任务

为 ChronoSync 制作一支**宣传视频**（MP4，1920×1080，30fps）。

### 硬性要求（用户明确指定，不可改）

| 项 | 要求 |
|---|---|
| **主题** | **片段对比**——这是本次更新的重点新功能，全片围绕它 |
| **语音** | **无配音、无旁白**（纯视觉 + 屏幕文字；BGM 可有可无） |
| **节奏** | **快，不拖沓**——每个信息点推进要利落，不要长留白 |
| **时长** | 约 40 秒（35–45s 区间均可） |
| **素材** | 使用已备好的真实素材（见 §3），**不要伪造 UI 截图** |
| **不讲的东西** | 不用单独讲老版本历史、也不用做「新旧对比」叙事——直接讲功能本身 |

### 必须传达的内容（这是「说什么」的清单；怎么说、按什么顺序、用什么画面，你定）

1. **片段对比是什么**：在比赛录像里选定路程范围，自动识别速度表/计时器/路程，把多段录像放在一起对比。
2. **核心产出 —— 速度曲线**：两条（或多条）曲线同图对比，全程速度差异一目了然。（这是全片最有说服力的画面，素材 `speed-curve.png` 是从真实运行中导出的，峰值 400+ km/h）
3. **用时统计**：同一起终点范围，谁用时更短，直接给出结论。
4. **使用流程简单**：上传录屏 → 计时器区域自动识别 → 从头到尾扫描 → 出曲线/用时 → 一键导出对比视频。（每一步都有真实截图素材）
5. **本次更新的性能亮点**（数字可用于屏幕文字/徽章，来自真实实测）：
   - 安卓导出换上 GL 管线（MediaCodec 硬解硬编），**最快快 19 倍**
   - 抽帧 **42 帧/秒**（双视频并行）
   - 单帧 OCR 识别 **44ms**
   - 速度扫描**三层自愈**（不再卡死）
   - 体积：APK **79→43 MB**、Windows 安装包 **127→96 MB**
6. **三端可选提及**：网页 / Windows / 安卓，同一份代码。
7. **结尾落点**：线上地址 `oh-yes0910.github.io/ChronoSync`（CTA）。

### 完全由你决定的

- 分镜结构、帧数、每帧画面构图、动效、配色运用、文案措辞、转场方式。
- `STORYBOARD.md` 是上一轮的草稿（8 帧 ≈41s、含一版可能的画面描述）——**可以整篇重写**，只保留其中「事实基线」段的信息。重写后按 §5 流程重新装配即可；帧文件以 STORYBOARD 的 `src` 字段为准，旧帧文件可删可改。

## 3. 素材（全部已就绪，真实运行采集）

`capture/assets/`（原件）→ 运行 `stage-assets.mjs` 复制到 `assets/` 供帧引用：

| 文件 | 内容 |
|---|---|
| `speed-curve.png` | ★ 红蓝双曲线速度对比图（800×400，真实运行导出） |
| `segment-regions.png` | 片段对比配置界面实拍（三色区域标记覆盖比赛 HUD） |
| `hud-dual.png` | 双视频 HUD 并排实拍（速度 277/327 km/h） |
| `auto-detect.png` | 计时器区域自动识别结果（识别框 + 置信度） |
| `export-settings.png` | 导出设置面板实拍 |
| `app-icon.png` | 应用图标（秒表） |
| `desktop-home.png` / `android-home.png` / `landing-dark.png` | 三端主页实拍 |
| `assets/gsap.min.js` | GSAP 3.14.2 本地副本（帧动画用，已本地化，勿改回 CDN） |

重导素材的测试视频：`testdata/test_a.mp4` / `testdata/test_b.mp4`（各 25s / 720p，短剪版，推荐；不在 `www/` 下，避免被打进 APK）；原始录屏在 `C:\Users\houjia\Downloads\Screenrecorder-2026-07-16-*.mp4`（400MB+，慎用）。素材重导方法见 §8。

> 注意：现有截图采集于 2026-10，此后界面做过一轮改版（配色、卡片布局、图表样式，并新增了「虚速 / 真实速度」切换）。现有素材可以直接用，但和当前界面不完全一致；若追求「所见即所得」，按 §8.1 重新截图即可。

## 4. 设计真源

- **`frame.md`**（项目根）——品牌设计系统：调色板、字体层级、组件样式（由 blue-professional 预设按品牌色 remix 而来）。所有帧的视觉 token 从这里取。
- 品牌要点：主色靛蓝→紫渐变 `#6366f1→#8b5cf6`；深墨画布 `#18181b`；奶油纸 `#fafafa`；成功绿 `#22c55e`。禁纯黑纯白。
- 风格自由度很大，但**品牌色与字体层级请从 frame.md 取**，保持与产品一致。

## 5. 生产流程（工具链与命令）

### 5.1 工具链

- **HyperFrames**（HTML→视频渲染器，已装）：`npx hyperframes`（0.8.140；命令 `check` / `snapshot` / `render` / `preview`；`validate`/`inspect` 已废弃勿用）
- **技能文档（动手前必读）**：
  - `C:\Users\houjia\.agents\skills\hyperframes\SKILL.md`（总入口）
  - `C:\Users\houjia\.agents\skills\hyperframes-core\`（组合契约：template/timeline/clip 规则——结构性硬约束）
  - `C:\Users\houjia\.agents\skills\product-launch-video\SKILL.md`（产品发布视频工作流）
  - `C:\Users\houjia\.agents\skills\product-launch-video\sub-agents\frame-worker.md`（帧作者契约与自检清单）
  - `C:\Users\houjia\.agents\skills\hyperframes-animation\blueprints\` 与 `rules\`（可选的分镜形状与动效 recipe 库）
- **工作流脚本**：`C:\Users\houjia\.agents\skills\product-launch-video\scripts\`（`stage-assets` / `assemble-index` / `transitions` / `audio` / `captions`）

### 5.2 命令序列（在项目目录 `C:\Users\houjia\Documents\GitHub\ChronoSync\videos\chronosync-promo` 内执行）

```bash
cd "C:/Users/houjia/Documents/GitHub/ChronoSync/videos/chronosync-promo"

# ① 素材 staging（STORYBOARD 引用了新素材后跑）
node "C:/Users/houjia/.agents/skills/product-launch-video/scripts/stage-assets.mjs" --storyboard ./STORYBOARD.md --hyperframes .

# ② 装配 index（所有帧文件就位后）
node "C:/Users/houjia/.agents/skills/product-launch-video/scripts/assemble-index.mjs" --storyboard ./STORYBOARD.md --hyperframes .

# ③ 注入转场 + 校验
node "C:/Users/houjia/.agents/skills/product-launch-video/scripts/transitions.mjs" inject --storyboard ./STORYBOARD.md --hyperframes .
node "C:/Users/houjia/.agents/skills/product-launch-video/scripts/transitions.mjs" verify --storyboard ./STORYBOARD.md --index ./index.html

# ④ 质检（★ 必须带 Chrome 环境变量，见 §6 坑 1）
PUPPETEER_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" npx hyperframes check

# ⑤ 快照审阅（--at 传各帧中段时刻）
PUPPETEER_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" npx hyperframes snapshot --at 2,6,10,15,19,25,31,37
# 产出 snapshots/contact-sheet.jpg，人工过目确认无破碎/重叠/错位

# ⑥ 渲染成片（约 2 分钟）
PUPPETEER_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" npx hyperframes render --skill=product-launch-video --quality high --output renders/video.mp4
```

> 本视频无语音无字幕：**不用**跑 `audio.mjs` / `captions.mjs`。时长以你写在 STORYBOARD 的值为准（无需 sync-durations）。

### 5.3 帧的构建方式

按 `frame-worker.md` 契约构建：建议一帧一个子代理（或逐帧自行构建）。每个帧必须读：组合契约（hyperframes-core）+ `frame.md` + STORYBOARD 该帧块；如需分镜参考读 `blueprints/`，动效实现读 `rules/`。

## 6. 坑清单（已踩过，务必避开）

1. **Chrome 启动**：puppeteer 自带 Chrome 在本机启动失败（0xC000007B）。所有 `check`/`snapshot`/`render` 命令**必须带** `PUPPETEER_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"`。
2. **GSAP 必须用本地副本**：帧内 script 引用 `assets/gsap.min.js`（已就位）。**禁止**引用 jsdelivr CDN——外网请求会让 `check` 的 10s 导航超时报错。重新装配 index 后若出现 CDN 引用，替换成本地路径。
3. **字体 lint**：每个帧的 `<template>` 内必须声明 `@font-face { font-family: "Microsoft YaHei"; src: local("Microsoft YaHei"); }`（用到 Segoe UI / PingFang SC 同理），否则 lint 报 `font_family_without_font_face`。渲染机是 Windows，系统字体可用。
4. **内容质检红线**：`check` 拦文字重叠与对比度 <3:1——徽章/标签不要压住标题文字；浅色文字保证对比度。
5. **帧结构硬约束**（完整清单在 `frame-worker.md`）：`<template>` 包裹 + `data-composition-id`；所有 `<style>/<script>` 在 template 内；根样式用 `#root` 选择器；全出血背景必须放 `class="clip"` 层（带 `data-start/duration/track-index`）而非 `#root`；一个 `paused` timeline 注册到 `window.__timelines["<frame_id>"]`；无 CSS transition / repeat / yoyo / 随机数；GSAP 动效元素不得用 CSS transform 居中；主视觉 t≤0.5s 可见（fromTo 入场）；**非末帧不要 exit 动画**（转场由注入器负责）。
6. **时长一致性**：帧文件内 clip 的 `data-duration` 与 timeline 的 reveal 时刻，要和 STORYBOARD 该帧 duration 一致（改时长时两者同步改，动画在窗口内完成，否则被截断）。
7. **音频**：全静音是预期。若想加 BGM：本地 MusicGen 需 `pip install transformers torch soundfile`（约 2GB）；HeyGen 音乐库需凭据。不要试图加 TTS 语音（用户明确不要）。
8. **孤儿文件**：`01-old / 02-intro / 03-triplatform / 05-capabilities.html` 与 `assets/old-site.png` 是旧叙事的遗留，不再被引用——重写 STORYBOARD 后按新 `src` 清理即可。

## 7. 验收标准

1. `check` **0 errors**（warning 人工判断）。
2. `contact-sheet.jpg` 过目：所有帧出画正确，无破碎 / 黑帧 / 文字重叠。
3. `renders/video.mp4`：1920×1080 / 30fps / H.264 / **约 40 秒**（35–45 可接受）。
4. 观感：节奏快、无拖沓；每个信息点清晰；没有「前置倾泻后长时间冻结」的幻灯片感。
5. 事实核对：所有数字与 §2 清单一致；若用了占位数值（如用时统计的演示数字）需在交付说明中注明。

## 8. 附录

### 8.1 素材重导（仅在需要新截图时）

- 截图素材 = 真实运行 App：浏览器开 `http://localhost:8080`（启动：`cd C:\Users\houjia\Documents\GitHub\ChronoSync\www && node server.js`），进入「片段对比」→ 上传 `testdata/test_a.mp4` + `test_b.mp4` → 配置区域（三区域默认值，单位 %：distance `14.3,6.5,10.1,4.4` / timer `78.1,10.8,12.6,5` / speed `77.1,1.6,13.9,8.7`）→ 开始分析 → 生成速度曲线。
- 速度曲线图导出：对页面内 canvas 执行 `toDataURL('image/png')`，存 `capture/assets/speed-curve.png`。
- 自动化注意：用「页面内 fire-and-forget」方式跑流程（注入→配置→分析→曲线），大文件会让标签页被内存回收而重置。

### 8.2 关键文件速查

| 事项 | 路径 |
|---|---|
| 参考草稿（可整篇重写） | `<项目>/STORYBOARD.md` |
| 设计真源 | `<项目>/frame.md` |
| 帧作者契约 | `C:\Users\houjia\.agents\skills\product-launch-video\sub-agents\frame-worker.md` |
| 组合契约 | `C:\Users\houjia\.agents\skills\hyperframes-core\` |
| blueprints / rules | `C:\Users\houjia\.agents\skills\hyperframes-animation\` |
| 工作流脚本 | `C:\Users\houjia\.agents\skills\product-launch-video\scripts\` |
