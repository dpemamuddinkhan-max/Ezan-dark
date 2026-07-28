import React, { useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Brain,
  Info,
  TrendingUp,
  Activity,
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ForecastOrb: React.FC = () => {
  const { currentForecast, settings } = useApp();
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  if (!currentForecast) {
    return (
      <div className="bg-[#0F111A]/90 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
        <Activity className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
        <p className="text-sm font-mono text-slate-400">ANALYSING LIVE WINGO DATA...</p>
      </div>
    );
  }

  const isBig = currentForecast.forecast === 'BIG';
  const isSmall = currentForecast.forecast === 'SMALL';
  const isNeutral = currentForecast.forecast === 'NEUTRAL';

  const orbColorClass = isBig
    ? 'from-emerald-500/30 via-emerald-600/10 to-transparent border-emerald-500/50 shadow-[0_0_50px_rgba(16,185,129,0.3)] text-emerald-400'
    : isSmall
    ? 'from-blue-500/30 via-indigo-600/10 to-transparent border-blue-500/50 shadow-[0_0_50px_rgba(59,130,246,0.3)] text-blue-400'
    : 'from-amber-500/20 via-slate-600/10 to-transparent border-amber-500/40 shadow-[0_0_40px_rgba(245,158,11,0.2)] text-amber-400';

  const badgeBg = isBig
    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    : isSmall
    ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
    : 'bg-amber-500/20 text-amber-300 border-amber-500/40';

  return (
    <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-5 sm:p-6 relative overflow-hidden shadow-xl backdrop-blur-md">
      {/* Background radial accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
            ENSEMBLE FORECAST ORB
          </span>
        </div>

        <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${badgeBg}`}>
          PERIOD #{currentForecast.period.slice(-6)}
        </span>
      </div>

      {/* MAIN FORECAST DISPLAY ORB */}
      <div className="flex flex-col items-center justify-center text-center py-6 my-2">
        <div
          className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-b border-2 flex flex-col items-center justify-center transition-all duration-500 relative ${orbColorClass} ${
            settings.animationsEnabled ? 'animate-pulse' : ''
          }`}
        >
          {/* Inner ring pulse */}
          <div className="absolute inset-2 rounded-full border border-white/10" />

          <span className="text-3xl sm:text-4xl font-black tracking-widest font-mono">
            {currentForecast.forecast}
          </span>

          <span className="text-[11px] font-mono tracking-wider text-slate-300 mt-1">
            CONFIDENCE {currentForecast.confidence}%
          </span>
        </div>

        {/* Confidence Meter Bar */}
        <div className="w-full max-w-md mt-6 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Statistical Weight</span>
            <span className="text-white font-bold">{currentForecast.confidence}%</span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isBig ? 'bg-emerald-500' : isSmall ? 'bg-blue-500' : 'bg-amber-500'
              }`}
              style={{ width: `${currentForecast.confidence}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400 mt-3">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Pattern: <strong className="text-cyan-300">{currentForecast.detectedPattern}</strong></span>
        </div>
      </div>

      {/* SIGNALS SUMMARY ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-800/80">
        {currentForecast.signals.slice(0, 6).map((sig, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-[#131622] border border-slate-800/80 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400">{sig.name}</span>
              <span
                className={`text-[10px] font-mono font-bold ${
                  sig.prediction === 'BIG'
                    ? 'text-emerald-400'
                    : sig.prediction === 'SMALL'
                    ? 'text-blue-400'
                    : 'text-amber-400'
                }`}
              >
                {sig.prediction}
              </span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 truncate" title={sig.reason}>
              {sig.reason}
            </div>
          </div>
        ))}
      </div>

      {/* EXPLAINABLE ANALYSIS TOGGLE */}
      <div className="mt-4 pt-3 border-t border-slate-800/80">
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="w-full flex items-center justify-between text-xs font-mono text-slate-400 hover:text-cyan-400 transition-colors py-1 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span>Why was this forecast generated?</span>
          </span>
          {showExplanation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showExplanation && (
          <div className="mt-3 p-3.5 rounded-xl bg-[#090A0F] border border-slate-800/90 text-xs font-mono space-y-2 text-slate-300 animate-fadeIn">
            <p className="leading-relaxed text-slate-300">
              {currentForecast.explanation}
            </p>
            <div className="p-2 rounded bg-slate-900/80 border border-slate-800/80 text-[11px] text-slate-400">
              <strong className="text-cyan-400">Notice:</strong> Statistical estimates are computed from observable historical patterns and sample window distributions. Standard deviation applies to all random draws.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
