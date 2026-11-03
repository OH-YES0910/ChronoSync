---
format: 1920x1080
message: "片段对比——两条调校哪条更快，一次看清"
arc: Demo Loop（钩子 → 模式登场 → 流程演示 → 速度曲线高潮 → 用时结论 → 性能 → CTA）
audience: 狂野飙车9 玩家与游戏录像对比爱好者
language: zh
music: driving energetic tech, modern, 100-120bpm
---

## 视频方向（本版脚本以「片段对比」为唯一主角）

- **palette**：深墨画布 #18181b 为主；数据/结论帧用奶油纸 #fafafa 提亮；accent = 靛蓝→紫渐变 #6366f1→#8b5cf6；曲线两色（红/蓝）与截图内实际曲线一致；success #22c55e。
- **motion grammar**：长尾 ease（power3）；无旁白 → 每帧按屏幕文字节拍 reveal，重头戏压后 50%；hold 至多 subtle jitter。
- **rhythm**：F4（速度曲线）是全片高潮；F5（用时结论）是 breather；F3 流程帧节奏最快。
- **negative list**：无浏览器 chrome/滚动条/真实光标；无漂浮 bokeh；禁 slideshow 与 screensaver 两种失败模式。
- **caption band**：内容保持上 83%。
- **语音：无**（纯动效 + 文字卡；BGM 视本地生成可用性）。

## Frame 1 — Hook：两条调校哪条更快

- scene: 深墨画布纯排版：「两条调校」slam → 同位换「哪条更快？」→ 底部小字「跑十次？还是一次看清。」
- duration: 3.5s
- poster: 3s
- transition_in: cut
- status: outline
- src: compositions/frames/01-hook.html
- type: hook
- persuasion: 提问制造张力
- beat: 好奇 + 张力
- blueprint: kinetic-type-beats (Reproduce)——同位 hard-cut word-swap + 结尾 beat-slam

narrativeRole: 用玩家最熟悉的疑问开场（调校对比），指向本片主角「片段对比」。
keyMessage: 这个问题，工具替你回答。

## Frame 2 — 操作 1-2：上传录屏 → 配置区域（快切）

- scene: 快节奏操作流，两步硬切：双 HUD 实拍 punch-in stamp「① 上传录屏」(0–2.2s) → hard-cut 三色区域标记实拍 stamp「② 配置区域」(2.2–4.5s)；每步一次短促 punch 缩放，禁止慢镜长推
- duration: 4.5s
- transition_in: zoom-through 0.3s
- status: outline
- src: compositions/frames/04-segments.html
- type: product_intro
- persuasion: Show-don't-tell proof（真实操作逐步展示）
- beat: 掌控感 · 快
- blueprint: device-surface-showcase (Adapt)——keep 实拍表面 signature；change 双步快切 + 步骤编号 stamp + punch 节拍
- asset_candidates: assets/hud-dual.png — 双 HUD 上传实拍；assets/segment-regions.png — 三色区域标记实拍

narrativeRole: 片段对比操作前两步，快切展示。
keyMessage: 上传两段录屏，框出三个区域。

## Frame 3 — 操作 3-4：自动识别 → 全程扫描（快切）

- scene: 快切继续：自动识别框特写 stamp「③ 自动识别」(0–2.7s) → hard-cut 同步分析双视频界面 stamp「④ 全程扫描」(2.7–5.5s)，绿色完成横幅/进度推进，每步 punch 切换
- duration: 5.5s
- transition_in: crossfade 0.3s
- status: outline
- src: compositions/frames/03-flow.html
- type: feature_showcase
- persuasion: Show-don't-tell proof（真实流程逐步展示）
- beat: 掌控感 · 快
- blueprint: device-surface-showcase (Adapt)——keep 实拍表面轮换 signature；change 双步快切 + 步骤编号 stamp + 扫描推进
- asset_candidates: assets/auto-detect.png — 计时器自动识别特写；assets/sync-analysis.png — 同步分析双视频扫描实拍

narrativeRole: 操作后两步全自动，快切收束到扫描完成。
keyMessage: 区域自动识别，从头扫到尾。

## Frame 4 — 速度曲线：同图对比（高潮）

- scene: speed-curve.png 曲线图全屏铺开，红蓝两条曲线沿时间轴**描边绘制动画**逐段画出（redraw 效果），随后两处峰值 stamp 标注「400+ km/h」，顶部标题「速度曲线 · 同图对比」
- duration: 6.5s
- transition_in: zoom-through 0.3s
- status: outline
- src: compositions/frames/04-curve.html
- type: benefit_highlight
- persuasion: 数据实证（Visual proof）
- beat: power + awe
- blueprint: dataviz-countup (Adapt)——keep 数据作主角 + camera push signature；change 计数环换为曲线描边绘制
- asset_candidates: assets/speed-curve.png — 红蓝双曲线速度对比图（800×400 实拍导出）

narrativeRole: 全片高潮——片段对比的核心产出：同一张图看清两条调校全程速度差异。
keyMessage: 速度曲线同图对比，差异一目了然。

## Frame 5 — 用时统计：谁先到终点

- scene: 奶油纸 breather 卡：标题「用时统计」+ 两枚大数字卡并排（test_a / test_b 的片段用时），先到的一枚绿色 ✓ 徽章
- duration: 3.5s
- transition_in: crossfade 0.3s
- status: outline
- src: compositions/frames/05-stats.html
- type: benefit_highlight
- persuasion: 结论落点
- beat: relief + clarity
- blueprint: titlecard-reveal (Reproduce)——两行结论卡 + 静 hold
- asset_candidates: （纯排版结论卡）

narrativeRole: 曲线之后的文字结论——用时统计直接回答 Frame 1 的问题。
keyMessage: 谁先到终点，一目了然。

## Frame 6 — 导出：GL 管线 19×

- scene: 深墨画布，「硬解硬编」per-word reveal，hero 数字「1×→19×」count-up 放大，glow blooms，export-settings 倾斜卡滑入 + 「⚡ 硬解硬编」徽章 spring-pop
- duration: 6.5s
- transition_in: zoom-through 0.3s
- status: animated
- src: compositions/frames/04-gl-pipeline.html
- type: benefit_highlight
- persuasion: Statistical proof
- beat: power + awe
- blueprint: dataviz-countup (Adapt)
- asset_candidates: assets/export-settings.png — 导出设置面板实拍

narrativeRole: 对比结果一键导出成视频——安卓端 GL 管线性能质变。
keyMessage: 导出也快：GL 管线 19×，硬解硬编。

## Frame 7 — 更快更稳更轻

- scene: 奶油纸画布，上排三枚数字徽章（42帧/秒 抽帧 · 44ms 识别 · 三层自愈），下排体积对撞（APK 79→43 · 安装包 127→96）
- duration: 6.5s
- transition_in: push-slide LEFT 0.3s
- status: animated
- src: compositions/frames/06-slim.html
- type: benefit_highlight
- persuasion: Value stacking + Statistical proof
- beat: relief + confidence
- blueprint: grid-card-assemble (Adapt)

narrativeRole: 收拢全链路性能与轻量化承诺。
keyMessage: 更快、更稳、更小。

## Frame 8 — CTA：两条入口

- scene: 深墨画布，app-icon 碎片聚拢 + 渐变横幅「立即体验新版本」；下方两条链接卡并排：左「在线体验」渐变卡 + Pages 地址 typewriter；右仓库界面实拍缩略（github-repo.png）+ 仓库地址 + 「Releases 下载」徽章
- duration: 5.5s
- transition_in: zoom-through 0.3s
- status: animated
- src: compositions/frames/08-cta.html
- type: cta
- persuasion: Future pacing + 双 CTA
- beat: motivation → urgency-to-act
- blueprint: logo-assemble-lockup (Reproduce)
- asset_candidates: assets/app-icon.png — ChronoSync 应用图标；assets/github-repo.png — GitHub 仓库主页真实截图（侧栏含 Releases 入口）

narrativeRole: 收束，双入口：在线体验 + 仓库下载。
keyMessage: 网页直接体验，仓库下载 Release。
