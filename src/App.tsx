import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, X, Play } from 'lucide-react';
import { AddRoutineModal } from './components/AddRoutineModal';
import { AddScheduleModal } from './components/AddScheduleModal';
import { AddTimerModal } from './components/AddTimerModal';
import { ConfirmModal } from './components/ConfirmModal';
import { Dashboard } from './components/Dashboard';
import { Navbar } from './components/Navbar';
import { RoutinesView } from './components/RoutinesView';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { getScheduleMinuteKey, isScheduleDue } from './scheduler';
import { fetchState, persistState, triggerNotification } from './store';
import {
  formatDurationLabel,
  hasActiveProgress,
  pauseAllTasks,
  pauseSingleTask,
  resetAllTasks,
  resetSingleTask,
  startAllTasks,
  startSingleTask,
  tickActiveTasks,
} from './timerLogic';
import { AppStatePayload, FlowTask, Routine, ScheduledRoutine, UserSettings } from './types';

interface ToastItem {
  id: string;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export const App: React.FC = () => {
  const [state, setState] = useState<AppStatePayload | null>(null);
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'routines' | 'schedule' | 'settings'>('dashboard');
  const [persistTrigger, setPersistTrigger] = useState(0);

  // Modals
  const [isAddTimerOpen, setIsAddTimerOpen] = useState(false);
  const [isAddRoutineOpen, setIsAddRoutineOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduledRoutine | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  // In-app toast alerts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Refs for stable interval loops & deduplication
  const stateRef = useRef<AppStatePayload | null>(null);
  stateRef.current = state;
  const notifiedTasksRef = useRef<Set<string>>(new Set());
  const triggeredSchedulesRef = useRef<Map<string, string>>(new Map());
  const isLoaded = state !== null;

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 8000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const closeAddTimer = useCallback(() => setIsAddTimerOpen(false), []);
  const closeAddRoutine = useCallback(() => {
    setIsAddRoutineOpen(false);
    setEditingRoutine(null);
  }, []);
  const closeAddSchedule = useCallback(() => {
    setIsAddScheduleOpen(false);
    setEditingSchedule(null);
  }, []);
  const cancelConfirm = useCallback(() => setPendingConfirm(null), []);

  // 1. Initial Load
  useEffect(() => {
    let active = true;
    fetchState().then((loaded) => {
      if (!active) return;
      const seededCompleted = new Set<string>();
      for (const t of loaded.active_tasks) {
        if (t.kind === 'timer' && t.status === 'completed') {
          seededCompleted.add(t.id);
        }
      }
      notifiedTasksRef.current = seededCompleted;
      setState(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. High-Precision Monotonic Timer Heartbeat Loop (every 250ms, stable interval)
  useEffect(() => {
    if (!isLoaded) return;

    const interval = window.setInterval(() => {
      const now = Date.now();
      setState((prev) => {
        if (!prev) return prev;
        const result = tickActiveTasks(prev.active_tasks, now);
        return result.changed ? { ...prev, active_tasks: result.tasks } : prev;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [isLoaded]);

  // 3. Detect newly completed timers outside setState updater (StrictMode-safe)
  useEffect(() => {
    if (!state) return;

    let newlyCompleted = false;
    for (const task of state.active_tasks) {
      if (task.kind === 'timer' && task.status === 'completed' && !notifiedTasksRef.current.has(task.id)) {
        notifiedTasksRef.current.add(task.id);
        newlyCompleted = true;

        const body = `"${task.name}" completed its ${formatDurationLabel(task.duration_seconds)} countdown.`;
        void triggerNotification('Timer Finished! 🎉', body, state.settings);
        pushToast({
          title: 'Timer Finished',
          body,
        });
      }
    }

    if (newlyCompleted) {
      setPersistTrigger((c) => c + 1);
    }
  }, [state?.active_tasks, state?.settings, pushToast]);

  // 4. Persist state on structural/lifecycle changes (not every 1s tick)
  useEffect(() => {
    if (persistTrigger === 0 || !stateRef.current) return;
    void persistState(stateRef.current);
  }, [persistTrigger]);

  // Load routine helper
  const loadRoutineToDashboard = useCallback((routineId: string, autoStart: boolean) => {
    const current = stateRef.current;
    if (!current) return;
    const routine = current.routines.find((r) => r.id === routineId);
    if (!routine) return;

    const now = Date.now();
    notifiedTasksRef.current.clear();

    const loadedTasks: FlowTask[] = routine.tasks.map((t) => ({
      ...t,
      id: crypto.randomUUID(),
      routine_id: routine.id,
      status: autoStart && t.kind === 'timer' ? 'running' : 'idle',
      start_timestamp_ms: autoStart && t.kind === 'timer' ? now : null,
      elapsed_seconds: 0,
      accumulated_elapsed_ms: 0,
      is_checked: false,
    }));

    setState((prev) => (prev ? { ...prev, active_tasks: loadedTasks } : prev));
    setPersistTrigger((c) => c + 1);
    setCurrentTab('dashboard');
  }, []);

  // 5. Scheduled Routines Engine (checks every 1s)
  useEffect(() => {
    if (!isLoaded) return;

    const checkSchedules = () => {
      const current = stateRef.current;
      if (!current) return;

      const now = new Date();
      const minuteKey = getScheduleMinuteKey(now);
      const onceToDisable = new Set<string>();

      for (const schedule of current.schedules) {
        if (!isScheduleDue(schedule, now)) continue;
        if (triggeredSchedulesRef.current.get(schedule.id) === minuteKey) continue;

        const routineExists = current.routines.some((r) => r.id === schedule.routine_id);
        if (!routineExists) continue;

        triggeredSchedulesRef.current.set(schedule.id, minuteKey);

        const body = schedule.auto_start
          ? `"${schedule.routine_name}" is scheduled for ${schedule.time_str} and has started on your Dashboard.`
          : `"${schedule.routine_name}" is scheduled for ${schedule.time_str}.`;

        if (schedule.notify_on_due) {
          void triggerNotification('Scheduled Routine Due ⏰', body, current.settings);
        }

        pushToast({
          title: `Scheduled: ${schedule.routine_name}`,
          body,
          actionLabel: schedule.auto_start ? undefined : 'Load & Start',
          onAction: schedule.auto_start
            ? undefined
            : () => loadRoutineToDashboard(schedule.routine_id, true),
        });

        if (schedule.auto_start) {
          loadRoutineToDashboard(schedule.routine_id, true);
        }

        if (schedule.frequency === 'once') {
          onceToDisable.add(schedule.id);
        }
      }

      if (onceToDisable.size > 0) {
        setState((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            schedules: prev.schedules.map((s) =>
              onceToDisable.has(s.id) ? { ...s, enabled: false } : s
            ),
          };
        });
        setPersistTrigger((c) => c + 1);
      }
    };

    checkSchedules();
    const interval = window.setInterval(checkSchedules, 1000);
    return () => window.clearInterval(interval);
  }, [isLoaded, loadRoutineToDashboard, pushToast]);

  if (!state) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-slate-400">
        <div className="flex items-center gap-3 font-mono text-sm">
          <span className="w-3 h-3 rounded-full bg-accent-cyan animate-ping" />
          Loading FlowTimer Engine...
        </div>
      </div>
    );
  }

  // Action Handlers
  const handleStartTask = (taskId: string) => {
    const now = Date.now();
    notifiedTasksRef.current.delete(taskId);
    setState((prev) =>
      prev ? { ...prev, active_tasks: startSingleTask(prev.active_tasks, taskId, now) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handlePauseTask = (taskId: string) => {
    const now = Date.now();
    setState((prev) =>
      prev ? { ...prev, active_tasks: pauseSingleTask(prev.active_tasks, taskId, now) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const performResetTask = (taskId: string) => {
    notifiedTasksRef.current.delete(taskId);
    setState((prev) =>
      prev ? { ...prev, active_tasks: resetSingleTask(prev.active_tasks, taskId) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handleResetTask = (taskId: string) => {
    const target = state.active_tasks.find((t) => t.id === taskId);
    if (!target) return;

    if (state.settings.confirm_reset_active && hasActiveProgress(target)) {
      setPendingConfirm({
        title: 'Reset Timer?',
        message: `Reset "${target.name}" back to its starting state? Current progress will be cleared.`,
        confirmLabel: 'Reset Timer',
        onConfirm: () => {
          performResetTask(taskId);
          setPendingConfirm(null);
        },
      });
      return;
    }

    performResetTask(taskId);
  };

  const handleToggleUntimed = (taskId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        active_tasks: prev.active_tasks.map((t) => {
          if (t.id === taskId && t.kind === 'untimed') {
            const nextChecked = !t.is_checked;
            return {
              ...t,
              is_checked: nextChecked,
              status: nextChecked ? 'completed' : 'idle',
            };
          }
          return t;
        }),
      };
    });
    setPersistTrigger((c) => c + 1);
  };

  const handleRemoveTask = (taskId: string) => {
    notifiedTasksRef.current.delete(taskId);
    setState((prev) =>
      prev ? { ...prev, active_tasks: prev.active_tasks.filter((t) => t.id !== taskId) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handleStartAll = () => {
    const now = Date.now();
    const timed = state.active_tasks.filter((t) => t.kind === 'timer');
    const allCompleted = timed.length > 0 && timed.every((t) => t.status === 'completed');
    if (allCompleted) {
      for (const t of timed) {
        notifiedTasksRef.current.delete(t.id);
      }
    }
    setState((prev) =>
      prev ? { ...prev, active_tasks: startAllTasks(prev.active_tasks, now) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handlePauseAll = () => {
    const now = Date.now();
    setState((prev) =>
      prev ? { ...prev, active_tasks: pauseAllTasks(prev.active_tasks, now) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const performResetAll = () => {
    notifiedTasksRef.current.clear();
    setState((prev) =>
      prev ? { ...prev, active_tasks: resetAllTasks(prev.active_tasks) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handleResetAll = () => {
    if (state.settings.confirm_reset_active && state.active_tasks.some(hasActiveProgress)) {
      setPendingConfirm({
        title: 'Reset All Active Tasks?',
        message: 'This will reset every timer and checklist item on your Dashboard back to idle.',
        confirmLabel: 'Reset All',
        onConfirm: () => {
          performResetAll();
          setPendingConfirm(null);
        },
      });
      return;
    }

    performResetAll();
  };

  const handleAddTimer = (task: FlowTask) => {
    setState((prev) =>
      prev ? { ...prev, active_tasks: [...prev.active_tasks, task] } : prev
    );
    setPersistTrigger((c) => c + 1);
    setCurrentTab('dashboard');
  };

  const handleSaveRoutine = (routine: Routine) => {
    setState((prev) => {
      if (!prev) return prev;
      const exists = prev.routines.some((r) => r.id === routine.id);
      if (exists) {
        return {
          ...prev,
          routines: prev.routines.map((r) => (r.id === routine.id ? routine : r)),
          schedules: prev.schedules.map((s) =>
            s.routine_id === routine.id ? { ...s, routine_name: routine.name } : s
          ),
        };
      }
      return { ...prev, routines: [...prev.routines, routine] };
    });
    setPersistTrigger((c) => c + 1);
  };

  const handleDuplicateRoutine = (routine: Routine) => {
    const newId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    const dup: Routine = {
      ...routine,
      id: newId,
      name: `${routine.name} (Copy)`,
      tasks: routine.tasks.map((t) => ({
        ...t,
        id: crypto.randomUUID(),
        routine_id: newId,
        status: 'idle',
        elapsed_seconds: 0,
        accumulated_elapsed_ms: 0,
        start_timestamp_ms: null,
        is_checked: false,
      })),
      created_at: nowIso,
      updated_at: nowIso,
    };
    setState((prev) => (prev ? { ...prev, routines: [...prev.routines, dup] } : prev));
    setPersistTrigger((c) => c + 1);
  };

  const handleDeleteRoutine = (routineId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            routines: prev.routines.filter((r) => r.id !== routineId),
            schedules: prev.schedules.filter((s) => s.routine_id !== routineId),
          }
        : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handleSaveSchedule = (schedule: ScheduledRoutine) => {
    triggeredSchedulesRef.current.delete(schedule.id);
    setState((prev) => {
      if (!prev) return prev;
      const exists = prev.schedules.some((s) => s.id === schedule.id);
      if (exists) {
        return {
          ...prev,
          schedules: prev.schedules.map((s) => (s.id === schedule.id ? schedule : s)),
        };
      }
      return { ...prev, schedules: [...prev.schedules, schedule] };
    });
    setPersistTrigger((c) => c + 1);
  };

  const handleToggleSchedule = (scheduleId: string) => {
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        schedules: prev.schedules.map((s) =>
          s.id === scheduleId ? { ...s, enabled: !s.enabled } : s
        ),
      };
    });
    setPersistTrigger((c) => c + 1);
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    triggeredSchedulesRef.current.delete(scheduleId);
    setState((prev) =>
      prev ? { ...prev, schedules: prev.schedules.filter((s) => s.id !== scheduleId) } : prev
    );
    setPersistTrigger((c) => c + 1);
  };

  const handleUpdateSettings = (settings: UserSettings) => {
    setState((prev) => (prev ? { ...prev, settings } : prev));
    setPersistTrigger((c) => c + 1);
  };

  const timedCount = state.active_tasks.filter((t) => t.kind === 'timer').length;
  const runningCount = state.active_tasks.filter((t) => t.status === 'running').length;

  return (
    <div className="flex h-screen w-screen bg-background text-slate-100 overflow-hidden font-sans antialiased">
      {/* Sidebar Navigation */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        activeCount={state.active_tasks.length}
        timedCount={timedCount}
        runningCount={runningCount}
        onStartAll={handleStartAll}
        onPauseAll={handlePauseAll}
        onResetAll={handleResetAll}
        onOpenAddModal={() => setIsAddTimerOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        {currentTab === 'dashboard' && (
          <Dashboard
            activeTasks={state.active_tasks}
            onStart={handleStartTask}
            onPause={handlePauseTask}
            onReset={handleResetTask}
            onRemove={handleRemoveTask}
            onToggleUntimed={handleToggleUntimed}
            onOpenAddModal={() => setIsAddTimerOpen(true)}
            onGoToRoutines={() => setCurrentTab('routines')}
          />
        )}

        {currentTab === 'routines' && (
          <RoutinesView
            routines={state.routines}
            onLoadRoutine={loadRoutineToDashboard}
            onEditRoutine={(routine) => {
              setEditingRoutine(routine);
              setIsAddRoutineOpen(true);
            }}
            onDuplicateRoutine={handleDuplicateRoutine}
            onDeleteRoutine={handleDeleteRoutine}
            onOpenCreateModal={() => {
              setEditingRoutine(null);
              setIsAddRoutineOpen(true);
            }}
          />
        )}

        {currentTab === 'schedule' && (
          <ScheduleView
            schedules={state.schedules}
            onToggleSchedule={handleToggleSchedule}
            onEditSchedule={(schedule) => {
              setEditingSchedule(schedule);
              setIsAddScheduleOpen(true);
            }}
            onDeleteSchedule={handleDeleteSchedule}
            onRunRoutineNow={(routineId) => loadRoutineToDashboard(routineId, true)}
            onOpenAddScheduleModal={() => {
              setEditingSchedule(null);
              setIsAddScheduleOpen(true);
            }}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView settings={state.settings} onUpdateSettings={handleUpdateSettings} />
        )}
      </main>

      {/* In-app Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-3 p-4 rounded-2xl bg-card/95 backdrop-blur-md border border-accent-cyan/40 shadow-xl shadow-black/40"
            >
              <div className="p-2 rounded-xl bg-accent-cyan/15 text-accent-cyan shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-100">{toast.title}</h4>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.body}</p>
                {toast.actionLabel && toast.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.onAction?.();
                      dismissToast(toast.id);
                    }}
                    className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-cyan text-slate-950 text-[11px] font-bold hover:bg-accent-cyan/90 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    {toast.actionLabel}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <AddTimerModal
        isOpen={isAddTimerOpen}
        onClose={closeAddTimer}
        onAdd={handleAddTimer}
      />

      <AddRoutineModal
        isOpen={isAddRoutineOpen}
        editingRoutine={editingRoutine}
        onClose={closeAddRoutine}
        onSave={handleSaveRoutine}
      />

      <AddScheduleModal
        isOpen={isAddScheduleOpen}
        routines={state.routines}
        editingSchedule={editingSchedule}
        onClose={closeAddSchedule}
        onAdd={handleSaveSchedule}
        onGoToRoutines={() => setCurrentTab('routines')}
      />

      <ConfirmModal
        isOpen={pendingConfirm !== null}
        title={pendingConfirm?.title || ''}
        message={pendingConfirm?.message || ''}
        confirmLabel={pendingConfirm?.confirmLabel}
        onConfirm={() => pendingConfirm?.onConfirm()}
        onCancel={cancelConfirm}
      />
    </div>
  );
};

export default App;
