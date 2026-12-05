import React from 'react';
import { Plus, Play, Copy, Trash2, Pencil, Layers } from 'lucide-react';
import { formatDurationLabel } from '../timerLogic';
import { Routine } from '../types';

interface Props {
  routines: Routine[];
  onLoadRoutine: (routineId: string, autoStart: boolean) => void;
  onEditRoutine: (routine: Routine) => void;
  onDuplicateRoutine: (routine: Routine) => void;
  onDeleteRoutine: (routineId: string) => void;
  onOpenCreateModal: () => void;
}

export const RoutinesView: React.FC<Props> = ({
  routines,
  onLoadRoutine,
  onEditRoutine,
  onDuplicateRoutine,
  onDeleteRoutine,
  onOpenCreateModal,
}) => {
  const formatDuration = (tasks: Routine['tasks']) => {
    const timed = tasks.filter((t) => t.kind === 'timer');
    if (timed.length === 0) return 'Checklist only';
    const maxSec = Math.max(0, ...timed.map((t) => t.duration_seconds));
    return `${formatDurationLabel(maxSec)} parallel span`;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Routines Library</h2>
          <p className="text-sm text-slate-400">
            Define multi-activity routines where every task runs concurrently.
          </p>
        </div>
        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent-violet text-white font-semibold text-xs hover:bg-accent-violet/90 transition-all shadow-md shadow-accent-violet/20 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Create Routine
        </button>
      </div>

      {routines.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 rounded-3xl bg-card/40 border border-dashed border-border text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center mb-4 text-accent-violet">
            <Layers className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200 mb-1">No Routines Yet</h3>
          <p className="text-sm text-slate-400 max-w-md mb-6">
            Build your first parallel routine combining concurrent countdown timers and checklist items.
          </p>
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-violet text-white text-xs font-semibold hover:bg-accent-violet/90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Routine
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {routines.map((routine) => {
            const timerCount = routine.tasks.filter((t) => t.kind === 'timer').length;
            const untimedCount = routine.tasks.filter((t) => t.kind === 'untimed').length;

            return (
              <div
                key={routine.id}
                className="flex flex-col justify-between p-5 rounded-2xl bg-card border border-border hover:border-accent-violet/40 transition-all shadow-sm group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded-md bg-accent-violet/15 text-accent-violet border border-accent-violet/30">
                      {routine.category || 'General'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditRoutine(routine)}
                        title="Edit Routine"
                        className="p-1 rounded-lg text-slate-500 hover:text-accent-violet hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDuplicateRoutine(routine)}
                        title="Duplicate Routine"
                        className="p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteRoutine(routine.id)}
                        title="Delete Routine"
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-100 text-lg mb-1">{routine.name}</h3>
                  {routine.description && (
                    <p className="text-xs text-slate-400 mb-4 line-clamp-2">{routine.description}</p>
                  )}

                  {/* Tasks List Summary */}
                  <div className="space-y-1.5 mb-5">
                    {routine.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-background/50 border border-border/50"
                      >
                        <span className="text-slate-300 truncate max-w-[160px]">{task.name}</span>
                        <span className="font-mono text-slate-400 text-[11px]">
                          {task.kind === 'timer'
                            ? formatDurationLabel(task.duration_seconds)
                            : 'Checkable'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-4 pt-3 border-t border-border/60 font-mono">
                    <span>{timerCount} Timers + {untimedCount} Tasks</span>
                    <span>{formatDuration(routine.tasks)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onLoadRoutine(routine.id, false)}
                      className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all border border-slate-700 text-center cursor-pointer"
                    >
                      Load Ready
                    </button>
                    <button
                      onClick={() => onLoadRoutine(routine.id, true)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-accent-cyan hover:bg-accent-cyan/90 text-slate-950 text-xs font-bold transition-all shadow-sm shadow-accent-cyan/20 text-center cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start All Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
