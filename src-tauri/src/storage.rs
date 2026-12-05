use crate::models::{AppStatePayload, FlowTask, Routine, ScheduledRoutine, ScheduleFrequency, TaskKind, TimerStatus, UserSettings};
use chrono::Utc;
use std::fs;
use std::path::{Path, PathBuf};
use uuid::Uuid;

pub struct LocalStorage {
    file_path: PathBuf,
}

impl LocalStorage {
    pub fn new(app_dir: &Path) -> Self {
        fs::create_dir_all(app_dir).ok();
        let file_path = app_dir.join("flowtimer_data.json");
        Self { file_path }
    }

    pub fn load_or_init(&self) -> AppStatePayload {
        if self.file_path.exists() {
            if let Ok(content) = fs::read_to_string(&self.file_path) {
                if let Ok(state) = serde_json::from_str::<AppStatePayload>(&content) {
                    return state;
                }
            }
        }

        let default_state = Self::create_default_seed_state();
        self.save(&default_state).ok();
        default_state
    }

    pub fn save(&self, state: &AppStatePayload) -> Result<(), String> {
        let json = serde_json::to_string_pretty(state).map_err(|e| e.to_string())?;
        let tmp_path = self.file_path.with_extension("json.tmp");
        fs::write(&tmp_path, json).map_err(|e| e.to_string())?;
        fs::rename(&tmp_path, &self.file_path).map_err(|e| e.to_string())?;
        Ok(())
    }

    pub fn create_default_seed_state() -> AppStatePayload {
        let now = Utc::now();

        // 1. Morning Bio-Optimization Routine
        let r1_id = Uuid::new_v4().to_string();
        let r1 = Routine {
            id: r1_id.clone(),
            name: "Morning Bio-Optimization".to_string(),
            description: Some("Parallel morning protocol: outdoor light walk with simultaneous red light therapy.".to_string()),
            category: "Wellness".to_string(),
            tasks: vec![
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r1_id.clone()),
                    name: "Morning Sunlight Walk".to_string(),
                    notes: Some("Brisk pace, hydration in hand".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 45 * 60, // 45 mins
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#06b6d4".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r1_id.clone()),
                    name: "Infrared Cap / Photobiomodulation".to_string(),
                    notes: Some("Wear during walking or sitting".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 20 * 60, // 20 mins
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#f43f5e".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r1_id.clone()),
                    name: "Acupressure & Head Massage".to_string(),
                    notes: Some("Scalp tension release".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 15 * 60, // 15 mins
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#8b5cf6".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r1_id.clone()),
                    name: "Electrolyte Water (500ml)".to_string(),
                    notes: Some("Sodium, Potassium, Magnesium blend".to_string()),
                    kind: TaskKind::Untimed,
                    duration_seconds: 0,
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#10b981".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r1_id.clone()),
                    name: "Take Morning Supplements".to_string(),
                    notes: Some("Omega-3, Vitamin D3/K2, CoQ10".to_string()),
                    kind: TaskKind::Untimed,
                    duration_seconds: 0,
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#10b981".to_string()),
                },
            ],
            created_at: now,
            updated_at: now,
        };

        // 2. Deep Work Sprint Routine
        let r2_id = Uuid::new_v4().to_string();
        let r2 = Routine {
            id: r2_id.clone(),
            name: "Deep Work Sprint (Parallel)".to_string(),
            description: Some("Focused coding block with background ambient audio and pomodoro stretch timer.".to_string()),
            category: "Productivity".to_string(),
            tasks: vec![
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r2_id.clone()),
                    name: "Core Architecture / Coding Sprint".to_string(),
                    notes: Some("Zero notifications, single task focus".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 50 * 60, // 50 mins
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#3b82f6".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r2_id.clone()),
                    name: "Brainstorming & Technical Scratchpad".to_string(),
                    notes: Some("Keep notes open concurrently".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 25 * 60, // 25 mins
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#ec4899".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r2_id.clone()),
                    name: "Close email & messaging clients".to_string(),
                    notes: None,
                    kind: TaskKind::Untimed,
                    duration_seconds: 0,
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#10b981".to_string()),
                },
            ],
            created_at: now,
            updated_at: now,
        };

        // 3. Evening Reset Routine
        let r3_id = Uuid::new_v4().to_string();
        let r3 = Routine {
            id: r3_id.clone(),
            name: "Evening Wind Down".to_string(),
            description: Some("Relaxation, stretching and book reading before sleep.".to_string()),
            category: "Wellness".to_string(),
            tasks: vec![
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r3_id.clone()),
                    name: "Gentle Floor Stretching".to_string(),
                    notes: Some("Lower back and hamstrings".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 15 * 60,
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#a855f7".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r3_id.clone()),
                    name: "Fiction Reading".to_string(),
                    notes: Some("Warm ambient light".to_string()),
                    kind: TaskKind::Timer,
                    duration_seconds: 30 * 60,
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#f59e0b".to_string()),
                },
                FlowTask {
                    id: Uuid::new_v4().to_string(),
                    routine_id: Some(r3_id.clone()),
                    name: "Brew Chamomile / Magnesium Tea".to_string(),
                    notes: None,
                    kind: TaskKind::Untimed,
                    duration_seconds: 0,
                    elapsed_seconds: 0,
                    status: TimerStatus::Idle,
                    is_checked: false,
                    start_timestamp_ms: None,
                    accumulated_elapsed_ms: 0,
                    color_tag: Some("#10b981".to_string()),
                },
            ],
            created_at: now,
            updated_at: now,
        };

        let schedule_morning = ScheduledRoutine {
            id: Uuid::new_v4().to_string(),
            routine_id: r1_id.clone(),
            routine_name: "Morning Bio-Optimization".to_string(),
            time_str: "07:30".to_string(),
            target_date: None,
            frequency: ScheduleFrequency::Daily,
            enabled: true,
            auto_start: false,
            notify_on_due: true,
        };

        let schedule_work = ScheduledRoutine {
            id: Uuid::new_v4().to_string(),
            routine_id: r2_id.clone(),
            routine_name: "Deep Work Sprint (Parallel)".to_string(),
            time_str: "09:30".to_string(),
            target_date: None,
            frequency: ScheduleFrequency::Weekdays,
            enabled: true,
            auto_start: false,
            notify_on_due: true,
        };

        let active_tasks = r1.tasks.clone();

        AppStatePayload {
            active_tasks,
            routines: vec![r1, r2, r3],
            schedules: vec![schedule_morning, schedule_work],
            settings: UserSettings::default(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn test_load_or_init_and_atomic_save_roundtrip() {
        let dir = tempdir().unwrap();
        let storage = LocalStorage::new(dir.path());

        let mut state = storage.load_or_init();
        assert!(!state.routines.is_empty());
        assert!(dir.path().join("flowtimer_data.json").exists());

        state.settings.sound_volume = 0.42;
        state.routines[0].name = "Updated Routine Name".to_string();
        storage.save(&state).unwrap();

        let reloaded = storage.load_or_init();
        assert!((reloaded.settings.sound_volume - 0.42).abs() < f32::EPSILON);
        assert_eq!(reloaded.routines[0].name, "Updated Routine Name");
        assert!(!dir.path().join("flowtimer_data.json.tmp").exists());
    }

    #[test]
    fn test_corrupt_json_recovers_with_default_state() {
        let dir = tempdir().unwrap();
        let storage = LocalStorage::new(dir.path());
        fs::write(dir.path().join("flowtimer_data.json"), "{ invalid json !!!").unwrap();

        let recovered = storage.load_or_init();
        assert!(!recovered.routines.is_empty());
        assert!(!recovered.active_tasks.is_empty());
    }
}
