// 原生视频导出：调用打包的 ffmpeg.exe（多输入对比合成，硬件编码器优先，自动回落 libx264）
use std::io::{BufRead as _, BufWriter, Write as _};
use std::path::PathBuf;
use std::process::Stdio;
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Instant;

use base64::Engine as _;
use serde::{Deserialize, Serialize};
use tauri::Emitter;

// 隐藏子进程的终端窗口：ffmpeg.exe / explorer 可能弹出黑色控制台
const CREATE_NO_WINDOW: u32 = 0x08000000;

// 正在运行的导出 ffmpeg 子进程：cancel_export 命令据此终止（对齐安卓 cancelExport + 前端看门狗）
static EXPORT_CHILD: Mutex<Option<std::process::Child>> = Mutex::new(None);
// 取消标志：覆盖「子进程已被前端线程取走、正在等待退出」的窗口期
static EXPORT_CANCELLED: AtomicBool = AtomicBool::new(false);

fn export_child_lock() -> std::sync::MutexGuard<'static, Option<std::process::Child>> {
    EXPORT_CHILD.lock().unwrap_or_else(|e| e.into_inner())
}

/// 给子进程加 CREATE_NO_WINDOW（仅 Windows 有效），隐藏弹出的终端窗口
fn hide_console(cmd: &mut std::process::Command) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    #[cfg(not(windows))]
    {
        let _ = cmd;
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExportResult {
    pub size: u64,
    pub width: u32,
    pub height: u32,
    pub frames: u32,
    pub elapsed_ms: u64,
    pub path: String,
    #[serde(default)]
    pub engine: String,
    /// 输出视频中间帧的平均亮度（0~255）；用于前端自检黑帧，失败时为 None
    #[serde(default)]
    pub avg_luma: Option<f64>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InputSeg {
    pub path: String,
    pub start_sec: f64,
    pub end_sec: f64,
    /// 相对输出时间轴的起始延时（秒）。>=0 表示该路视频在前 delay 秒内不显示（黑场）。
    /// 用于同帧对比的 offset 对齐：不同视频按各自偏移错开。缺省为 0（对齐片段对比行为）。
    #[serde(default)]
    pub delay_sec: f64,
}

// ===== 上传文件持久化：分块写入临时目录，供原生导出直接读盘 =====

fn uploads_dir() -> PathBuf {
    let dir = dirs::data_local_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("ChronoSyncNative")
        .join("uploads");
    let _ = std::fs::create_dir_all(&dir);
    dir
}

#[tauri::command]
pub fn persist_file_begin(file_name: String) -> Result<String, String> {
    let safe: String = file_name
        .chars()
        .map(|c| if c.is_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let path = uploads_dir().join(format!("{}_{}", ts, safe));
    std::fs::File::create(&path).map_err(|e| e.to_string())?;
    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
pub fn persist_file_append(path: String, data_b64: String) -> Result<(), String> {
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(data_b64)
        .map_err(|e| e.to_string())?;
    let f = std::fs::OpenOptions::new()
        .append(true)
        .open(&path)
        .map_err(|e| e.to_string())?;
    let mut w = BufWriter::new(f);
    w.write_all(&bytes).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn persist_file_end(path: String) -> Result<(), String> {
    std::fs::metadata(&path).map_err(|e| e.to_string()).map(|_| ())
}

// ===== 保存位置 / 打开文件夹 =====

#[tauri::command]
pub async fn pick_save_location(_app: tauri::AppHandle, default_name: String) -> Result<Option<String>, String> {
    // 用 rfd 官方异步 API（AsyncFileDialog）：内部在独立线程 + STA + 消息泵里跑 IFileDialog，
    // 之前的 spawn_blocking + 同步 save_file() 在线程池线程缺消息泵 → 对话框挂死不出现。
    let mut dlg = rfd::AsyncFileDialog::new();
    if let Some(dir) = dirs::download_dir() {
        dlg = dlg.set_directory(dir);
    }
    dlg = dlg.set_file_name(&default_name).add_filter("MP4 视频", &["mp4"]);
    let picked = dlg.save_file().await;
    Ok(picked.map(|f| f.path().to_string_lossy().to_string()))
}

#[tauri::command]
pub fn reveal_in_explorer(path: String) -> Result<(), String> {
    let mut cmd = std::process::Command::new("explorer");
    cmd.arg(format!("/select,{path}"));
    hide_console(&mut cmd);
    cmd.spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

// ===== ffmpeg 多输入合成导出 =====

/// 查找 ffmpeg.exe（导出与速度帧提取共用）：
/// 1. 资源目录 bin/（打包资源）
/// 2. 当前 exe 同目录 bin/（NSIS 安装包布局）
/// 3. 当前 exe 同目录（ffmpeg.exe 与主程序并列）
/// 4. 当前工作目录（开发模式）
/// 5. PATH 环境变量中的 ffmpeg.exe
/// 6. 兜底：直接按名字调用 ffmpeg（由系统解析）
fn resolve_ffmpeg(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    use tauri::Manager;
    if let Ok(dir) = app.path().resource_dir() {
        let p = dir.join("bin").join("ffmpeg.exe");
        if p.exists() {
            return Ok(p);
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let p = dir.join("bin").join("ffmpeg.exe");
            if p.exists() {
                return Ok(p);
            }
            let p = dir.join("ffmpeg.exe");
            if p.exists() {
                return Ok(p);
            }
        }
    }
    let cwd_ff = PathBuf::from("ffmpeg.exe");
    if cwd_ff.exists() {
        return Ok(cwd_ff);
    }
    // 系统 PATH 查找
    if let Ok(paths) = std::env::var("PATH") {
        for dir in std::env::split_paths(&paths) {
            let p = dir.join("ffmpeg.exe");
            if p.exists() {
                return Ok(p);
            }
        }
    }
    let mut probe_cmd = std::process::Command::new("ffmpeg");
    probe_cmd.arg("-version");
    hide_console(&mut probe_cmd);
    if let Ok(out) = probe_cmd.output() {
        if out.status.success() {
            return Ok(PathBuf::from("ffmpeg"));
        }
    }
    Err("未找到 ffmpeg.exe".into())
}

fn probe_hw_encoders(ff: &PathBuf) -> Vec<String> {
    let mut found = Vec::new();
    let mut cmd = std::process::Command::new(ff);
    cmd.args(["-hide_banner", "-encoders"]);
    hide_console(&mut cmd);
    if let Ok(out) = cmd.output() {
        if out.status.success() {
            let list = String::from_utf8_lossy(&out.stdout);
            for name in ["h264_qsv", "h264_nvenc", "h264_amf"] {
                if list.contains(name) {
                    found.push(name.to_string());
                }
            }
        }
    }
    found
}

fn probe_source_size(ff: &PathBuf, input: &str) -> Option<(u32, u32)> {
    let mut cmd = std::process::Command::new(ff);
    cmd.args(["-hide_banner", "-i", input]);
    hide_console(&mut cmd);
    let out = cmd.output().ok()?;
    let text = String::from_utf8_lossy(&out.stderr);
    for part in text.split(',') {
        let p = part.trim();
        if p.contains('x') && p.chars().next().is_some_and(|c| c.is_ascii_digit()) {
            let dims: Vec<&str> = p.split_whitespace().last()?.split('x').collect();
            if dims.len() == 2 {
                if let (Ok(w), Ok(h)) = (dims[0].parse::<u32>(), dims[1].parse::<u32>()) {
                    if w > 0 && h > 0 {
                        return Some((w, h));
                    }
                }
            }
        }
    }
    None
}

// filter_complex：每路 trim→延时可选→缩放到单元格→统一帧率，再按布局拼合
// delays：每路相对输出时间轴的起始延时（秒）；有延时的一路在前面补齐黑场，实现 offset 对齐
fn build_filter(n: usize, layout: &str, cw: u32, ch: u32, fps: u32, durs: &[f64], delays: &[f64]) -> Result<String, String> {
    if n < 2 || n > 4 {
        return Err(format!("不支持的视频数量: {n}（支持 2~4）"));
    }
    let mut chains = Vec::new();
    for k in 0..n {
        let mut chain = format!("[{k}:v]trim=end={:.3},setpts=PTS-STARTPTS", durs[k]);
        // 有延时：先 setpts 推进时间轴，再在延时区间填充黑场
        // 用 color=0x000000@0（RGBA 十六进制）兼容所有 ffmpeg 版本（含旧版 wasm），
        // 旧版不接受 color=black 命名颜色
        if delays[k] > 0.0 {
            chain.push_str(&format!(
                ",setpts=PTS+{:.3}/TB,tpad=start_duration={:.3}:color=0x000000@0",
                delays[k], delays[k]
            ));
        }
        chain.push_str(&format!(",scale={cw}:{ch},setsar=1,fps={fps},format=yuv420p[{k}]"));
        chains.push(chain);
    }
    let ins: String = (0..n).map(|k| format!("[{k}]")).collect();
    let compose = match layout {
        "horizontal" => format!("{ins}hstack=inputs={n}[vout]"),
        "top1-bottom2" if n == 3 => {
            format!("{ins}xstack=inputs=3:layout={}_0|0_{}|{}_{}:fill=black[vout]", cw / 2, ch, cw, ch)
        }
        "top2-bottom1" if n == 3 => {
            format!("{ins}xstack=inputs=3:layout=0_0|{}_0|{}/2_{}:fill=black[vout]", cw, cw / 2, ch)
        }
        "grid-4" if n == 4 => {
            format!("{ins}xstack=inputs=4:layout=0_0|{cw}_0|0_{ch}|{cw}_{ch}:fill=black[vout]")
        }
        _ => format!("{ins}vstack=inputs={n}[vout]"),
    };
    Ok(format!("{};{}", chains.join(";"), compose))
}

// 最终画布尺寸（与网页版几何一致）
fn canvas_size(layout: &str, n: usize, cw: u32, ch: u32) -> (u32, u32) {
    match layout {
        "horizontal" => (cw * n as u32, ch),
        "top1-bottom2" | "top2-bottom1" if n == 3 => (cw * 2, ch * 2),
        "grid-4" if n == 4 => (cw * 2, ch * 2),
        _ => (cw, ch * n as u32),
    }
}

#[tauri::command]
pub async fn export_video_native(
    app: tauri::AppHandle,
    inputs: Vec<InputSeg>,
    layout: String,
    target_height: u32,
    target_fps: u32,
    bitrate_bps: u32,
    output_path: Option<String>,
) -> Result<ExportResult, String> {
    tauri::async_runtime::spawn_blocking(move || {
        ffmpeg_export(app, inputs, &layout, target_height, target_fps, bitrate_bps, output_path)
    })
    .await
    .map_err(|e| format!("导出线程失败: {e}"))?
}

fn ffmpeg_export(
    app: tauri::AppHandle,
    inputs: Vec<InputSeg>,
    layout: &str,
    target_height: u32,
    target_fps: u32,
    bitrate_bps: u32,
    output_path: Option<String>,
) -> Result<ExportResult, String> {
    let started = Instant::now();
    let n = inputs.len();
    if n < 2 || n > 4 {
        return Err(format!("需要 2~4 个视频，收到 {n} 个"));
    }
    for seg in &inputs {
        if seg.end_sec <= seg.start_sec {
            return Err("存在无效的片段范围".into());
        }
    }
    let ff = resolve_ffmpeg(&app)?;

    // 输出路径：前端已选则用之；否则下载文件夹默认名
    let out_path = match output_path {
        Some(p) if !p.trim().is_empty() => PathBuf::from(p),
        _ => {
            let stem = std::path::Path::new(&inputs[0].path)
                .file_stem()
                .map(|s| s.to_string_lossy().to_string())
                .unwrap_or_else(|| "video".into());
            let date = today_string();
            dirs::download_dir()
                .unwrap_or_else(|| dirs::data_local_dir().unwrap_or_else(|| PathBuf::from(".")))
                .join(format!("片段对比_{}_{}.mp4", stem, date))
        }
    };

    // 单元格尺寸基于第一个输入源分辨率
    let (src_w, src_h) = probe_source_size(&ff, &inputs[0].path).unwrap_or((1920, 1080));
    let scale = (target_height as f64 / src_h as f64).min(1.0);
    let mut cw = ((src_w as f64 * scale).round() as u32) & !1;
    let mut ch = ((src_h as f64 * scale).round() as u32) & !1;
    if cw < 2 {
        cw = 2;
    }
    if ch < 2 {
        ch = 2;
    }

    let durs: Vec<f64> = inputs.iter().map(|s| s.end_sec - s.start_sec).collect();
    let delays: Vec<f64> = inputs.iter().map(|s| s.delay_sec.max(0.0)).collect();
    let max_dur = durs.iter().cloned().fold(0.0_f64, f64::max);
    let max_delay = delays.iter().cloned().fold(0.0_f64, f64::max);
    // 输出总时长：最长片段 + 最大起始延时（延时的一路前面凑黑场）
    let out_dur = max_dur + max_delay;
    let total = (out_dur * target_fps as f64).ceil().max(1.0) as u32;
    let kbps = (bitrate_bps / 1000).max(500);

    let filter = build_filter(n, layout, cw, ch, target_fps, &durs, &delays)?;
    let (out_w, out_h) = canvas_size(layout, n, cw, ch);

    // 编码器候选：硬件优先，libx264 兜底
    let mut candidates = probe_hw_encoders(&ff);
    candidates.push("libx264".into());

    let mut last_err = String::new();
    EXPORT_CANCELLED.store(false, Ordering::SeqCst);
    for enc in &candidates {
        if EXPORT_CANCELLED.load(Ordering::SeqCst) {
            return Err("导出已取消".into());
        }
        let _ = std::fs::remove_file(&out_path);
        let mut cmd = std::process::Command::new(&ff);
        cmd.arg("-y").arg("-hide_banner").arg("-loglevel").arg("error");
        for seg in &inputs {
            cmd.args(["-ss", &format!("{:.3}", seg.start_sec)]);
            cmd.args(["-i", &seg.path]);
        }
        cmd.args(["-filter_complex", &filter]);
        cmd.args(["-map", "[vout]"]);
        match enc.as_str() {
            "libx264" => {
                cmd.args(["-preset", "veryfast", "-crf", "18"]);
            }
            _ => {}
        }
        cmd.args([
            "-b:v",
            &format!("{}k", kbps),
            "-maxrate",
            &format!("{}k", kbps * 2),
            "-bufsize",
            &format!("{}k", kbps * 4),
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-progress",
            "pipe:1",
            "-nostats",
        ])
        .arg(&out_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
        hide_console(&mut cmd);

        let child = match cmd.spawn() {
            Ok(c) => c,
            Err(e) => {
                last_err = e.to_string();
                continue;
            }
        };
        // 注册到全局句柄，供 cancel_export 命令终止
        {
            let mut g = export_child_lock();
            *g = Some(child);
        }

        // 进度：解析 -progress pipe:1 的 frame=N 行（stdout 从全局句柄取出）
        let stdout = export_child_lock().as_mut().and_then(|c| c.stdout.take());
        if let Some(stdout) = stdout {
            let app2 = app.clone();
            let reader = std::io::BufReader::new(stdout);
            let mut last_emit = Instant::now();
            for line in reader.lines().map_while(Result::ok) {
                if let Some(v) = line.strip_prefix("frame=") {
                    if let Ok(done) = v.trim().parse::<u32>() {
                        if last_emit.elapsed().as_millis() > 120 {
                            last_emit = Instant::now();
                            let pct = ((done as f64 / total as f64) * 100.0).min(99.0) as u8;
                            let _ = app2.emit(
                                "export-progress",
                                serde_json::json!({"stage": "encode", "pct": pct, "frames": done, "total": total}),
                            );
                        }
                    }
                }
            }
        }

        // 取回句柄等待结束（已被 cancel_export take 走则说明任务被取消）
        let output = match export_child_lock().take() {
            Some(c) => c.wait_with_output().map_err(|e| e.to_string())?,
            None => return Err("导出已取消".into()),
        };
        if EXPORT_CANCELLED.load(Ordering::SeqCst) {
            let _ = std::fs::remove_file(&out_path);
            return Err("导出已取消".into());
        }
        if output.status.success() {
            let size = std::fs::metadata(&out_path).map(|m| m.len()).unwrap_or(0);
            let _ = app.emit(
                "export-progress",
                serde_json::json!({"stage": "encode", "pct": 100, "frames": total, "total": total}),
            );
            // 自检：抽一帧算平均亮度，供前端判断是否黑帧（失败绝不影响导出结果）
            let avg_luma = measure_avg_luma(&ff, &out_path, (out_dur * 0.5).min(1.0));
            return Ok(ExportResult {
                size,
                width: out_w,
                height: out_h,
                frames: total,
                elapsed_ms: started.elapsed().as_millis() as u64,
                path: out_path.to_string_lossy().to_string(),
                engine: if enc == "libx264" { "FFmpeg libx264软编".into() } else { format!("FFmpeg {enc}硬编") },
                avg_luma,
            });
        }
        let stderr = String::from_utf8_lossy(&output.stderr);
        // 保留完整 stderr 便于定位（截断防刷屏）
        let full = stderr.lines().collect::<Vec<_>>().join(" | ");
        last_err = format!(
            "{enc} 失败: {}",
            if full.len() > 600 { format!("{}…", &full[..600]) } else { full }
        );
    }

    Err(if last_err.is_empty() { "导出失败".into() } else { last_err })
}

/// 抽取一帧灰度图，返回 0~255 的平均亮度。失败返回 None（绝不影响导出结果）。
fn measure_avg_luma(ff: &PathBuf, out: &PathBuf, at_sec: f64) -> Option<f64> {
    let mut cmd = std::process::Command::new(ff);
    cmd.arg("-hide_banner")
        .arg("-loglevel")
        .arg("error")
        .arg("-ss")
        .arg(format!("{at_sec:.3}"))
        .arg("-i")
        .arg(out)
        .arg("-frames:v")
        .arg("1")
        .arg("-f")
        .arg("rawvideo")
        .arg("-pix_fmt")
        .arg("gray")
        .arg("-")
        .stdout(Stdio::piped())
        .stderr(Stdio::null());
    hide_console(&mut cmd);
    let output = cmd.output().ok()?;
    if !output.status.success() || output.stdout.is_empty() {
        return None;
    }
    let sum: u64 = output.stdout.iter().map(|&b| b as u64).sum();
    Some(sum as f64 / output.stdout.len() as f64)
}

/// 终止正在进行的导出：前端看门狗（30 秒无进度回调）超时时调用，对齐安卓 cancelExport
#[tauri::command]
pub fn cancel_export() -> Result<(), String> {
    // 始终置标志：覆盖「子进程已被前端线程 take 走、正在等待退出」的窗口期（此时 CHILD 为 None）。
    // 跨任务污染由 ffmpeg_export 入口的 EXPORT_CANCELLED.store(false) 兜底——每次新导出都会重置。
    EXPORT_CANCELLED.store(true, Ordering::SeqCst);
    if let Some(mut c) = export_child_lock().take() {
        let _ = c.kill();
    }
    Ok(())
}

// ===== FFmpeg 帧提取（速度曲线扫描用）=====

fn speed_frames_dir() -> PathBuf {
    // 与 history_root() 一样放在 $APPLOCALDATA 下，这样 asset 协议 scope
    // $APPLOCALDATA/speed_frames/** 能覆盖，前端 convertFileSrc 才能加载抽帧图片。
    // 旧版本曾放在 ChronoSyncNative/speed_frames（$APPLOCALDATA 的兄弟目录），
    // 不在 asset scope 内，导致桌面端速度曲线图片全部加载失败。
    let dir = dirs::data_local_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("com.chronosync.native")
        .join("speed_frames");
    let _ = std::fs::create_dir_all(&dir);
    dir
}

/// 清理速度帧缓存目录
#[tauri::command]
pub fn cleanup_speed_frames() -> Result<(), String> {
    let dir = speed_frames_dir();
    if let Ok(entries) = std::fs::read_dir(dir) {
        for e in entries.flatten() {
            let _ = std::fs::remove_file(e.path());
        }
    }
    Ok(())
}

/// 返回速度帧缓存目录路径
#[tauri::command]
pub fn get_speed_frames_dir() -> Result<String, String> {
    Ok(speed_frames_dir().to_string_lossy().to_string())
}

// ===== 历史记录管理：让用户查看并清理上传缓存/速度帧占用的磁盘空间 =====
// 覆盖两个目录：uploads（上传落盘，48h 自动过期）+ speed_frames（速度曲线抽帧缓存）。
// 只操作这两个已知目录内的普通文件，绝不递归、绝不触碰其它路径。

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StorageEntry {
    /// 分组：'uploads' | 'speedFrames'（前端据此显示分组名）
    pub group: String,
    /// 文件名（不含路径）
    pub name: String,
    /// 完整路径（删除时回传）
    pub path: String,
    /// 字节数
    pub size: u64,
    /// 最后修改时间（Unix 毫秒）
    pub modified_ms: u64,
}

/// 列出两个缓存目录中的全部文件（含大小与修改时间），按修改时间倒序
#[tauri::command]
pub fn list_storage() -> Result<Vec<StorageEntry>, String> {
    let mut out = Vec::new();
    let groups: [(&str, PathBuf); 2] = [
        ("uploads", uploads_dir()),
        ("speedFrames", speed_frames_dir()),
    ];
    for (group, dir) in groups {
        if let Ok(entries) = std::fs::read_dir(&dir) {
            for e in entries.flatten() {
                let path = e.path();
                if !path.is_file() {
                    continue;
                }
                let meta = match e.metadata() {
                    Ok(m) => m,
                    Err(_) => continue,
                };
                let modified_ms = meta
                    .modified()
                    .ok()
                    .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                    .map(|d| d.as_millis() as u64)
                    .unwrap_or(0);
                out.push(StorageEntry {
                    group: group.to_string(),
                    name: e.file_name().to_string_lossy().to_string(),
                    path: path.to_string_lossy().to_string(),
                    size: meta.len(),
                    modified_ms,
                });
            }
        }
    }
    out.sort_by(|a, b| b.modified_ms.cmp(&a.modified_ms));
    Ok(out)
}

/// 删除单个缓存文件；路径必须在已知缓存目录内（防误删任意路径），不存在视为已删除
#[tauri::command]
pub fn delete_storage(path: String) -> Result<bool, String> {
    let allowed: [PathBuf; 2] = [uploads_dir(), speed_frames_dir()];
    let p = PathBuf::from(&path);
    let in_known_dir = allowed.iter().any(|dir| p.starts_with(dir));
    if !in_known_dir {
        return Err("路径不在缓存目录内，已拒绝删除".into());
    }
    if !p.exists() {
        return Ok(false);
    }
    std::fs::remove_file(&p).map_err(|e| e.to_string())?;
    Ok(true)
}

/// 清空全部缓存（uploads + speed_frames）；返回删除的字节总数
#[tauri::command]
pub fn clear_storage() -> Result<u64, String> {
    let mut freed: u64 = 0;
    let dirs: [PathBuf; 2] = [uploads_dir(), speed_frames_dir()];
    for dir in dirs {
        if let Ok(entries) = std::fs::read_dir(&dir) {
            for e in entries.flatten() {
                let path = e.path();
                if !path.is_file() {
                    continue;
                }
                let size = e.metadata().map(|m| m.len()).unwrap_or(0);
                if std::fs::remove_file(&path).is_ok() {
                    freed += size;
                }
            }
        }
    }
    Ok(freed)
}

/// 删除目录中属于指定 prefix 的旧帧文件（.png/.jpg）。
/// 上次中途失败的残留会让输出计数校验永远对不上，导致所有快速路径被
/// 误判失败、掉进逐帧回落（每帧起一个 ffmpeg 进程，极慢）。
fn cleanup_prefix_files(out_dir: &PathBuf, prefix: &str) {
    let p = format!("{prefix}_");
    if let Ok(entries) = std::fs::read_dir(out_dir) {
        for e in entries.flatten() {
            let name = e.file_name().to_string_lossy().to_string();
            if name.starts_with(&p) && (name.ends_with(".png") || name.ends_with(".jpg")) {
                let _ = std::fs::remove_file(e.path());
            }
        }
    }
}

/// 批量提取帧：一次性从视频中提取多个时间戳的帧，保存为 JPEG。
/// 性能要点：
/// 1. `-ss` 前置于 `-i`（前置 seek）：从最早目标时间戳前 0.5s 开始解码，
///    避免 select 过滤器从片头解码整条视频
/// 2. 输出 JPEG（-q:v 2）：编码比 PNG 快一个量级，JS 侧解码同样更快；
///    识别前会二值化，压缩痕迹无影响
/// 3. scale 到 ≤960px 宽：OCR 裁剪区域最大 300px 宽，足够用，
///    编码/解码成本随像素数下降
/// 返回 "ok" 或错误信息。
// 同步实现放在工作线程执行，避免批量 ffmpeg 抽帧 freezing UI（进度条不动、窗口无响应）
fn extract_speed_frames_batch_impl(
    app: tauri::AppHandle,
    video_path: String,
    timestamps: Vec<f64>,
    prefix: String,
) -> Result<String, String> {
    if timestamps.is_empty() {
        return Err("empty timestamps".into());
    }

    let ffmpeg = resolve_ffmpeg(&app)?;

    let out_dir = speed_frames_dir();
    cleanup_prefix_files(&out_dir, &prefix);

    // 前置 seek 到最早目标前 0.5s；-ss 前置于 -i 时输出 t 从 ~0 开始，
    // select 窗口需同步平移（t = 原始时间戳 - seek）
    let min_ts = timestamps.iter().cloned().fold(f64::INFINITY, f64::min);
    let seek = (min_ts - 0.5).max(0.0);
    let build_select = |shift: bool| -> String {
        timestamps.iter().map(|ts| {
            let t = if shift { (ts - seek).max(0.0) } else { *ts };
            format!("between(t,{:.3},{:.3})", t - 0.01, t + 0.01)
        }).collect::<Vec<_>>().join("+")
    };
    // trunc(min(iw,960)/2)*2：不放大 + mjpeg 要求的偶数尺寸（单引号保护逗号）；
    // out_range=full + yuvj420p：mjpeg 编码器要求 full-range YUV（ffmpeg 8 默认拒绝 limited-range）
    let scale = "scale=w='trunc(min(iw,960)/2)*2':h=-2:out_range=full,format=yuvj420p";
    let vf_seeking = format!("select='{}',{scale}", build_select(true));
    let vf_full = format!("select='{}',{scale}", build_select(false));

    let out_base = format!("{}/{}_%04d.jpg", out_dir.to_string_lossy(), prefix);
    let seek_arg = format!("{seek:.3}");

    let check = |out: &std::process::Output| -> bool {
        out.status.success() && count_output_files(&out_dir, &prefix) == timestamps.len()
    };

    // 方案1：前置 seek + 硬件加速（自动选择）+ 多线程
    let hwaccels = ["d3d12va", "d3d11va", "dxva2", "qsv", "cuda", "vaapi"];
    for hwaccel in &hwaccels {
        let output = std::process::Command::new(&ffmpeg)
            .args([
                "-hwaccel", hwaccel,
                "-hwaccel_output_format", "nv12",
                "-ss", &seek_arg,
                "-threads", "0",
                "-i", &video_path,
                "-vf", &vf_seeking,
                "-vsync", "vfr",
                "-f", "image2",
                "-q:v", "2",
                "-y",
                &out_base,
            ])
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .output();

        if let Ok(out) = output {
            if check(&out) {
                return Ok("ok".into());
            }
        }
    }

    // 方案2：前置 seek + 纯软解 + 多线程
    let output = std::process::Command::new(&ffmpeg)
        .args([
            "-ss", &seek_arg,
            "-threads", "0",
            "-i", &video_path,
            "-vf", &vf_seeking,
            "-vsync", "vfr",
            "-f", "image2",
            "-q:v", "2",
            "-y",
            &out_base,
        ])
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output()
        .map_err(|e| format!("启动 ffmpeg 失败: {e}"))?;

    if check(&output) {
        return Ok("ok".into());
    }

    // 方案3：不 seek 全量解码（-ss 与 select 组合异常时的保底，select 用原始时间戳）
    cleanup_prefix_files(&out_dir, &prefix);
    let output = std::process::Command::new(&ffmpeg)
        .args([
            "-threads", "0",
            "-i", &video_path,
            "-vf", &vf_full,
            "-vsync", "vfr",
            "-f", "image2",
            "-q:v", "2",
            "-y",
            &out_base,
        ])
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output()
        .map_err(|e| format!("启动 ffmpeg 失败: {e}"))?;

    if check(&output) {
        return Ok("ok".into());
    }

    // 方案4：回落 - 逐帧提取（同样走 seek + JPEG）
    extract_speed_frames_fallback(&ffmpeg, &video_path, &timestamps, &prefix, &out_dir)
}

/// 批量抽帧（异步包装）：把同步 ffmpeg 循环放到线程池，UI 保持响应。
#[tauri::command]
pub async fn extract_speed_frames_batch(
    app: tauri::AppHandle,
    video_path: String,
    timestamps: Vec<f64>,
    prefix: String,
) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        extract_speed_frames_batch_impl(app, video_path, timestamps, prefix)
    })
    .await
    .map_err(|e| format!("抽帧线程失败: {e}"))?
}


/// 统计输出文件数量
fn count_output_files(out_dir: &PathBuf, prefix: &str) -> usize {
    std::fs::read_dir(out_dir)
        .map(|entries| {
            entries.filter_map(|e| e.ok())
                .filter(|e| {
                    let name = e.file_name().to_string_lossy().to_string();
                    name.starts_with(&format!("{prefix}_")) && name.ends_with(".jpg")
                })
                .count()
        })
        .unwrap_or(0)
}

/// 回落方案：逐帧提取
fn extract_speed_frames_fallback(
    ffmpeg: &PathBuf,
    video_path: &str,
    timestamps: &[f64],
    prefix: &str,
    out_dir: &PathBuf,
) -> Result<String, String> {
    for (i, ts) in timestamps.iter().enumerate() {
        let out_file = out_dir.join(format!("{}_{:04}.jpg", prefix, i + 1));
        let output = std::process::Command::new(ffmpeg)
            .args([
                "-ss",
                &format!("{ts:.3}"),
                "-i",
                video_path,
                "-vframes",
                "1",
                "-vf",
                "scale=w='trunc(min(iw,960)/2)*2':h=-2:out_range=full,format=yuvj420p",
                "-f",
                "image2",
                "-q:v",
                "2",
                "-y",
                &out_file.to_string_lossy(),
            ])
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .output()
            .map_err(|e| format!("启动 ffmpeg 失败: {e}"))?;

        if !output.status.success() || !out_file.exists() {
            return Err(format!("ffmpeg frame {} failed at t={:.3}", i, ts));
        }
    }
    Ok("ok".into())
}

fn today_string() -> String {
    let dur = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default();
    let days = dur.as_secs() as i64 / 86400;
    let (y, m, d) = civil_from_days(days);
    format!("{:04}-{:02}-{:02}", y, m, d)
}

fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719468;
    let era = z.div_euclid(146097);
    let doe = z.rem_euclid(146097);
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = (doy - (153 * mp + 2) / 5 + 1) as u32;
    let m = if mp < 10 { mp + 3 } else { mp - 9 } as u32;
    (if m <= 2 { y + 1 } else { y }, m, d)
}


/// 用系统默认浏览器打开外部链接（更新下载等）。
#[tauri::command]
pub fn open_external(url: String) -> Result<(), String> {
    // 仅允许 http/https，避免误打开本地路径或其他协议
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err("仅支持 http/https 链接".to_string());
    }
    let mut cmd = std::process::Command::new("cmd");
    cmd.args(["/C", "start", "", &url]);
    hide_console(&mut cmd);
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}


/// 下载更新包到下载目录（原生流式下载，实时上报进度：cs://download-progress）。
/// 返回保存路径；下载完成后由前端调用 install_update 触发安装。
// 同步下载实现放到工作线程，避免阻塞 UI
fn download_file_impl(app: tauri::AppHandle, url: String, file_name: String) -> Result<String, String> {
    use std::io::Read as _;

    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return Err("仅支持 http/https 链接".to_string());
    }
    let safe: String = file_name.chars()
        .map(|c| if c.is_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    if safe.is_empty() { return Err("无效的文件名".to_string()); }
    let dir = dirs::download_dir()
        .or_else(|| dirs::home_dir().map(|h| h.join("Downloads")))
        .or_else(|| std::env::var_os("USERPROFILE").map(|p| std::path::PathBuf::from(p).join("Downloads")))
        .or_else(|| dirs::home_dir())
        .ok_or_else(|| "无法获取下载目录".to_string())?;
    let _ = std::fs::create_dir_all(&dir);
    let path = dir.join(&safe);
    // 先下到 .part 临时文件，完整下载后再改名；避免中途失败留下半成品被 check_downloaded 误认
    let part = dir.join(format!("{}.part", safe));
    let _ = std::fs::remove_file(&part);

    let resp = ureq::get(&url)
        .timeout(std::time::Duration::from_secs(30))
        .call()
        .map_err(|e| format!("连接失败: {}", e))?;
    let total: u64 = resp.header("Content-Length")
        .and_then(|v| v.parse().ok())
        .unwrap_or(0);

    let mut reader = resp.into_reader();
    let mut file = std::fs::File::create(&part).map_err(|e| format!("创建文件失败: {}", e))?;
    let mut buf = [0u8; 64 * 1024];
    let mut downloaded: u64 = 0;
    let mut last_emit = Instant::now();
    loop {
        let n = reader.read(&mut buf).map_err(|e| format!("读取失败: {}", e))?;
        if n == 0 { break; }
        file.write_all(&buf[..n]).map_err(|e| format!("写入失败: {}", e))?;
        downloaded += n as u64;
        // 每 120ms 上报一次，避免刷爆事件通道
        if last_emit.elapsed() >= std::time::Duration::from_millis(120) {
            let pct = if total > 0 {
                ((downloaded as f64 / total as f64) * 100.0).min(100.0) as u32
            } else { 0 };
            let _ = app.emit("cs://download-progress", serde_json::json!({
                "pct": pct,
                "downloaded": downloaded,
                "total": total
            }));
            last_emit = Instant::now();
        }
    }
    file.flush().map_err(|e| format!("刷新失败: {}", e))?;
    drop(file);
    if downloaded < 1024 {
        let _ = std::fs::remove_file(&part);
        return Err("下载文件过小，疑似失败".to_string());
    }
    // 完整下载后才改名为正式文件，check_downloaded 只认正式名
    let _ = std::fs::remove_file(&path);
    std::fs::rename(&part, &path).map_err(|e| format!("保存文件失败: {}", e))?;
    // 发送 100% 完成事件
    let _ = app.emit("cs://download-progress", serde_json::json!({
        "pct": 100,
        "downloaded": downloaded,
        "total": total
    }));
    Ok(path.to_string_lossy().to_string())
}

/// 下载更新包（异步包装）：同步 HTTP 读写放到线程池，UI 进度正常刷新。
#[tauri::command]
pub async fn download_file(app: tauri::AppHandle, url: String, file_name: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || download_file_impl(app, url, file_name))
        .await
        .map_err(|e| format!("下载线程失败: {e}"))?
}


/// 检查更新包是否已下载过：下载目录里存在同名文件且大小合理，直接复用，避免重复下载。
/// 返回已存在的文件路径，或 None（需要重新下载）。
#[tauri::command]
pub fn check_downloaded(file_name: String) -> Option<String> {
    let safe: String = file_name.chars()
        .map(|c| if c.is_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    if safe.is_empty() { return None; }
    let dir = dirs::download_dir()
        .or_else(|| dirs::home_dir().map(|h| h.join("Downloads")))
        .or_else(|| std::env::var_os("USERPROFILE").map(|p| std::path::PathBuf::from(p).join("Downloads")))
        .or_else(|| dirs::home_dir())?;
    let path = dir.join(&safe);
    match std::fs::metadata(&path) {
        Ok(m) if m.is_file() && m.len() >= 1024 => Some(path.to_string_lossy().to_string()),
        _ => None,
    }
}

/// 退出应用（安装更新前调用，避免文件被占用）。
#[tauri::command]
pub fn exit_app() {
    std::process::exit(0);
}

/// 安装更新包：Windows 上启动 NSIS 安装包（带静默/升级参数），立即返回让应用退出。
#[tauri::command]
pub fn install_update(path: String) -> Result<(), String> {
    let p = std::path::Path::new(&path);
    if !p.exists() { return Err("安装包不存在".to_string()); }
    let ext = p.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase();
    if ext != "exe" && ext != "apk" {
        return Err("不支持的安装包类型".to_string());
    }
    let mut cmd = std::process::Command::new(p);
    #[cfg(windows)]
    {
        // /SILENT 静默安装，/RESTARTAPPLICATIONS 避免重启其它程序
        cmd.args(["/SILENT", "/RESTARTAPPLICATIONS"]);
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd.spawn().map(|_| ()).map_err(|e| format!("启动安装失败: {}", e))
}

// ===== 历史记录：每次识别结果一条，任务目录内保存 meta.json + 视频原件 =====

fn history_root() -> PathBuf {
    dirs::data_local_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("com.chronosync.native")
        .join("history")
}

/// 净化历史记录 id：只允许字母数字/下划线/连字符，防目录穿越。
/// save/load/delete 统一使用，避免 id 含 ../ 时删到历史目录之外。
fn safe_history_id(id: &str) -> Result<String, String> {
    let safe: String = id.chars()
        .map(|c| if c.is_alphanumeric() || c == '_' || c == '-' { c } else { '_' })
        .collect();
    if safe.is_empty() { return Err("无效的记录 id".to_string()); }
    Ok(safe)
}

fn dir_size(dir: &std::path::Path) -> u64 {
    let mut total = 0u64;
    if let Ok(rd) = std::fs::read_dir(dir) {
        for e in rd.flatten() {
            if let Ok(meta) = e.metadata() {
                if meta.is_file() { total += meta.len(); }
            }
        }
    }
    total
}

/// 保存一条历史记录：id 由前端生成，视频按顺序复制进任务目录。
// 同步存档实现放到工作线程，避免复制大视频时卡死 UI
fn save_history_impl(id: String, meta_json: String, src_paths: Vec<String>) -> Result<String, String> {
    let safe_id = safe_history_id(&id)?;
    let dir = history_root().join(&safe_id);
    std::fs::create_dir_all(&dir).map_err(|e| format!("创建目录失败: {}", e))?;
    for (i, src) in src_paths.iter().enumerate() {
        if src.is_empty() { continue; }
        let src_path = std::path::Path::new(src);
        if !src_path.exists() { continue; }
        let ext = src_path.extension().and_then(|e| e.to_str()).unwrap_or("mp4");
        let dest = dir.join(format!("v{}.{}", i, ext));
        std::fs::copy(src_path, &dest).map_err(|e| format!("复制视频失败: {}", e))?;
    }
    std::fs::write(dir.join("meta.json"), meta_json).map_err(|e| format!("写入记录失败: {}", e))?;
    Ok(safe_id)
}

/// 保存历史记录（异步包装）：大视频复制放到线程池。
#[tauri::command]
pub async fn save_history(id: String, meta_json: String, src_paths: Vec<String>) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || save_history_impl(id, meta_json, src_paths))
        .await
        .map_err(|e| format!("存档线程失败: {e}"))?
}


/// 列出历史记录摘要（按时间倒序）。
#[tauri::command]
pub fn list_history() -> Result<Vec<serde_json::Value>, String> {
    let root = history_root();
    let mut out: Vec<serde_json::Value> = Vec::new();
    if let Ok(rd) = std::fs::read_dir(&root) {
        for e in rd.flatten() {
            let dir = e.path();
            if !dir.is_dir() { continue; }
            let meta_path = dir.join("meta.json");
            let raw = match std::fs::read_to_string(&meta_path) { Ok(s) => s, Err(_) => continue };
            let v: serde_json::Value = match serde_json::from_str(&raw) { Ok(v) => v, Err(_) => continue };
            let id = dir.file_name().and_then(|s| s.to_str()).unwrap_or("").to_string();
            let created_at = v.get("createdAt").and_then(|x| x.as_i64()).unwrap_or(0);
            let video_count = v.get("videos").and_then(|x| x.as_array()).map(|a| a.len()).unwrap_or(0);
            out.push(serde_json::json!({
                "id": id,
                "name": v.get("name").and_then(|x| x.as_str()).unwrap_or("未命名记录"),
                "module": v.get("module").and_then(|x| x.as_str()).unwrap_or(""),
                "createdAt": created_at,
                "videoCount": video_count,
                "totalSize": dir_size(&dir),
                "dir": dir.to_string_lossy().to_string()
            }));
        }
    }
    out.sort_by(|a, b| {
        let ta = a.get("createdAt").and_then(|x| x.as_i64()).unwrap_or(0);
        let tb = b.get("createdAt").and_then(|x| x.as_i64()).unwrap_or(0);
        tb.cmp(&ta)
    });
    Ok(out)
}

/// 读取一条历史记录的完整 meta（含视频绝对路径）。
#[tauri::command]
pub fn load_history(id: String) -> Result<String, String> {
    let dir = history_root().join(safe_history_id(&id)?);
    let meta_path = dir.join("meta.json");
    let raw = std::fs::read_to_string(&meta_path).map_err(|e| format!("读取记录失败: {}", e))?;
    let mut v: serde_json::Value = serde_json::from_str(&raw).map_err(|e| format!("解析记录失败: {}", e))?;
    // 给每个视频附上绝对路径，供前端展示/恢复
    if let Some(videos) = v.get_mut("videos").and_then(|x| x.as_array_mut()) {
        for item in videos.iter_mut() {
            if let Some(file) = item.get("file").and_then(|x| x.as_str()).map(|s| s.to_string()) {
                let abs = dir.join(&file);
                item["absPath"] = serde_json::Value::String(abs.to_string_lossy().to_string());
            }
        }
    }
    Ok(v.to_string())
}

/// 删除一条历史记录（含目录内视频）。
#[tauri::command]
pub fn delete_history(id: String) -> Result<bool, String> {
    let dir = history_root().join(safe_history_id(&id)?);
    if !dir.exists() { return Ok(false); }
    std::fs::remove_dir_all(&dir).map_err(|e| format!("删除失败: {}", e))?;
    Ok(true)
}

/// 清空全部历史记录，返回释放的字节数。
#[tauri::command]
pub fn clear_history() -> Result<u64, String> {
    let root = history_root();
    let mut freed = 0u64;
    if let Ok(rd) = std::fs::read_dir(&root) {
        for e in rd.flatten() {
            let p = e.path();
            if p.is_dir() {
                let size: u64 = std::fs::read_dir(&p).map(|rd2| {
                    rd2.flatten().filter_map(|f| f.metadata().ok()).map(|m| m.len()).sum()
                }).unwrap_or(0);
                if std::fs::remove_dir_all(&p).is_ok() { freed += size; }
            }
        }
    }
    Ok(freed)
}

/// 前端存档完成后调用：真正关闭窗口（配合 CloseRequested 拦截）。
#[tauri::command]
pub fn close_window(window: tauri::Window) {
    let _ = window.destroy();
}
