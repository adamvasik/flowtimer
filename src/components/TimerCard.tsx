import React from 'react';
import { Play, Pause, RotateCcw, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { formatCountdown } from '../timerLogic';
import { FlowTask } from '../types';

interface Props {
  task: FlowTask;
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onReset: (id: string) => void;
  onRemove: (id: string) => void;
  onToggleUntimed: (id: string) => void;
}

export const TimerCard: React.FC<Props> = ({
  task,
  onStart,
  onPause,
  onReset,
  onRemove,
  onToggleUntimed,
}) => {
  const isTimer = task.kind === 'timer';
  const remainingSec = isTimer ? Math.max(0, task.duration_seconds - task.elapsed_seconds) : 0;
  const progressPercent = isTimer
    ? Math.min(100, Math.round((task.elapsed_seconds / Math.max(1, task.duration_seconds)) * 100))
    : task.is_checked
    ? 100
    : 0;
  const isAtInitial = task.status === 'idle' && task.elapsed_seconds === 0;

  const getStatusBorder = () => {
    switch (task.status) {
      case 'running':
        return 'border-accent-cyan/60 shadow-lg shadow-accent-cyan/10 ring-1 ring-accent-cyan/30';
      case 'completed':
        return 'border-accent-emerald/60 bg-emerald-950/10';
      case 'paused':
        return 'border-accent-amber/50 bg-amber-950/10';
      default:
        return 'border-border hover:border-slate-700';
    }
  };

  return (
    <div
      className={`relative flex flex-col justify-between p-5 rounded-2xl bg-card transition-all duration-300 border ${getStatusBorder()} overflow-hidden group`}
    >
      {/* Background Subtle Progress Track */}
      {isTimer && (
        <div
          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-accent-cyan via-accent-violet to-accent-emerald transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      )}

      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <span
              className="w-3 h-3 rounded-full shrink-0 shadow-sm"
              style={{ backgroundColor: task.color_tag || '#3b82f6' }}
            />
            <h3 className="font-semibold text-slate-100 text-base leading-tight tracking-tight">
              {task.name}
            </h3>
          </div>

          <button
            onClick={() => onRemove(task.id)}
            title="Remove from Dashboard"
            className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-slate-800 transition-colors opacity-60 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {task.notes && (
          <p className="text-xs text-slate-400 line-clamp-2 mb-3">{task.notes}</p>
        )}
      </div>

      {/* Timer / Untimed Display */}
      {isTimer ? (
        <div className="my-4">
          <div className="flex items-baseline justify-between mb-2">
            <div className="text-3xl font-bold font-mono tracking-tight text-slate-100 flex items-center gap-2">
              <span>{formatCountdown(remainingSec)}</span>
              {task.status === 'running' && (
                <span className="w-2.5 h-2.5 rounded-full bg-accent-cyan animate-ping inline-block" />
              )}
            </div>
            <div className="text-xs font-mono text-slate-400">
              {progressPercent}% • {formatCountdown(task.duration_seconds)}
            </div>
          </div>

          {/* Mini Progress Bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                task.status === 'completed'
                  ? 'bg-accent-emerald'
                  : task.status === 'running'
                  ? 'bg-accent-cyan shadow-sm shadow-accent-cyan'
                  : 'bg-slate-600'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="my-5 flex items-center justify-between p-3 rounded-xl bg-background/60 border border-border">
          <button
            onClick={() => onToggleUntimed(task.id)}
            className="flex items-center gap-3 text-left w-full cursor-pointer select-none"
          >
            {task.is_checked ? (
              <CheckCircle2 className="w-5 h-5 text-accent-emerald shrink-0" />
            ) : (
              <Circle className="w-5 h-5 text-slate-500 hover:text-slate-300 shrink-0" />
            )}
            <span
              className={`text-sm font-medium ${
                task.is_checked ? 'line-through text-slate-500' : 'text-slate-200'
              }`}
            >
              {task.is_checked ? 'Completed Task' : 'Action Item (Untimed)'}
            </span>
          </button>
        </div>
      )}

      {/* Action Controls */}
      <div className="flex items-center justify-between pt-3 border-t border-border/60">
        <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700/50">
          {task.status}
        </span>

        {isTimer ? (
          <div className="flex items-center gap-1.5">
            {task.status === 'running' ? (
              <button
                onClick={() => onPause(task.id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent-amber/20 hover:bg-accent-amber/30 text-accent-amber text-xs font-semibold transition-all border border-accent-amber/30 cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5 fill-current" />
                Pause
              </button>
            ) : (
              <button
                onClick={() => onStart(task.id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent-cyan/20 hover:bg-accent-cyan/30 text-accent-cyan text-xs font-semibold transition-all border border-accent-cyan/30 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {task.status === 'paused' ? 'Resume' : task.status === 'completed' ? 'Restart' : 'Start'}
              </button>
            )}

            <button
              onClick={() => onReset(task.id)}
              disabled={isAtInitial}
              title="Reset Timer"
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors border border-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onToggleUntimed(task.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              task.is_checked
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-accent-emerald/20 hover:bg-accent-emerald/30 text-accent-emerald border-accent-emerald/30'
            }`}
          >
            {task.is_checked ? 'Mark Incomplete' : 'Complete'}
          </button>
        )}
      </div>
    </div>
  );
};
