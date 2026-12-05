import { invoke } from '@tauri-apps/api/core';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import { audioEngine } from './audio';
import { syncTasksOnLoad } from './timerLogic';
import { AppStatePayload, UserSettings } from './types';

export const fallbackDefaultState: AppStatePayload = {
  active_tasks: [
    {
      id: 'task-1',
      name: 'Outdoor Sunlight Walk',
      notes: 'Brisk pace & morning photons',
      kind: 'timer',
      duration_seconds: 45 * 60,
      elapsed_seconds: 0,
      status: 'idle',
      is_checked: false,
      accumulated_elapsed_ms: 0,
      color_tag: '#06b6d4',
    },
    {
      id: 'task-2',
      name: 'Infrared Cap (Photobiomodulation)',
      notes: 'Wear concurrently while walking or sitting',
      kind: 'timer',
      duration_seconds: 20 * 60,
      elapsed_seconds: 0,
      status: 'idle',
      is_checked: false,
      accumulated_elapsed_ms: 0,
      color_tag: '#f43f5e',
    },
    {
      id: 'task-3',
      name: 'Scalp & Neck Acupressure',
      notes: 'Parallel relaxation protocol',
      kind: 'timer',
      duration_seconds: 15 * 60,
      elapsed_seconds: 0,
      status: 'idle',
      is_checked: false,
      accumulated_elapsed_ms: 0,
      color_tag: '#8b5cf6',
    },
    {
      id: 'task-4',
      name: 'Electrolyte Mineral Water',
      notes: '500ml water + salt & magnesium',
      kind: 'untimed',
      duration_seconds: 0,
      elapsed_seconds: 0,
      status: 'idle',
      is_checked: false,
      accumulated_elapsed_ms: 0,
      color_tag: '#10b981',
    },
    {
      id: 'task-5',
      name: 'Take Morning Supplements',
      notes: 'Omega-3, D3/K2',
      kind: 'untimed',
      duration_seconds: 0,
      elapsed_seconds: 0,
      status: 'idle',
      is_checked: false,
      accumulated_elapsed_ms: 0,
      color_tag: '#10b981',
    },
  ],
  routines: [
    {
      id: 'routine-morning',
      name: 'Morning Bio-Optimization',
      description: 'Parallel morning protocol: outdoor light walk with simultaneous red light therapy.',
      category: 'Wellness',
      tasks: [
        {
          id: 'rt-1',
          name: 'Outdoor Sunlight Walk',
          notes: 'Brisk pace & morning photons',
          kind: 'timer',
          duration_seconds: 45 * 60,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#06b6d4',
        },
        {
          id: 'rt-2',
          name: 'Infrared Cap (Photobiomodulation)',
          notes: 'Wear concurrently while walking or sitting',
          kind: 'timer',
          duration_seconds: 20 * 60,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#f43f5e',
        },
        {
          id: 'rt-3',
          name: 'Scalp & Neck Acupressure',
          notes: 'Parallel relaxation protocol',
          kind: 'timer',
          duration_seconds: 15 * 60,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#8b5cf6',
        },
        {
          id: 'rt-4',
          name: 'Electrolyte Mineral Water',
          notes: '500ml water + salt & magnesium',
          kind: 'untimed',
          duration_seconds: 0,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#10b981',
        },
        {
          id: 'rt-5',
          name: 'Take Morning Supplements',
          notes: 'Omega-3, D3/K2',
          kind: 'untimed',
          duration_seconds: 0,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#10b981',
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'routine-work',
      name: 'Deep Work Sprint (Parallel)',
      description: 'Focused coding block with background ambient audio and pomodoro stretch timer.',
      category: 'Productivity',
      tasks: [
        {
          id: 'rw-1',
          name: 'Core Architecture / Coding Sprint',
          notes: 'Zero notifications, single task focus',
          kind: 'timer',
          duration_seconds: 50 * 60,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#3b82f6',
        },
        {
          id: 'rw-2',
          name: 'Brainstorming & Technical Scratchpad',
          notes: 'Keep notes open concurrently',
          kind: 'timer',
          duration_seconds: 25 * 60,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#ec4899',
        },
        {
          id: 'rw-3',
          name: 'Close email & messaging clients',
          notes: null,
          kind: 'untimed',
          duration_seconds: 0,
          elapsed_seconds: 0,
          status: 'idle',
          is_checked: false,
          accumulated_elapsed_ms: 0,
          color_tag: '#10b981',
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  schedules: [
    {
      id: 'sched-1',
      routine_id: 'routine-morning',
      routine_name: 'Morning Bio-Optimization',
      time_str: '07:30',
      frequency: 'daily',
      enabled: true,
      auto_start: false,
      notify_on_due: true,
    },
  ],
  settings: {
    sound_enabled: true,
    sound_volume: 0.75,
    desktop_notifications: true,
    sound_preset: 'ZenChime',
    dark_mode: true,
    confirm_reset_active: true,
  },
};

export const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

function normalizeState(raw: Partial<AppStatePayload> | null | undefined, syncTimers: boolean): AppStatePayload {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const activeTasks = Array.isArray(safe.active_tasks) ? safe.active_tasks : fallbackDefaultState.active_tasks;
  const routines = Array.isArray(safe.routines) ? safe.routines : fallbackDefaultState.routines;
  const schedules = Array.isArray(safe.schedules) ? safe.schedules : fallbackDefaultState.schedules;
  const settings: UserSettings = {
    ...fallbackDefaultState.settings,
    ...(safe.settings && typeof safe.settings === 'object' ? safe.settings : {}),
  };

  return {
    active_tasks: syncTimers ? syncTasksOnLoad(activeTasks, Date.now()) : activeTasks,
    routines,
    schedules,
    settings,
  };
}

export async function fetchState(): Promise<AppStatePayload> {
  if (isTauri()) {
    try {
      const loaded = await invoke<AppStatePayload>('get_app_state');
      return normalizeState(loaded, false);
    } catch (e) {
      console.warn('Tauri get_app_state error, using local fallback:', e);
    }
  }

  try {
    const raw = localStorage.getItem('flowtimer_state');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppStatePayload>;
      return normalizeState(parsed, true);
    }
  } catch (e) {
    console.warn('Failed to parse localStorage state, falling back to default:', e);
  }

  return normalizeState(fallbackDefaultState, true);
}

let isSaving = false;
let pendingPayload: AppStatePayload | null = null;

async function writePayload(payload: AppStatePayload): Promise<void> {
  if (isTauri()) {
    try {
      await invoke('save_app_state', { payload });
      return;
    } catch (e) {
      console.warn('Tauri save_app_state failed, falling back to localStorage:', e);
    }
  }

  try {
    localStorage.setItem('flowtimer_state', JSON.stringify(payload));
  } catch (e) {
    console.warn('localStorage save failed:', e);
  }
}

export async function persistState(payload: AppStatePayload): Promise<void> {
  if (isSaving) {
    pendingPayload = payload;
    return;
  }

  isSaving = true;
  try {
    await writePayload(payload);
    while (pendingPayload) {
      const next = pendingPayload;
      pendingPayload = null;
      await writePayload(next);
    }
  } finally {
    isSaving = false;
  }
}

export async function triggerNotification(title: string, body: string, settings: UserSettings) {
  if (settings.sound_enabled) {
    void audioEngine.playPreset(settings.sound_preset, settings.sound_volume);
  }

  if (settings.desktop_notifications) {
    if (isTauri()) {
      try {
        let granted = await isPermissionGranted();
        if (!granted) {
          const perm = await requestPermission();
          granted = perm === 'granted';
        }
        if (granted) {
          sendNotification({ title, body });
          return;
        }
      } catch (err) {
        console.warn('Native notification plugin failed, trying backend fallback:', err);
      }

      try {
        await invoke('send_desktop_notification', { title, body });
      } catch (fallbackErr) {
        console.warn('Backend notification fallback failed:', fallbackErr);
      }
    } else if ('Notification' in window) {
      try {
        if (Notification.permission === 'granted') {
          new Notification(title, { body });
        } else if (Notification.permission !== 'denied') {
          const perm = await Notification.requestPermission();
          if (perm === 'granted') {
            new Notification(title, { body });
          }
        }
      } catch (err) {
        console.warn('Web Notification failed:', err);
      }
    }
  }
}
