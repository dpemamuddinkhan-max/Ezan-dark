import React from 'react';
import { X, Palette, Volume2, VolumeX, Sparkles, RefreshCw, Trash2, Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeColor } from '../types/wingo';

export const SettingsModal: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetAllData,
    showSettingsModal,
    setShowSettingsModal
  } = useApp();

  if (!showSettingsModal) return null;

  const themes: { id: ThemeColor; label: string; color: string }[] = [
    { id: 'cyan', label: 'Cyan Cyber', color: 'bg-cyan-400' },
    { id: 'purple', label: 'Violet Neon', color: 'bg-purple-400' },
    { id: 'green', label: 'Emerald Matrix', color: 'bg-emerald-400' },
    { id: 'orange', label: 'Amber Flare', color: 'bg-orange-400' },
    { id: 'blue', label: 'Cobalt Deep', color: 'bg-blue-400' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-white font-mono antialiased">
      <div className="w-full max-w-lg bg-[#0F111A] border border-slate-800 rounded-2xl p-6 relative shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold uppercase tracking-wider">SYSTEM PREFERENCES</h2>
          </div>
          <button
            onClick={() => setShowSettingsModal(false)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Picker */}
        <div className="space-y-2">
          <label className="text-xs uppercase text-slate-400 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-cyan-400" />
            <span>Theme Accent Color</span>
          </label>
          <div className="grid grid-cols-5 gap-2">
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => updateSettings({ theme: t.id })}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                  settings.theme === t.id
                    ? 'border-white bg-slate-800 text-white shadow-md'
                    : 'border-slate-800 bg-[#131622] text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className={`w-4 h-4 rounded-full ${t.color}`} />
                <span className="text-[10px] truncate max-w-full">{t.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Toggles List */}
        <div className="space-y-3 pt-2 border-t border-slate-800/80">
          <span className="text-xs text-slate-400 uppercase font-bold">Display & Interface Options</span>

          <div className="space-y-2 text-xs">
            {/* Glow */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#131622] border border-slate-800 cursor-pointer">
              <span>Cyber Neon Glow</span>
              <input
                type="checkbox"
                checked={settings.glowEnabled}
                onChange={e => updateSettings({ glowEnabled: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>

            {/* Micro Animations */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#131622] border border-slate-800 cursor-pointer">
              <span>Orb Micro-Animations</span>
              <input
                type="checkbox"
                checked={settings.animationsEnabled}
                onChange={e => updateSettings({ animationsEnabled: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>

            {/* Sound Feedback */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#131622] border border-slate-800 cursor-pointer">
              <span className="flex items-center gap-1.5">
                {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                <span>Audio Ticks & WIN Celebrations</span>
              </span>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={e => updateSettings({ soundEnabled: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>

            {/* Auto Sync */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#131622] border border-slate-800 cursor-pointer">
              <span>Auto Sync API (10s Cycle)</span>
              <input
                type="checkbox"
                checked={settings.autoSync}
                onChange={e => updateSettings({ autoSync: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>

            {/* Charts Enabled */}
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#131622] border border-slate-800 cursor-pointer">
              <span>Render Analytical Charts</span>
              <input
                type="checkbox"
                checked={settings.chartEnabled}
                onChange={e => updateSettings({ chartEnabled: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Reset Data Button */}
        <div className="pt-2 border-t border-slate-800/80">
          <button
            onClick={() => {
              if (window.confirm('Reset all saved forecasts and local settings?')) {
                resetAllData();
                setShowSettingsModal(false);
              }
            }}
            className="w-full py-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/80 hover:text-white transition-all text-xs font-bold uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>RESET LOCAL ANALYTICS & DATA</span>
          </button>
        </div>
      </div>
    </div>
  );
};
