import { FlowTask } from './types';

export function formatDurationLabel(totalSeconds: number): string {
  const safeSec = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safeSec / 3600);
  const mins = Math.floor((safeSec % 3600) / 60);
  const secs = safeSec % 60;

  if (hrs > 0) {
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }
  if (mins > 0) {
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  return `${secs}s`;
}

export function formatCountdown(totalSeconds: number): string {
  const safeSec = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safeSec / 3600);
  const mins = Math.floor((safeSec % 3600) / 60);
  const secs = safeSec % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function calculateElapsedMs(task: FlowTask, nowMs: number): number {
  if (task.kind === 'untimed') return 0;
  const durationMs = Math.max(0, task.duration_seconds * 1000);

  switch (task.status) {
    case 'idle':
      return 0;
    case 'paused':
    case 'completed':
      return Math.min(durationMs, Math.max(0, task.accumulated_elapsed_ms || 0));
    case 'running': {
      const startMs = task.start_timestamp_ms ?? nowMs;
      const deltaMs = Math.max(0, nowMs - startMs);
      const totalMs = Math.max(0, task.accumulated_elapsed_ms || 0) + deltaMs;
      return Math.min(durationMs, totalMs);
    }
  }
}

export function syncTasksOnLoad(tasks: FlowTask[], nowMs: number): FlowTask[] {
  return tasks.map((task) => {
    if (task.kind !== 'timer') return task;

    const durationMs = Math.max(0, task.duration_seconds * 1000);
    if (task.status === 'running') {
      const elapsedMs = calculateElapsedMs(task, nowMs);
      if (elapsedMs >= durationMs) {
        return {
          ...task,
          status: 'completed',
          elapsed_seconds: task.duration_seconds,
          accumulated_elapsed_ms: durationMs,
          start_timestamp_ms: null,
          is_checked: true,
        };
      }
      return {
        ...task,
        elapsed_seconds: Math.floor(elapsedMs / 1000),
        accumulated_elapsed_ms: elapsedMs,
        start_timestamp_ms: nowMs,
      };
    }

    if (task.status === 'paused' || task.status === 'completed') {
      const elapsedMs = calculateElapsedMs(task, nowMs);
      return {
        ...task,
        accumulated_elapsed_ms: elapsedMs,
        elapsed_seconds: Math.floor(elapsedMs / 1000),
      };
    }

    return task;
  });
}

export function tickActiveTasks(
  tasks: FlowTask[],
  nowMs: number
): { tasks: FlowTask[]; changed: boolean; completedNow: FlowTask[] } {
  let changed = false;
  const completedNow: FlowTask[] = [];

  const nextTasks = tasks.map((task) => {
    if (task.kind !== 'timer' || task.status !== 'running') {
      return task;
    }

    const durationMs = Math.max(0, task.duration_seconds * 1000);
    const currentElapsedMs = calculateElapsedMs(task, nowMs);
    const elapsedSec = Math.floor(currentElapsedMs / 1000);

    if (currentElapsedMs >= durationMs) {
      changed = true;
      const completedTask: FlowTask = {
        ...task,
        status: 'completed',
        elapsed_seconds: task.duration_seconds,
        accumulated_elapsed_ms: durationMs,
        start_timestamp_ms: null,
        is_checked: true,
      };
      completedNow.push(completedTask);
      return completedTask;
    }

    if (elapsedSec !== task.elapsed_seconds) {
      changed = true;
      return {
        ...task,
        elapsed_seconds: elapsedSec,
      };
    }

    return task;
  });

  return {
    tasks: changed ? nextTasks : tasks,
    changed,
    completedNow,
  };
}

export function startSingleTask(tasks: FlowTask[], taskId: string, nowMs: number): FlowTask[] {
  return tasks.map((t) => {
    if (t.id !== taskId || t.kind !== 'timer' || t.status === 'running') {
      return t;
    }

    const isRestart = t.status === 'completed';
    return {
      ...t,
      status: 'running',
      start_timestamp_ms: nowMs,
      accumulated_elapsed_ms: isRestart ? 0 : t.accumulated_elapsed_ms,
      elapsed_seconds: isRestart ? 0 : t.elapsed_seconds,
      is_checked: false,
    };
  });
}

export function pauseSingleTask(tasks: FlowTask[], taskId: string, nowMs: number): FlowTask[] {
  return tasks.map((t) => {
    if (t.id !== taskId || t.kind !== 'timer' || t.status !== 'running') {
      return t;
    }

    const durationMs = Math.max(0, t.duration_seconds * 1000);
    const totalMs = calculateElapsedMs(t, nowMs);

    if (totalMs >= durationMs) {
      return {
        ...t,
        status: 'completed',
        accumulated_elapsed_ms: durationMs,
        elapsed_seconds: t.duration_seconds,
        start_timestamp_ms: null,
        is_checked: true,
      };
    }

    return {
      ...t,
      status: 'paused',
      accumulated_elapsed_ms: totalMs,
      elapsed_seconds: Math.floor(totalMs / 1000),
      start_timestamp_ms: null,
    };
  });
}

export function resetSingleTask(tasks: FlowTask[], taskId: string): FlowTask[] {
  return tasks.map((t) => {
    if (t.id !== taskId) {
      return t;
    }
    return {
      ...t,
      status: 'idle',
      elapsed_seconds: 0,
      accumulated_elapsed_ms: 0,
      start_timestamp_ms: null,
      is_checked: false,
    };
  });
}

export function startAllTasks(tasks: FlowTask[], nowMs: number): FlowTask[] {
  const timedTasks = tasks.filter((t) => t.kind === 'timer');
  const hasStartable = timedTasks.some((t) => t.status === 'idle' || t.status === 'paused');
  const hasRunning = timedTasks.some((t) => t.status === 'running');

  return tasks.map((t) => {
    if (t.kind !== 'timer') return t;

    if (hasStartable) {
      if (t.status === 'idle' || t.status === 'paused') {
        return {
          ...t,
          status: 'running',
          start_timestamp_ms: nowMs,
          is_checked: false,
        };
      }
      return t;
    }

    if (!hasRunning && t.status === 'completed') {
      return {
        ...t,
        status: 'running',
        start_timestamp_ms: nowMs,
        accumulated_elapsed_ms: 0,
        elapsed_seconds: 0,
        is_checked: false,
      };
    }

    return t;
  });
}

export function pauseAllTasks(tasks: FlowTask[], nowMs: number): FlowTask[] {
  return tasks.map((t) => {
    if (t.kind !== 'timer' || t.status !== 'running') {
      return t;
    }

    const durationMs = Math.max(0, t.duration_seconds * 1000);
    const totalMs = calculateElapsedMs(t, nowMs);

    if (totalMs >= durationMs) {
      return {
        ...t,
        status: 'completed',
        accumulated_elapsed_ms: durationMs,
        elapsed_seconds: t.duration_seconds,
        start_timestamp_ms: null,
        is_checked: true,
      };
    }

    return {
      ...t,
      status: 'paused',
      accumulated_elapsed_ms: totalMs,
      elapsed_seconds: Math.floor(totalMs / 1000),
      start_timestamp_ms: null,
    };
  });
}

export function resetAllTasks(tasks: FlowTask[]): FlowTask[] {
  return tasks.map((t) => ({
    ...t,
    status: 'idle',
    elapsed_seconds: 0,
    accumulated_elapsed_ms: 0,
    start_timestamp_ms: null,
    is_checked: false,
  }));
}

export function hasActiveProgress(task: FlowTask): boolean {
  if (task.kind === 'untimed') {
    return task.is_checked;
  }
  return task.status === 'running' || task.status === 'paused' || task.elapsed_seconds > 0;
}
