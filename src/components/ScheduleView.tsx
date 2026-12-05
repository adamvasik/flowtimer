import React from 'react';
import { Plus, Trash2, Pencil, Play, CalendarClock } from 'lucide-react';
import { formatScheduleFrequency } from '../scheduler';
import { ScheduledRoutine } from '../types';

interface Props {
  schedules: ScheduledRoutine[];
  onToggleSchedule: (id: string) => void;
  onEditSchedule: (schedule: ScheduledRoutine) => void;
  onDeleteSchedule: (id: string) => void;
  onRunRoutineNow: (routineId: string) => void;
  onOpenAddScheduleModal: () => void;
}

export const ScheduleView: React.FC<Props> = ({
  schedules,
  onToggleSchedule,
  onEditSchedule,
  onDeleteSchedule,
  onRunRoutineNow,
  onOpenAddScheduleModal,
}) => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Scheduled Routines</h2>
          <p className="text-sm text-slate-400">
            Automate routine reminders and starts at scheduled daily, weekday, or custom intervals.
          </p>
        </div>
        <button
          onClick={onOpenAddScheduleModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent-amber text-slate-950 font-semibold text-xs hover:bg-accent-amber/90 transition-all shadow-md shadow-accent-amber/20 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Add Schedule
        </button>
      </div>

      {schedules.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl bg-card/40 border border-dashed border-border text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center mb-4 text-accent-amber">
            <CalendarClock className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200 mb-1">No Schedules Configured</h3>
          <p className="text-sm text-slate-400 max-w-md mb-6">
            Schedule a routine to receive an alert or automatically launch parallel timers at your preferred time.
          </p>
          <button
            onClick={onOpenAddScheduleModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-amber text-slate-950 text-xs font-bold hover:bg-accent-amber/90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Schedule
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {schedules.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card border transition-all ${
                item.enabled ? 'border-accent-amber/40 bg-amber-950/5' : 'border-border opacity-60'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-14 rounded-xl bg-background border border-border flex flex-col items-center justify-center font-mono shrink-0">
                  <span className="text-base font-bold text-accent-amber">{item.time_str}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-100 text-base">{item.routine_name}</h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{formatScheduleFrequency(item)}</span>
                    <span>•</span>
                    <span>{item.notify_on_due ? 'Notification Alert' : 'Silent'}</span>
                    {item.auto_start && (
                      <>
                        <span>•</span>
                        <span className="text-accent-cyan font-medium">Auto-start</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => onRunRoutineNow(item.routine_id)}
                  title="Load & Start Routine Now"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-accent-cyan/15 hover:bg-accent-cyan/25 text-accent-cyan border border-accent-cyan/30 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run
                </button>
                <button
                  onClick={() => onToggleSchedule(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                    item.enabled
                      ? 'bg-accent-amber/20 text-accent-amber border-accent-amber/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {item.enabled ? 'Active' : 'Disabled'}
                </button>
                <button
                  onClick={() => onEditSchedule(item)}
                  title="Edit Schedule"
                  className="p-2 rounded-xl text-slate-500 hover:text-accent-amber hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteSchedule(item.id)}
                  title="Delete Schedule"
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
