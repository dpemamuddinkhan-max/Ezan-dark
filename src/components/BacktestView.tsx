import React, { useState } from 'react';
import { BrainCircuit, Play, CheckCircle2, XCircle, AlertCircle, BarChart3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BacktestEngine } from '../services/backtestEngine';
import { BacktestResult } from '../types/wingo';

export const BacktestView: React.FC = () => {
  const { history } = useApp();
  const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRunBacktest = () => {
    setIsRunning(true);
    setTimeout(() => {
      const res = BacktestEngine.runBacktest(history);
      setBacktestResult(res);
      setIsRunning(false);
    }, 400);
  };

  return (
    <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-md space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-mono font-bold uppercase tracking-wider text-white">
              HISTORICAL BACKTEST SIMULATOR
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-400">
            Simulates ensemble model predictions chronologically across all past periods without look-ahead bias.
          </p>
        </div>

        <button
          onClick={handleRunBacktest}
          disabled={isRunning || history.length < 15}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold font-mono text-xs uppercase flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-lg active:scale-95"
        >
          <Play className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
          <span>{isRunning ? 'RUNNING BACKTEST...' : 'EXECUTE BACKTEST'}</span>
        </button>
      </div>

      {history.length < 15 && (
        <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs font-mono text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>At least 15 historical periods are required to run backtest simulation.</span>
        </div>
      )}

      {backtestResult && (
        <div className="space-y-5 animate-fadeIn">
          {/* Main Results Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400">TESTED SAMPLE</span>
              <div className="text-xl font-black font-mono text-white">
                {backtestResult.totalTested} Periods
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400">ACCURACY WIN RATE</span>
              <div className="text-xl font-black font-mono text-emerald-400">
                {backtestResult.winRate}%
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400">TOTAL WINS / LOSSES</span>
              <div className="text-xl font-black font-mono text-cyan-300">
                {backtestResult.wins}W / {backtestResult.losses}L
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#131622] border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono text-slate-400">HIGH CONF WIN RATE</span>
              <div className="text-xl font-black font-mono text-purple-400">
                {backtestResult.confidenceCalibration.highConfWinRate}%
              </div>
            </div>
          </div>

          {/* Confidence Calibration Table */}
          <div className="p-4 rounded-xl bg-[#090A0F] border border-slate-800 space-y-2">
            <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <span>CONFIDENCE CALIBRATION ACCURACY</span>
            </span>

            <div className="grid grid-cols-3 gap-2 font-mono text-xs pt-1">
              <div className="p-2.5 rounded bg-[#131622] border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 block">HIGH CONF (&gt;70%)</span>
                <span className="text-sm font-bold text-emerald-400">
                  {backtestResult.confidenceCalibration.highConfWinRate}%
                </span>
              </div>

              <div className="p-2.5 rounded bg-[#131622] border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 block">MED CONF (58-70%)</span>
                <span className="text-sm font-bold text-cyan-300">
                  {backtestResult.confidenceCalibration.medConfWinRate}%
                </span>
              </div>

              <div className="p-2.5 rounded bg-[#131622] border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 block">LOW CONF (&lt;58%)</span>
                <span className="text-sm font-bold text-amber-400">
                  {backtestResult.confidenceCalibration.lowConfWinRate}%
                </span>
              </div>
            </div>
          </div>

          {/* Pattern Breakdown */}
          {Object.keys(backtestResult.patternBreakdown).length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-slate-300">ACCURACY BREAKDOWN BY DETECTED PATTERN</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
                {Object.entries(backtestResult.patternBreakdown).map(([patName, stats]: [string, { total: number; wins: number; winRate: number }]) => (
                  <div key={patName} className="p-3 rounded-xl bg-[#131622] border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block text-xs truncate max-w-[180px]">{patName}</span>
                      <span className="text-[10px] text-slate-400">{stats.wins} W / {stats.total - stats.wins} L (N={stats.total})</span>
                    </div>
                    <span className="text-sm font-black text-cyan-300">{stats.winRate}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
