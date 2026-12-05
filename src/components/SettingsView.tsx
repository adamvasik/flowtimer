import React from 'react';
import { Volume2, Bell, Shield, VolumeX, RotateCcw, Play } from 'lucide-react';
import { audioEngine } from '../audio';
import { triggerNotification } from '../store';
import { UserSettings } from '../types';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
}

export const SettingsView: React.FC<Props> = ({ settings, onUpdateSettings }) => {
  const presets: UserSettings['sound_preset'][] = ['ZenChime', 'DigitalPulse', 'Marimba', 'SoftGong'];

  const testSound = (preset: UserSettings['sound_preset']) => {
    void audioEngine.playPreset(preset, settings.sound_volume);
  };

  const testDesktopNotification = () => {
    void triggerNotification(
      'FlowTimer Test Alert',
      'Desktop notifications and audio alerts are working.',
      settings
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Preferences & Sound</h2>
        <p className="text-sm text-slate-400">
          Configure notification sounds, system alerts, safety prompts, and local persistence settings.
        </p>
      </div>

      <div className="space-y-4">
        {/* Sound Settings */}
        <div className="p-5 rounded-2xl bg-card border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-accent-cyan/15 text-accent-cyan">
                {settings.sound_enabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="font-semibold text-slate-200 text-sm">Audio Completion Chime</h4>
                <p className="text-xs text-slate-400">Play an acoustic synthesized tone when any timer finishes</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.sound_enabled}
              onChange={(e) => onUpdateSettings({ ...settings, sound_enabled: e.target.checked })}
              className="w-5 h-5 accent-accent-cyan rounded cursor-pointer"
            />
          </div>

          {settings.sound_enabled && (
            <div className="pt-3 border-t border-border space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-slate-400">Chime Sound Preset</label>
                  <button
                    type="button"
                    onClick={() => testSound(settings.sound_preset)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 hover:bg-accent-cyan/25 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Test Chime
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {presets.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => {
                        onUpdateSettings({ ...settings, sound_preset: preset });
                        testSound(preset);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all border text-center cursor-pointer ${
                        settings.sound_preset === preset
                          ? 'bg-accent-cyan/20 text-accent-cyan border-accent-cyan/40 shadow-sm'
                          : 'bg-background hover:bg-slate-800 text-slate-300 border-border'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Volume</span>
                  <span>{Math.round(settings.sound_volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={settings.sound_volume}
                  onChange={(e) => onUpdateSettings({ ...settings, sound_volume: parseFloat(e.target.value) })}
                  className="w-full accent-accent-cyan"
                />
              </div>
            </div>
          )}
        </div>

        {/* Desktop Notifications */}
        <div className="p-5 rounded-2xl bg-card border border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent-violet/15 text-accent-violet">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Desktop Push Notifications</h4>
              <p className="text-xs text-slate-400">Receive native OS notifications when backgrounded</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={testDesktopNotification}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-accent-violet/15 text-accent-violet border border-accent-violet/30 hover:bg-accent-violet/25 cursor-pointer"
            >
              Test Alert
            </button>
            <input
              type="checkbox"
              checked={settings.desktop_notifications}
              onChange={(e) => onUpdateSettings({ ...settings, desktop_notifications: e.target.checked })}
              className="w-5 h-5 accent-accent-violet rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Confirm Reset Active */}
        <div className="p-5 rounded-2xl bg-card border border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent-amber/15 text-accent-amber">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Confirm Before Resetting Active Timers</h4>
              <p className="text-xs text-slate-400">Show a confirmation prompt when resetting running or progressed tasks</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.confirm_reset_active}
            onChange={(e) => onUpdateSettings({ ...settings, confirm_reset_active: e.target.checked })}
            className="w-5 h-5 accent-accent-amber rounded cursor-pointer"
          />
        </div>

        {/* Local Storage info */}
        <div className="p-5 rounded-2xl bg-card border border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-accent-emerald/15 text-accent-emerald">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 text-sm">Local Storage & Privacy</h4>
              <p className="text-xs text-slate-400">All routine data and timings remain 100% on your local machine</p>
            </div>
          </div>
          <span className="text-xs font-mono text-accent-emerald bg-accent-emerald/10 px-2.5 py-1 rounded-md border border-accent-emerald/20">
            Persistent / Local
          </span>
        </div>
      </div>
    </div>
  );
};
