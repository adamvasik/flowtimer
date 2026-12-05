import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { FlowTask, Routine } from '../types';

interface Props {
  isOpen: boolean;
  editingRoutine?: Routine | null;
  onClose: () => void;
  onSave: (routine: Routine) => void;
}

interface DraftTask {
  id: string;
  name: string;
  notes: string | null;
  kind: 'timer' | 'untimed';
  durationMinutesStr: string;
  durationSecondsStr: string;
  color_tag: string | null;
}

function createDefaultDraftTask(): DraftTask {
  return {
    id: crypto.randomUUID(),
    name: 'Primary Activity',
    notes: null,
    kind: 'timer',
    durationMinutesStr: '30',
    durationSecondsStr: '0',
    color_tag: '#06b6d4',
  };
}

function routineTaskToDraft(task: FlowTask): DraftTask {
  const mins = Math.floor(task.duration_seconds / 60);
  const secs = task.duration_seconds % 60;
  return {
    id: task.id,
    name: task.name,
    notes: task.notes ?? null,
    kind: task.kind,
    durationMinutesStr: String(mins),
    durationSecondsStr: String(secs),
    color_tag: task.color_tag ?? (task.kind === 'timer' ? '#06b6d4' : '#10b981'),
  };
}

export const AddRoutineModal: React.FC<Props> = ({ isOpen, editingRoutine, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Wellness');
  const [tasks, setTasks] = useState<DraftTask[]>([createDefaultDraftTask()]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingRoutine) {
      setName(editingRoutine.name);
      setDescription(editingRoutine.description || '');
      setCategory(editingRoutine.category || 'Wellness');
      setTasks(
        editingRoutine.tasks.length > 0
          ? editingRoutine.tasks.map(routineTaskToDraft)
          : [createDefaultDraftTask()]
      );
    } else {
      setName('');
      setDescription('');
      setCategory('Wellness');
      setTasks([createDefaultDraftTask()]);
    }
    setErrorMsg(null);
  }, [isOpen, editingRoutine]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddTask = (kind: 'timer' | 'untimed') => {
    setErrorMsg(null);
    setTasks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: kind === 'timer' ? 'New Concurrent Timer' : 'New Untimed Task',
        notes: null,
        kind,
        durationMinutesStr: kind === 'timer' ? '15' : '0',
        durationSecondsStr: '0',
        color_tag: kind === 'timer' ? '#8b5cf6' : '#10b981',
      },
    ]);
  };

  const handleRemoveTask = (id: string) => {
    setErrorMsg(null);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleUpdateTask = (id: string, updates: Partial<DraftTask>) => {
    setErrorMsg(null);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter a routine title.');
      return;
    }
    if (tasks.length === 0) {
      setErrorMsg('Please add at least one task to this routine.');
      return;
    }

    const routineId = editingRoutine ? editingRoutine.id : crypto.randomUUID();
    const builtTasks: FlowTask[] = [];

    for (const draft of tasks) {
      const trimmedName = draft.name.trim();
      if (!trimmedName) {
        setErrorMsg('Every task in the routine must have a name.');
        return;
      }

      let durationSeconds = 0;
      if (draft.kind === 'timer') {
        const mins = Math.max(0, parseInt(draft.durationMinutesStr, 10) || 0);
        const secs = Math.max(0, Math.min(59, parseInt(draft.durationSecondsStr, 10) || 0));
        durationSeconds = mins * 60 + secs;
        if (durationSeconds < 1) {
          setErrorMsg(`Timer "${trimmedName}" must have a duration of at least 1 second.`);
          return;
        }
      }

      builtTasks.push({
        id: draft.id,
        routine_id: routineId,
        name: trimmedName,
        notes: draft.notes,
        kind: draft.kind,
        duration_seconds: durationSeconds,
        elapsed_seconds: 0,
        status: 'idle',
        is_checked: false,
        start_timestamp_ms: null,
        accumulated_elapsed_ms: 0,
        color_tag: draft.color_tag,
      });
    }

    const nowIso = new Date().toISOString();
    const routine: Routine = {
      id: routineId,
      name: name.trim(),
      description: description.trim() || null,
      category: category.trim() || 'General',
      tasks: builtTasks,
      created_at: editingRoutine ? editingRoutine.created_at : nowIso,
      updated_at: nowIso,
    };

    onSave(routine);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-card border border-border rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-lg">
            {editingRoutine ? 'Edit Parallel Routine' : 'Create Parallel Routine'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Routine Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Afternoon Focus Session"
              value={name}
              onChange={(e) => {
                setErrorMsg(null);
                setName(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm focus:outline-none focus:border-accent-violet"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm focus:outline-none focus:border-accent-violet"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
              <input
                type="text"
                placeholder="Brief summary"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm focus:outline-none focus:border-accent-violet"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-400">Configured Tasks (Parallel)</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleAddTask('timer')}
                  className="text-xs text-accent-cyan hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Timer
                </button>
                <button
                  type="button"
                  onClick={() => handleAddTask('untimed')}
                  className="text-xs text-accent-emerald hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Untimed
                </button>
              </div>
            </div>

            {tasks.length === 0 ? (
              <div className="p-4 rounded-xl bg-background border border-dashed border-border text-center text-xs text-slate-400">
                No tasks yet. Add a timer or untimed checklist item above.
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-background border border-border"
                  >
                    <input
                      type="text"
                      value={task.name}
                      onChange={(e) => handleUpdateTask(task.id, { name: e.target.value })}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-card border border-border/80 text-xs text-slate-200 focus:outline-none focus:border-accent-violet"
                      placeholder="Task name"
                    />

                    {task.kind === 'timer' ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max="1440"
                          value={task.durationMinutesStr}
                          onChange={(e) =>
                            handleUpdateTask(task.id, { durationMinutesStr: e.target.value })
                          }
                          className="w-14 px-2 py-1.5 rounded-lg bg-card border border-border/80 text-xs text-slate-200 font-mono text-center"
                        />
                        <span className="text-[11px] text-slate-400 font-mono">m</span>
                        <input
                          type="number"
                          min="0"
                          max="59"
                          value={task.durationSecondsStr}
                          onChange={(e) =>
                            handleUpdateTask(task.id, { durationSecondsStr: e.target.value })
                          }
                          className="w-14 px-2 py-1.5 rounded-lg bg-card border border-border/80 text-xs text-slate-200 font-mono text-center"
                        />
                        <span className="text-[11px] text-slate-400 font-mono">s</span>
                      </div>
                    ) : (
                      <span className="text-[11px] px-2 py-1 rounded bg-slate-800 text-slate-400 font-mono">
                        Checkable
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveTask(task.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
              className="px-4 py-2 rounded-xl text-xs font-bold bg-accent-violet text-white hover:bg-accent-violet/90 shadow-md shadow-accent-violet/20 cursor-pointer"
            >
              {editingRoutine ? 'Update Routine' : 'Save Routine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
