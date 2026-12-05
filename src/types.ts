export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';
export type TaskKind = 'timer' | 'untimed';

export interface FlowTask {
  id: string;
  routine_id?: string | null;
  name: string;
  notes?: string | null;
  kind: TaskKind;
  duration_seconds: number;
  elapsed_seconds: number;
  status: TimerStatus;
  is_checked: boolean;
  start_timestamp_ms?: number | null;
  accumulated_elapsed_ms: number;
  color_tag?: string | null;
}

export interface Routine {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  tasks: FlowTask[];
  created_at: string;
  updated_at: string;
}

export type ScheduleFrequency =
  | 'once'
  | 'daily'
  | 'weekdays'
  | 'weekends'
  | { customdays: number[] };

export interface ScheduledRoutine {
  id: string;
  routine_id: string;
  routine_name: string;
  time_str: string; // "07:30"
  target_date?: string | null; // "2026-08-28"
  frequency: ScheduleFrequency;
  enabled: boolean;
  auto_start: boolean;
  notify_on_due: boolean;
}

export interface UserSettings {
  sound_enabled: boolean;
  sound_volume: number; // 0.0 - 1.0
  desktop_notifications: boolean;
  sound_preset: 'ZenChime' | 'DigitalPulse' | 'Marimba' | 'SoftGong';
  dark_mode: boolean;
  confirm_reset_active: boolean;
}

export interface AppStatePayload {
  active_tasks: FlowTask[];
  routines: Routine[];
  schedules: ScheduledRoutine[];
  settings: UserSettings;
}
