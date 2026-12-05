use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum TimerStatus {
    Idle,
    Running,
    Paused,
    Completed,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum TaskKind {
    Timer,
    Untimed,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FlowTask {
    pub id: String,
    pub routine_id: Option<String>,
    pub name: String,
    pub notes: Option<String>,
    pub kind: TaskKind,
    pub duration_seconds: u64,
    pub elapsed_seconds: u64,
    pub status: TimerStatus,
    pub is_checked: bool,
    pub start_timestamp_ms: Option<i64>,
    pub accumulated_elapsed_ms: u64,
    pub color_tag: Option<String>,
}

impl FlowTask {
    pub fn new_timer(name: &str, duration_seconds: u64, notes: Option<String>, color: Option<String>) -> Self {
        Self {
            id: Uuid::new_v4().to_string(),
            routine_id: None,
            name: name.to_string(),
            notes,
            kind: TaskKind::Timer,
            duration_seconds,
            elapsed_seconds: 0,
            status: TimerStatus::Idle,
            is_checked: false,
            start_timestamp_ms: None,
            accumulated_elapsed_ms: 0,
            color_tag: color,
        }
    }

    pub fn new_untimed(name: &str, notes: Option<String>) -> Self {
        Self {
            id: Uuid::new_v4().to_string(),
            routine_id: None,
            name: name.to_string(),
            notes,
            kind: TaskKind::Untimed,
            duration_seconds: 0,
            elapsed_seconds: 0,
            status: TimerStatus::Idle,
            is_checked: false,
            start_timestamp_ms: None,
            accumulated_elapsed_ms: 0,
            color_tag: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Routine {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub tasks: Vec<FlowTask>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum ScheduleFrequency {
    Once,
    Daily,
    Weekdays,
    Weekends,
    CustomDays(Vec<u8>),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScheduledRoutine {
    pub id: String,
    pub routine_id: String,
    pub routine_name: String,
    pub time_str: String,
    pub target_date: Option<String>,
    pub frequency: ScheduleFrequency,
    pub enabled: bool,
    pub auto_start: bool,
    pub notify_on_due: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserSettings {
    pub sound_enabled: bool,
    pub sound_volume: f32,
    pub desktop_notifications: bool,
    pub sound_preset: String,
    pub dark_mode: bool,
    pub confirm_reset_active: bool,
}

impl Default for UserSettings {
    fn default() -> Self {
        Self {
            sound_enabled: true,
            sound_volume: 0.7,
            desktop_notifications: true,
            sound_preset: "ZenChime".to_string(),
            dark_mode: true,
            confirm_reset_active: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppStatePayload {
    pub active_tasks: Vec<FlowTask>,
    pub routines: Vec<Routine>,
    pub schedules: Vec<ScheduledRoutine>,
    pub settings: UserSettings,
}
