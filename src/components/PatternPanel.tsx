import React from 'react';
import { Network, Activity, ArrowRightLeft, Sparkles, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AnalyticsEngine } from '../services/analyticsEngine';

export const PatternPanel: React.FC = () => {
  const { history } = useApp();

  const patternStats = AnalyticsEngine.calculatePatternStats(history);
  const streakStats = AnalyticsEngine.calculateStreakStats(history);
  const freqStats = AnalyticsEngine.calculateFrequencyStats(history);

  const last10 = patternStats.last10Sequence || [];

  return (
    <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md space-y-5">
      {/* Top Title */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
            PATTERN INTELLIGENCE
          </h2>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/30">
          STREAK & SEQUENCE MATRIX
        </span>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Current Pattern */}
        <div className="p-3 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-slate-400">ACTIVE PATTERN</span>
          <p className="text-xs font-mono font-bold text-cyan-300 truncate" title={patternStats.currentPatternName}>
            {patternStats.currentPatternName}
          </p>
        </div>

        {/* Current Streak */}
        <div className="p-3 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-slate-400">CURRENT STREAK</span>
          <p className="text-xs font-mono font-bold text-white flex items-center gap-1.5">
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                streakStats.currentStreakType === 'BIG'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-blue-500/20 text-blue-400'
              }`}
            >
              {streakStats.currentStreakType}
            </span>
            <span>{streakStats.currentStreakCount}x</span>
          </p>
        </div>

        {/* Big/Small Ratio */}
        <div className="p-3 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-slate-400">BIG / SMALL RATIO</span>
          <p className="text-xs font-mono font-bold text-slate-200">
            {freqStats.bigPercentage}% / {freqStats.smallPercentage}%
          </p>
        </div>

        {/* Transition Bias */}
        <div className="p-3 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-slate-400">TRANSITION BIAS</span>
          <p className="text-xs font-mono font-bold text-amber-300">
            {patternStats.transitionBias}
          </p>
        </div>
      </div>

      {/* Last 10 Sequence Pill Visual */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>LAST 10 SEQUENCE (NEWEST FIRST)</span>
          <span className="text-[10px] text-slate-500">Sample N={patternStats.patternSampleSize}</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {last10.length === 0 ? (
            <span className="text-xs font-mono text-slate-500">No history available</span>
          ) : (
            last10.map((side, idx) => (
              <div
                key={idx}
                className={`flex-1 min-w-[28px] h-8 rounded-lg flex items-center justify-center font-mono text-xs font-black border transition-all ${
                  side === 'BIG'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                    : 'bg-blue-500/20 text-blue-400 border-blue-500/40 shadow-[0_0_8px_rgba(59,130,246,0.2)]'
                }`}
              >
                {side === 'BIG' ? 'B' : 'S'}
              </div>
            ))
          )}
        </div>
      </div>

      {/* WHAT IS HAPPENING NOW & HISTORICAL DATA SUGGESTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-[#090A0F] border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400">
            <Activity className="w-3.5 h-3.5" />
            <span>WHAT IS HAPPENING NOW?</span>
          </div>
          <p className="text-xs font-mono text-slate-300 leading-relaxed">
            {patternStats.nowExplanation}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#090A0F] border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>WHAT DOES HISTORICAL DATA SUGGEST?</span>
          </div>
          <p className="text-xs font-mono text-slate-300 leading-relaxed">
            {patternStats.historyExplanation}
          </p>
        </div>
      </div>
    </div>
  );
};
