import { ScheduledRoutine } from './types';

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function formatLocalTimeHHMM(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatLocalDateYYYYMMDD(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getScheduleMinuteKey(date: Date): string {
  return `${formatLocalDateYYYYMMDD(date)} ${formatLocalTimeHHMM(date)}`;
}

export function isScheduleDue(schedule: ScheduledRoutine, now: Date): boolean {
  if (!schedule.enabled) return false;

  const currentTime = formatLocalTimeHHMM(now);
  if (schedule.time_str !== currentTime) return false;

  const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

  if (typeof schedule.frequency === 'string') {
    switch (schedule.frequency) {
      case 'daily':
        return true;
      case 'weekdays':
        return dayOfWeek >= 1 && dayOfWeek <= 5;
      case 'weekends':
        return dayOfWeek === 0 || dayOfWeek === 6;
      case 'once': {
        const target = schedule.target_date || formatLocalDateYYYYMMDD(now);
        return target === formatLocalDateYYYYMMDD(now);
      }
      default:
        return false;
    }
  }

  if (schedule.frequency && Array.isArray(schedule.frequency.customdays)) {
    return schedule.frequency.customdays.includes(dayOfWeek);
  }

  return false;
}

export function formatScheduleFrequency(schedule: ScheduledRoutine): string {
  if (typeof schedule.frequency === 'string') {
    switch (schedule.frequency) {
      case 'once':
        return schedule.target_date ? `Once (${schedule.target_date})` : 'Once';
      case 'daily':
        return 'Daily';
      case 'weekdays':
        return 'Weekdays';
      case 'weekends':
        return 'Weekends';
      default:
        return 'Custom';
    }
  }

  if (schedule.frequency && Array.isArray(schedule.frequency.customdays)) {
    const sorted = [...schedule.frequency.customdays].sort((a, b) => a - b);
    return sorted.map((d) => DAY_LABELS[d] ?? '').filter(Boolean).join(', ') || 'Custom';
  }

  return 'Custom';
}
