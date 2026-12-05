import React, { useEffect, useState } from 'react';
import { X, Clock, CheckSquare } from 'lucide-react';
import { FlowTask, TaskKind } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: FlowTask) => void;
}

export const AddTimerModal: React.FC<Props> = ({ isOpen, onClose, onAdd }) => {
  const [kind, setKind] = useState<TaskKind>('timer');
  const [name, setName] = useState('');
  const [minutes, setMinutes] = useState('20');
  const [seconds, setSeconds] = useState('0');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState('#06b6d4');

  useEffect(() => {
    if (!isOpen) return;
    setKind('timer');
    setName('');
    setMinutes('20');
    setSeconds('0');
    setNotes('');
    setColor('#06b6d4');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedMins = Math.max(0, parseInt(minutes, 10) || 0);
  const parsedSecs = Math.max(0, Math.min(59, parseInt(seconds, 10) || 0));
  const totalSeconds = parsedMins * 60 + parsedSecs;
  const isValid = Boolean(name.trim()) && (kind === 'untimed' || totalSeconds >= 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const newTask: FlowTask = {
      id: crypto.randomUUID(),
      name: name.trim(),
      notes: notes.trim() || null,
      kind,
      duration_seconds: kind === 'timer' ? totalSeconds : 0,
      elapsed_seconds: 0,
      status: 'idle',
      is_checked: false,
      start_timestamp_ms: null,
      accumulated_elapsed_ms: 0,
      color_tag: color,
    };

    onAdd(newTask);
    onClose();
  };

  const colors = ['#06b6d4', '#10b981', '#8b5cf6', '#f43f5e', '#f59e0b', '#3b82f6'];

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
          <h3 className="font-bold text-slate-100 text-lg">Add Task to Dashboard</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Task Type Switch */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-background border border-border">
          <button
            type="button"
            onClick={() => setKind('timer')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              kind === 'timer' ? 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30' : 'text-slate-400'
            }`}
          >
            <Clock className="w-4 h-4" />
            Countdown Timer
          </button>
          <button
            type="button"
            onClick={() => setKind('untimed')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              kind === 'untimed' ? 'bg-accent-emerald/20 text-accent-emerald border border-accent-emerald/30' : 'text-slate-400'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            Untimed Checklist
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Task / Activity Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Infrared Light Session"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm focus:outline-none focus:border-accent-cyan"
            />
          </div>

          {kind === 'timer' && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Duration (Minutes & Seconds)</label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="1440"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-12 rounded-xl bg-background border border-border text-slate-100 text-sm font-mono focus:outline-none focus:border-accent-cyan"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                    min
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-12 rounded-xl bg-background border border-border text-slate-100 text-sm font-mono focus:outline-none focus:border-accent-cyan"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                    sec
                  </span>
                </div>
              </div>
              {totalSeconds < 1 && (
                <p className="text-xs text-rose-400 mt-1.5">Duration must be at least 1 second.</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Keep water bottle nearby"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-slate-100 text-sm focus:outline-none focus:border-accent-cyan"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Accent Color</label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                    color === c ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-card' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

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
              disabled={!isValid}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-accent-cyan text-slate-950 hover:bg-accent-cyan/90 shadow-md shadow-accent-cyan/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Add to Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
