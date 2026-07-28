import React from 'react';
import { RefreshCw, Radio, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LiveCard: React.FC = () => {
  const {
    activePeriod,
    countdownSeconds,
    apiStatus,
    lastSyncTime,
    manualRefresh,
    settings
  } = useApp();

  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await manualRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const formattedCountdown = String(countdownSeconds).padStart(2, '0');
  const circumference = 2 * Math.PI * 34; // Radius 34
  const strokeDashoffset = circumference - (countdownSeconds / 60) * circumference;

  const themeStroke = {
    cyan: '#00F2FE',
    purple: '#9D4EDD',
    green: '#10B981',
    orange: '#F97316',
    blue: '#3B82F6'
  }[settings.theme];

  const syncDate = new Date(lastSyncTime);
  const syncTimeStr = syncDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-lg backdrop-blur-md">
      {/* Glow subtle line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Period Info */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>ACTIVE LIVE PERIOD</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-cyan-300 border border-slate-700/60">
              WinGo 1M
            </span>
          </div>

          <div className="text-xl sm:text-2xl font-black font-mono tracking-wider text-white">
            {activePeriod || 'SYNCING...'}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono pt-0.5">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>Sync: {syncTimeStr}</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">
              API Status: <strong className="text-slate-200">{apiStatus}</strong>
            </span>
          </div>
        </div>

        {/* Right Circular Countdown Timer */}
        <div className="flex items-center gap-4 justify-between sm:justify-end">
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="#1E293B"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke={themeStroke}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-linear"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xl font-black font-mono tracking-tight text-white">
                00:{formattedCountdown}
              </span>
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-tighter">
                REMAINING
              </span>
            </div>
          </div>

          {/* Refresh Action */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl bg-[#131622] border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            title="Force Refresh Issue API"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
