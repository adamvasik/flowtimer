use crate::models::{AppStatePayload, TaskKind, TimerStatus};
use crate::timer_engine::TimerEngine;
use crate::AppState;
use tauri::{AppHandle, State};
use uuid::Uuid;

#[tauri::command]
pub fn get_app_state(state: State<AppState>) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;
    let completed = TimerEngine::sync_all_tasks(&mut data.active_tasks);
    if !completed.is_empty() {
        state.storage.save(&data).ok();
    }
    Ok(data.clone())
}

#[tauri::command]
pub fn save_app_state(state: State<AppState>, payload: AppStatePayload) -> Result<(), String> {
    let mut current = state.payload.lock().map_err(|e| e.to_string())?;
    *current = payload.clone();
    state.storage.save(&payload)?;
    Ok(())
}

#[tauri::command]
pub fn start_task(state: State<AppState>, task_id: String) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;
    let now_ms = chrono::Utc::now().timestamp_millis();

    if let Some(task) = data.active_tasks.iter_mut().find(|t| t.id == task_id) {
        *task = TimerEngine::start_task(task.clone(), now_ms);
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn pause_task(state: State<AppState>, task_id: String) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;
    let now_ms = chrono::Utc::now().timestamp_millis();

    if let Some(task) = data.active_tasks.iter_mut().find(|t| t.id == task_id) {
        *task = TimerEngine::pause_task(task.clone(), now_ms);
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn reset_task(state: State<AppState>, task_id: String) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;

    if let Some(task) = data.active_tasks.iter_mut().find(|t| t.id == task_id) {
        *task = TimerEngine::reset_task(task.clone());
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn toggle_untimed_task(state: State<AppState>, task_id: String) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;

    if let Some(task) = data.active_tasks.iter_mut().find(|t| t.id == task_id) {
        *task = TimerEngine::toggle_untimed(task.clone());
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn start_all_active(state: State<AppState>) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;
    let now_ms = chrono::Utc::now().timestamp_millis();

    let has_startable = data.active_tasks.iter().any(|t| {
        t.kind == TaskKind::Timer
            && matches!(t.status, TimerStatus::Idle | TimerStatus::Paused)
    });
    let has_running = data
        .active_tasks
        .iter()
        .any(|t| t.kind == TaskKind::Timer && t.status == TimerStatus::Running);

    for task in data.active_tasks.iter_mut() {
        if task.kind == TaskKind::Timer {
            if has_startable {
                if matches!(task.status, TimerStatus::Idle | TimerStatus::Paused) {
                    *task = TimerEngine::start_task(task.clone(), now_ms);
                }
            } else if !has_running && task.status == TimerStatus::Completed {
                *task = TimerEngine::start_task(task.clone(), now_ms);
            }
        }
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn pause_all_active(state: State<AppState>) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;
    let now_ms = chrono::Utc::now().timestamp_millis();

    for task in data.active_tasks.iter_mut() {
        if task.kind == TaskKind::Timer {
            *task = TimerEngine::pause_task(task.clone(), now_ms);
        }
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn reset_all_active(state: State<AppState>) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;

    for task in data.active_tasks.iter_mut() {
        *task = TimerEngine::reset_task(task.clone());
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn load_routine_to_dashboard(
    state: State<AppState>,
    routine_id: String,
    auto_start_all: bool,
) -> Result<AppStatePayload, String> {
    let mut data = state.payload.lock().map_err(|e| e.to_string())?;
    let routine = data.routines.iter().find(|r| r.id == routine_id).cloned();

    if let Some(r) = routine {
        let now_ms = chrono::Utc::now().timestamp_millis();
        let mut new_tasks = r.tasks.clone();
        for task in new_tasks.iter_mut() {
            *task = TimerEngine::reset_task(task.clone());
            task.id = Uuid::new_v4().to_string();
            task.routine_id = Some(r.id.clone());
            if auto_start_all && task.kind == TaskKind::Timer {
                *task = TimerEngine::start_task(task.clone(), now_ms);
            }
        }
        data.active_tasks = new_tasks;
    }
    state.storage.save(&data)?;
    Ok(data.clone())
}

#[tauri::command]
pub fn send_desktop_notification(
    app: AppHandle,
    title: String,
    body: String,
) -> Result<(), String> {
    use tauri_plugin_notification::NotificationExt;
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|e| e.to_string())?;
    Ok(())
}
