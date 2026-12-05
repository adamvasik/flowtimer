pub mod commands;
pub mod models;
pub mod storage;
pub mod timer_engine;

use models::AppStatePayload;
use std::sync::Mutex;
use storage::LocalStorage;
use tauri::Manager;

pub struct AppState {
    pub storage: LocalStorage,
    pub payload: Mutex<AppStatePayload>,
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let app_data_dir = app
                .path()
                .app_data_dir()
                .unwrap_or_else(|_| std::env::current_dir().unwrap().join("flowtimer_data"));

            let storage = LocalStorage::new(&app_data_dir);
            let initial_state = storage.load_or_init();

            app.manage(AppState {
                storage,
                payload: Mutex::new(initial_state),
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_app_state,
            commands::save_app_state,
            commands::start_task,
            commands::pause_task,
            commands::reset_task,
            commands::toggle_untimed_task,
            commands::start_all_active,
            commands::pause_all_active,
            commands::reset_all_active,
            commands::load_routine_to_dashboard,
            commands::send_desktop_notification,
        ])
        .run(tauri::generate_context!())
        .expect("error while running FlowTimer application");
}
