import React from 'react';
import {
  Zap,
  LayoutDashboard,
  History,
  LineChart,
  BrainCircuit,
  Settings,
  ShieldCheck,
  Lock,
  Palette
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeColor } from '../types/wingo';

export const Header: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    apiStatus,
    settings,
    updateSettings,
    setShowSettingsModal,
    setShowSelfCheckModal,
    lockApp
  } = useApp();

  const themeColors: { id: ThemeColor; name: string; colorClass: string }[] = [
    { id: 'cyan', name: 'Cyan', colorClass: 'bg-cyan-400' },
    { id: 'purple', name: 'Purple', colorClass: 'bg-purple-400' },
    { id: 'green', name: 'Green', colorClass: 'bg-emerald-400' },
    { id: 'orange', name: 'Orange', colorClass: 'bg-orange-400' },
    { id: 'blue', name: 'Blue', colorClass: 'bg-blue-400' }
  ];

  const statusBadge = {
    LIVE: { text: '● LIVE', bg: 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40' },
    DEGRADED: { text: '● DEGRADED', bg: 'bg-amber-950/80 text-amber-400 border-amber-500/40' },
    OFFLINE: { text: '● OFFLINE', bg: 'bg-red-950/80 text-red-400 border-red-500/40' },
    CONNECTING: { text: '● SYNCING', bg: 'bg-blue-950/80 text-blue-400 border-blue-500/40' }
  }[apiStatus];

  return (
    <header className="sticky top-0 z-40 bg-[#090A0F]/90 backdrop-blur-md border-b border-slate-800/80 px-3 py-2.5 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Top Branding Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(0,242,254,0.3)]">
              <Zap className="w-5 h-5 text-black" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm sm:text-base tracking-wider bg-gradient-to-r from-white via-slate-200 to-cyan-300 bg-clip-text text-transparent">
                  IZAAN DARK MAX
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${statusBadge.bg}`}>
                  {statusBadge.text}
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-400 tracking-wide">
                WinGo 1M Real-Time Statistical Analytics
              </p>
            </div>
          </div>

          {/* Quick Right Action Buttons */}
          <div className="flex items-center gap-1.5">
            {/* Theme Selector */}
            <div className="hidden sm:flex items-center gap-1 bg-[#131622] p-1 rounded-lg border border-slate-800">
              <Palette className="w-3.5 h-3.5 text-slate-400 ml-1 mr-0.5" />
              {themeColors.map((tc) => (
                <button
                  key={tc.id}
                  onClick={() => updateSettings({ theme: tc.id })}
                  title={`Switch theme to ${tc.name}`}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${tc.colorClass} ${
                    settings.theme === tc.id ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            {/* Self Check Diagnostics Modal Button */}
            <button
              onClick={() => setShowSelfCheckModal(true)}
              title="System Diagnostics"
              className="p-2 rounded-lg bg-[#131622] border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* Settings Modal Button */}
            <button
              onClick={() => setShowSettingsModal(true)}
              title="Settings"
              className="p-2 rounded-lg bg-[#131622] border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Lock Button */}
            <button
              onClick={lockApp}
              title="Lock System"
              className="p-2 rounded-lg bg-[#131622] border border-slate-800 text-red-400/80 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-[#0F111A] p-1 rounded-xl border border-slate-800/80 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex-1 min-w-[75px] py-1.5 px-3 rounded-lg text-xs font-medium font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'home'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(0,242,254,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>LIVE</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 min-w-[85px] py-1.5 px-3 rounded-lg text-xs font-medium font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(0,242,254,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>HISTORY</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex-1 min-w-[95px] py-1.5 px-3 rounded-lg text-xs font-medium font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(0,242,254,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>ANALYTICS</span>
          </button>

          <button
            onClick={() => setActiveTab('backtest')}
            className={`flex-1 min-w-[95px] py-1.5 px-3 rounded-lg text-xs font-medium font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'backtest'
                ? 'bg-cyan-500 text-black font-semibold shadow-[0_0_12px_rgba(0,242,254,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>BACKTEST</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
