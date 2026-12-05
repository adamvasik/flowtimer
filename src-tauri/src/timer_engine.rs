use crate::models::{FlowTask, TaskKind, TimerStatus};
use chrono::Utc;

/// Precision Monotonic Timer Calculations
/// Prevents drift across concurrent timers, UI lag, and backgrounding.
pub struct TimerEngine;

impl TimerEngine {
    pub fn calculate_current_elapsed_ms(task: &FlowTask, now_ms: i64) -> u64 {
        if task.kind == TaskKind::Untimed {
            return 0;
        }

        let cap_ms = task.duration_seconds.saturating_mul(1000);
        match task.status {
            TimerStatus::Idle => 0,
            TimerStatus::Paused | TimerStatus::Completed => task.accumulated_elapsed_ms.min(cap_ms),
            TimerStatus::Running => {
                if let Some(start_ms) = task.start_timestamp_ms {
                    let delta = (now_ms - start_ms).max(0) as u64;
                    let total = task.accumulated_elapsed_ms.saturating_add(delta);
                    total.min(cap_ms)
                } else {
                    task.accumulated_elapsed_ms.min(cap_ms)
                }
            }
        }
    }

    pub fn start_task(mut task: FlowTask, now_ms: i64) -> FlowTask {
        if task.kind == TaskKind::Untimed || task.status == TimerStatus::Running {
            return task;
        }

        if task.status == TimerStatus::Completed {
            task.accumulated_elapsed_ms = 0;
            task.elapsed_seconds = 0;
            task.is_checked = false;
        }

        task.status = TimerStatus::Running;
        task.start_timestamp_ms = Some(now_ms);
        task
    }

    pub fn pause_task(mut task: FlowTask, now_ms: i64) -> FlowTask {
        if task.kind == TaskKind::Untimed || task.status != TimerStatus::Running {
            return task;
        }

        let current_elapsed = Self::calculate_current_elapsed_ms(&task, now_ms);
        let duration_ms = task.duration_seconds.saturating_mul(1000);
        if current_elapsed >= duration_ms {
            task.accumulated_elapsed_ms = duration_ms;
            task.elapsed_seconds = task.duration_seconds;
            task.start_timestamp_ms = None;
            task.status = TimerStatus::Completed;
            task.is_checked = true;
            return task;
        }

        task.accumulated_elapsed_ms = current_elapsed;
        task.elapsed_seconds = current_elapsed / 1000;
        task.start_timestamp_ms = None;
        task.status = TimerStatus::Paused;
        task
    }

    pub fn reset_task(mut task: FlowTask) -> FlowTask {
        task.status = TimerStatus::Idle;
        task.accumulated_elapsed_ms = 0;
        task.elapsed_seconds = 0;
        task.start_timestamp_ms = None;
        task.is_checked = false;
        task
    }

    pub fn toggle_untimed(mut task: FlowTask) -> FlowTask {
        if task.kind == TaskKind::Untimed {
            task.is_checked = !task.is_checked;
            task.status = if task.is_checked {
                TimerStatus::Completed
            } else {
                TimerStatus::Idle
            };
        }
        task
    }

    pub fn sync_all_tasks(tasks: &mut [FlowTask]) -> Vec<String> {
        Self::sync_all_tasks_at(tasks, Utc::now().timestamp_millis())
    }

    pub fn sync_all_tasks_at(tasks: &mut [FlowTask], now_ms: i64) -> Vec<String> {
        let mut completed_ids = Vec::new();

        for task in tasks.iter_mut() {
            if task.kind == TaskKind::Timer && task.status == TimerStatus::Running {
                let elapsed_ms = Self::calculate_current_elapsed_ms(task, now_ms);
                let duration_ms = task.duration_seconds.saturating_mul(1000);

                if elapsed_ms >= duration_ms {
                    task.accumulated_elapsed_ms = duration_ms;
                    task.elapsed_seconds = task.duration_seconds;
                    task.status = TimerStatus::Completed;
                    task.start_timestamp_ms = None;
                    task.is_checked = true;
                    completed_ids.push(task.id.clone());
                } else {
                    task.accumulated_elapsed_ms = elapsed_ms;
                    task.elapsed_seconds = elapsed_ms / 1000;
                    task.start_timestamp_ms = Some(now_ms);
                }
            }
        }
        completed_ids
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_concurrent_monotonic_accuracy() {
        let mut t1 = FlowTask::new_timer("Walking", 10, None, None);
        let mut t2 = FlowTask::new_timer("Infrared Cap", 20, None, None);

        let t0 = 1_000_000;
        t1 = TimerEngine::start_task(t1, t0);
        
        let t_plus_2 = t0 + 2000;
        t2 = TimerEngine::start_task(t2, t_plus_2);

        let t_plus_5 = t0 + 5000;
        assert_eq!(TimerEngine::calculate_current_elapsed_ms(&t1, t_plus_5), 5000);
        assert_eq!(TimerEngine::calculate_current_elapsed_ms(&t2, t_plus_5), 3000);

        let t_plus_6 = t0 + 6000;
        t1 = TimerEngine::pause_task(t1, t_plus_6);
        assert_eq!(t1.status, TimerStatus::Paused);
        assert_eq!(t1.elapsed_seconds, 6);

        let t_plus_10 = t0 + 10000;
        assert_eq!(TimerEngine::calculate_current_elapsed_ms(&t1, t_plus_10), 6000);
        assert_eq!(TimerEngine::calculate_current_elapsed_ms(&t2, t_plus_10), 8000);
    }

    #[test]
    fn test_untimed_task_toggle() {
        let mut task = FlowTask::new_untimed("Take supplements", None);
        assert_eq!(task.is_checked, false);
        assert_eq!(task.status, TimerStatus::Idle);

        task = TimerEngine::toggle_untimed(task);
        assert_eq!(task.is_checked, true);
        assert_eq!(task.status, TimerStatus::Completed);

        task = TimerEngine::toggle_untimed(task);
        assert_eq!(task.is_checked, false);
        assert_eq!(task.status, TimerStatus::Idle);
    }

    #[test]
    fn test_repeated_sync_does_not_double_count() {
        let mut t1 = FlowTask::new_timer("Walking", 10, None, None);
        let t0 = 1_000_000;
        t1 = TimerEngine::start_task(t1, t0);

        let mut tasks = vec![t1];
        let c1 = TimerEngine::sync_all_tasks_at(&mut tasks, t0 + 3000);
        assert!(c1.is_empty());
        assert_eq!(tasks[0].elapsed_seconds, 3);
        assert_eq!(tasks[0].accumulated_elapsed_ms, 3000);
        assert_eq!(tasks[0].start_timestamp_ms, Some(t0 + 3000));

        let c2 = TimerEngine::sync_all_tasks_at(&mut tasks, t0 + 7000);
        assert!(c2.is_empty());
        assert_eq!(tasks[0].elapsed_seconds, 7);
        assert_eq!(tasks[0].accumulated_elapsed_ms, 7000);
        assert_eq!(tasks[0].start_timestamp_ms, Some(t0 + 7000));

        let c3 = TimerEngine::sync_all_tasks_at(&mut tasks, t0 + 10_000);
        assert_eq!(c3, vec![tasks[0].id.clone()]);
        assert_eq!(tasks[0].status, TimerStatus::Completed);
        assert_eq!(tasks[0].elapsed_seconds, 10);
        assert_eq!(tasks[0].accumulated_elapsed_ms, 10_000);
        assert_eq!(tasks[0].start_timestamp_ms, None);
        assert!(tasks[0].is_checked);
    }

    #[test]
    fn test_start_running_preserves_progress_and_completed_restarts() {
        let mut t1 = FlowTask::new_timer("Cap", 10, None, None);
        let t0 = 2_000_000;
        t1 = TimerEngine::start_task(t1, t0);
        t1 = TimerEngine::start_task(t1, t0 + 4000);
        assert_eq!(t1.start_timestamp_ms, Some(t0));
        assert_eq!(TimerEngine::calculate_current_elapsed_ms(&t1, t0 + 5000), 5000);

        let mut tasks = vec![t1];
        TimerEngine::sync_all_tasks_at(&mut tasks, t0 + 10_000);
        assert_eq!(tasks[0].status, TimerStatus::Completed);

        let restarted = TimerEngine::start_task(tasks[0].clone(), t0 + 12_000);
        assert_eq!(restarted.status, TimerStatus::Running);
        assert_eq!(restarted.accumulated_elapsed_ms, 0);
        assert_eq!(restarted.elapsed_seconds, 0);
        assert!(!restarted.is_checked);
        assert_eq!(restarted.start_timestamp_ms, Some(t0 + 12_000));
    }

    #[test]
    fn test_pause_after_duration_marks_completed() {
        let mut t1 = FlowTask::new_timer("Stretch", 5, None, None);
        let t0 = 3_000_000;
        t1 = TimerEngine::start_task(t1, t0);
        let paused = TimerEngine::pause_task(t1, t0 + 9000);
        assert_eq!(paused.status, TimerStatus::Completed);
        assert_eq!(paused.elapsed_seconds, 5);
        assert_eq!(paused.accumulated_elapsed_ms, 5000);
        assert_eq!(paused.start_timestamp_ms, None);
        assert!(paused.is_checked);
    }
}
