// Prevents an extra console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod export_video;

use tauri::Emitter as _;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            export_video::persist_file_begin,
            export_video::persist_file_append,
            export_video::persist_file_end,
            export_video::pick_save_location,
            export_video::reveal_in_explorer,
            export_video::export_video_native,
            export_video::cancel_export,
            export_video::extract_speed_frames_batch,
            export_video::cleanup_speed_frames,
            export_video::get_speed_frames_dir,
            export_video::list_storage,
            export_video::delete_storage,
            export_video::clear_storage,
            export_video::open_external,
            export_video::download_file,
            export_video::check_downloaded,
            export_video::install_update,
            export_video::exit_app,
            export_video::save_history,
            export_video::list_history,
            export_video::load_history,
            export_video::delete_history,
            export_video::clear_history,
            export_video::close_window
        ])
        .on_window_event(|window, event| {
            // 关闭窗口前先通知前端存档（历史记录），前端完成后再调用 close_window 真正关闭。
            // 8 秒超时兜底，避免前端异常导致窗口关不掉。
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.emit("cs://close-requested", ());
                let w = window.clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_secs(8));
                    let _ = w.destroy();
                });
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running ChronoSync native window");
}
