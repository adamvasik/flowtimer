import React, { useEffect, useState } from 'react';
import { X, Layers } from 'lucide-react';
import { DAY_LABELS, formatLocalDateYYYYMMDD } from '../scheduler';
import { Routine, ScheduledRoutine, ScheduleFrequency } from '../types';

interface Props {
  isOpen: boolean;
  routines: Routine[];
  editingSchedule?: ScheduledRoutine | null;
  onClose: () => void;
  onAdd: (schedule: ScheduledRoutine) => void;
  onGoToRoutines?: () => void;
}

type FrequencyMode = 'once' | 'daily' | 'weekdays' | 'weekends' | 'custom';

export const AddScheduleModal: React.FC<Props> = ({
  isOpen,
  routines,
  editingSchedule,
  onClose,
  onAdd,
  onGoToRoutines,
}) => {
  const [routineId, setRoutineId] = useState(routines[0]?.id || '');
  const [timeStr, setTimeStr] = useState('08:00');
  const [frequencyMode, setFrequencyMode] = useState<FrequencyMode>('daily');
  const [targetDate, setTargetDate] = useState(formatLocalDateYYYYMMDD(new Date()));
  const [customDays, setCustomDays] = useState<number[]>([1, 3, 5]);
  const [autoStart, setAutoStart] = useState(false);
  const [notifyOnDue, setNotifyOnDue] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingSchedule) {
      const hasRoutine = routines.some((r) => r.id === editingSchedule.routine_id);
      setRoutineId(hasRoutine ? editingSchedule.routine_id : routines[0]?.id || '');
      setTimeStr(editingSchedule.time_str);
      setTargetDate(editingSchedule.target_date || formatLocalDateYYYYMMDD(new Date()));
      setAutoStart(editingSchedule.auto_start);
      setNotifyOnDue(editingSchedule.notify_on_due);

      if (typeof editingSchedule.frequency === 'string') {
        setFrequencyMode(editingSchedule.frequency);
        setCustomDays([1, 3, 5]);
      } else {
        setFrequencyMode('custom');
        setCustomDays(
          editingSchedule.frequency.customdays.length > 0
            ? editingSchedule.frequency.customdays
            : [1, 3, 5]
        );
      }
    } else {
      setRoutineId(routines[0]?.id || '');
      setTimeStr('08:00');
      setFrequencyMode('daily');
      setTargetDate(formatLocalDateYYYYMMDD(new Date()));
      setCustomDays([1, 3, 5]);
      setAutoStart(false);
      setNotifyOnDue(true);
    }
    setErrorMsg(null);
  }, [isOpen, routines, editingSchedule]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleDay = (dayIndex: number) => {
    setErrorMsg(null);
    setCustomDays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex].sort((a, b) => a - b)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedRoutine = routines.find((r) => r.id === routineId);
    if (!selectedRoutine) {
      setErrorMsg('Please select a valid routine.');
      return;
    }

    if (frequencyMode === 'custom' && customDays.length === 0) {
      setErrorMsg('Please select at least one day for custom recurrence.');
      return;
    }

    if (frequencyMode === 'once' && !targetDate) {
      setErrorMsg('Please select a target date for a one-time schedule.');
      return;
    }

    const frequency: ScheduleFrequency =
      frequencyMode === 'custom' ? { customdays: customDays } : frequencyMode;

    const schedule: ScheduledRoutine = {
      id: editingSchedule ? editingSchedule.id : crypto.randomUUID(),
      routine_id: selectedRoutine.id,
      routine_name: selectedRoutine.name,
      time_str: timeStr,
      target_date: frequencyMode === 'once' ? targetDate : null,
      frequency,
      enabled: editingSchedule ? editingSchedule.enabled : true,
      auto_start: autoStart,
      notify_on_due: notifyOnDue,
    };

    onAdd(schedule);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-lg">
            {editingSchedule ? 'Edit Scheduled Routine' : 'Schedule Routine'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {routines.length === 0 ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-background border border-dashed border-border text-center space-y-2">
              <Layers className="w-6 h-6 text-accent-violet mx-auto" />
              <p className="text-sm font-medium text-slate-200">No Routines Available</p>
              <p className="text-xs text-slate-400">
                Create a routine in your Routines Library first before scheduling it.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
              {onGoToRoutines && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToRoutines();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-accent-violet text-white hover:bg-accent-violet/90 cursor-pointer"
                >
                  Go to Routines
                </button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Select Routine</label>
              <select
                value={routineId}
                onChange={(e) => setRoutineId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm focus:outline-none focus:border-accent-amber"
              >
                {routines.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Scheduled Time</label>
              <input
                type="time"
                required
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm font-mono focus:outline-none focus:border-accent-amber"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Recurrence</label>
              <div className="grid grid-cols-5 gap-1.5">
                {(['once', 'daily', 'weekdays', 'weekends', 'custom'] as const).map((freq) => (
                  <button
                    type="button"
                    key={freq}
                    onClick={() => {
                      setErrorMsg(null);
                      setFrequencyMode(freq);
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-semibold capitalize border cursor-pointer ${
                      frequencyMode === freq
                        ? 'bg-accent-amber/20 text-accent-amber border-accent-amber/40'
                        : 'bg-background text-slate-400 border-border'
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            {frequencyMode === 'once' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Target Date</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm font-mono focus:outline-none focus:border-accent-amber"
                />
              </div>
            )}

            {frequencyMode === 'custom' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Days of Week</label>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAY_LABELS.map((label, dayIdx) => {
                    const selected = customDays.includes(dayIdx);
                    return (
                      <button
                        type="button"
                        key={label}
                        onClick={() => toggleDay(dayIdx)}
                        className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-accent-amber/20 text-accent-amber border-accent-amber/40'
                            : 'bg-background text-slate-400 border-border hover:text-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 rounded-xl bg-background border border-border cursor-pointer">
                <div>
                  <span className="block text-xs font-medium text-slate-200">Auto-start Routine on Dashboard</span>
                  <span className="block text-[11px] text-slate-400">Load & start timers automatically when due</span>
                </div>
                <input
                  type="checkbox"
                  checked={autoStart}
                  onChange={(e) => setAutoStart(e.target.checked)}
                  className="w-4 h-4 accent-accent-amber rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-background border border-border cursor-pointer">
                <div>
                  <span className="block text-xs font-medium text-slate-200">Desktop Notification & Sound Alert</span>
                  <span className="block text-[11px] text-slate-400">Notify when scheduled time arrives</span>
                </div>
                <input
                  type="checkbox"
                  checked={notifyOnDue}
                  onChange={(e) => setNotifyOnDue(e.target.checked)}
                  className="w-4 h-4 accent-accent-amber rounded cursor-pointer"
                />
              </label>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-400 bg-rose-950/30 border border-rose-500/30 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accent-amber text-slate-950 hover:bg-accent-amber/90 shadow-md shadow-accent-amber/20 cursor-pointer"
              >
                {editingSchedule ? 'Update Schedule' : 'Save Schedule'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
