import React from 'react';
import { Plus, Sparkles, Layers } from 'lucide-react';
import { FlowTask } from '../types';
import { TimerCard } from './TimerCard';

interface Props {
  activeTasks: FlowTask[];
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onReset: (id: string) => void;
  onRemove: (id: string) => void;
  onToggleUntimed: (id: string) => void;
  onOpenAddModal: () => void;
  onGoToRoutines: () => void;
}

export const Dashboard: React.FC<Props> = ({
  activeTasks,
  onStart,
  onPause,
  onReset,
  onRemove,
  onToggleUntimed,
  onOpenAddModal,
  onGoToRoutines,
}) => {
  const timedTasks = activeTasks.filter((t) => t.kind === 'timer');
  const untimedTasks = activeTasks.filter((t) => t.kind === 'untimed');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Active Concurrent Timers</h2>
          <p className="text-sm text-slate-400">
            All tasks run independently in parallel. Start, pause, and track multiple activities at once.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent-cyan text-slate-950 font-semibold text-xs hover:bg-accent-cyan/90 transition-all shadow-md shadow-accent-cyan/20 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            New Timer
          </button>
        </div>
      </div>

      {activeTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl bg-card/40 border border-dashed border-border text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center mb-4 text-slate-400">
            <Sparkles className="w-7 h-7 text-accent-cyan" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200 mb-1">Dashboard is Empty</h3>
          <p className="text-sm text-slate-400 max-w-md mb-6">
            Load an entire parallel routine from your library or add standalone timers to begin concurrent tracking.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onGoToRoutines}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-violet/20 hover:bg-accent-violet/30 text-accent-violet text-xs font-semibold transition-all border border-accent-violet/30 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              Explore Routines
            </button>
            <button
              onClick={onOpenAddModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all border border-slate-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Single Timer
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Timed Section */}
          {timedTasks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs uppercase tracking-wider font-mono font-semibold text-slate-400">
                  Parallel Countdown Timers ({timedTasks.length})
                </span>
                <div className="h-[1px] flex-1 bg-border/60" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {timedTasks.map((task) => (
                  <TimerCard
                    key={task.id}
                    task={task}
                    onStart={onStart}
                    onPause={onPause}
                    onReset={onReset}
                    onRemove={onRemove}
                    onToggleUntimed={onToggleUntimed}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Untimed Section */}
          {untimedTasks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs uppercase tracking-wider font-mono font-semibold text-slate-400">
                  Untimed Routine Tasks ({untimedTasks.length})
                </span>
                <div className="h-[1px] flex-1 bg-border/60" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {untimedTasks.map((task) => (
                  <TimerCard
                    key={task.id}
                    task={task}
                    onStart={onStart}
                    onPause={onPause}
                    onReset={onReset}
                    onRemove={onRemove}
                    onToggleUntimed={onToggleUntimed}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
