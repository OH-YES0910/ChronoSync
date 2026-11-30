// Prevents an extra console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod export_video;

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
            export_video::install_update,
            export_video::exit_app,
            export_video::save_history,
            export_video::list_history,
            export_video::load_history,
            export_video::delete_history,
            export_video::clear_history
        ])
        .run(tauri::generate_context!())
        .expect("error while running ChronoSync native window");
}
