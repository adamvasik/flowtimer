import React from 'react';
import { LayoutDashboard, Layers, CalendarClock, Settings, Play, Pause, RotateCcw, Plus } from 'lucide-react';
import { FlowLogo } from './FlowLogo';

interface Props {
  currentTab: 'dashboard' | 'routines' | 'schedule' | 'settings';
  setCurrentTab: (tab: 'dashboard' | 'routines' | 'schedule' | 'settings') => void;
  activeCount: number;
  timedCount: number;
  runningCount: number;
  onStartAll: () => void;
  onPauseAll: () => void;
  onResetAll: () => void;
  onOpenAddModal: () => void;
}

export const Navbar: React.FC<Props> = ({
  currentTab,
  setCurrentTab,
  activeCount,
  timedCount,
  runningCount,
  onStartAll,
  onPauseAll,
  onResetAll,
  onOpenAddModal,
}) => {
  return (
    <aside className="w-64 bg-card/70 border-r border-border backdrop-blur-xl flex flex-col justify-between p-4 select-none shrink-0">
      <div>
        {/* App Logo */}
        <div className="group flex items-center gap-3 px-2 py-3 mb-6">
          <FlowLogo />
          <div>
            <h1 className="font-bold text-lg text-slate-100 tracking-tight flex items-center gap-1.5">
              <span>
                Flow
                <span className="bg-gradient-to-r from-accent-cyan to-accent-violet bg-clip-text text-transparent">
                  Timer
                </span>
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-md bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/25">
                v1.0
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 tracking-wide">Parallel Time Manager</p>
          </div>
        </div>

        {/* Global Batch Controls */}
        <div className="mb-6 p-3 rounded-xl bg-background/50 border border-border">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2.5">
            <span>Active Dashboard</span>
            <span className="font-mono text-accent-cyan font-medium">
              {runningCount} Running / {activeCount} Total
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 mb-2">
            <button
              onClick={onStartAll}
              disabled={timedCount === 0}
              title="Start all timers concurrently"
              className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-accent-emerald/15 hover:bg-accent-emerald/25 text-accent-emerald text-xs font-medium transition-colors border border-accent-emerald/30 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              All
            </button>
            <button
              onClick={onPauseAll}
              disabled={runningCount === 0}
              title="Pause all running timers"
              className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-accent-amber/15 hover:bg-accent-amber/25 text-accent-amber text-xs font-medium transition-colors border border-accent-amber/30 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              Pause
            </button>
            <button
              onClick={onResetAll}
              disabled={activeCount === 0}
              title="Reset all timers"
              className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors border border-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <button
            onClick={onOpenAddModal}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-gradient-to-r from-accent-cyan/20 to-accent-violet/20 hover:from-accent-cyan/30 hover:to-accent-violet/30 text-slate-100 text-xs font-medium transition-all border border-accent-cyan/30 shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-accent-cyan" />
            Add Quick Timer
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-1">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              currentTab === 'dashboard'
                ? 'bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 shadow-md shadow-accent-cyan/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
            {activeCount > 0 && (
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                {activeCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('routines')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              currentTab === 'routines'
                ? 'bg-accent-violet/15 text-accent-violet border border-accent-violet/30 shadow-md shadow-accent-violet/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Routines Library</span>
          </button>

          <button
            onClick={() => setCurrentTab('schedule')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              currentTab === 'schedule'
                ? 'bg-accent-amber/15 text-accent-amber border border-accent-amber/30 shadow-md shadow-accent-amber/5'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <CalendarClock className="w-4 h-4" />
            <span>Schedules</span>
          </button>

          <button
            onClick={() => setCurrentTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              currentTab === 'settings'
                ? 'bg-slate-800 text-slate-100 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </nav>
      </div>

      {/* Footer Info */}
      <div className="px-3 py-2 border-t border-border/50 text-[11px] text-slate-500 font-mono flex items-center justify-between">
        <span>Parallel Engine</span>
        <span className="flex items-center gap-1 text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
          Active
        </span>
      </div>
    </aside>
  );
};
