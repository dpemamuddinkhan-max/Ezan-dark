import React, { useState } from 'react';
import { History, Search, Filter, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ForecastRecord } from '../types/wingo';

export const HistoryTable: React.FC = () => {
  const { forecastRecords, history } = useApp();
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'WIN' | 'LOSS' | 'BIG' | 'SMALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Combine forecast records with raw history items if no forecast was generated for older items
  const historyMap = new Map<string, any>();
  history.forEach(h => historyMap.set(h.period, h));

  // Merge forecast records
  const allRecords: ForecastRecord[] = [...forecastRecords];

  // Add any history items missing from forecasts
  history.forEach(h => {
    if (!allRecords.some(r => r.period === h.period)) {
      allRecords.push({
        period: h.period,
        forecast: 'NEUTRAL',
        confidence: 50,
        actualNumber: h.number,
        actualBigSmall: h.bigSmall,
        status: 'WIN', // Neutral default for unforecasted historic
        timestamp: h.timestamp,
        detectedPattern: 'HISTORIC DATA',
        signals: [],
        explanation: 'Historical record before active forecast tracking.'
      });
    }
  });

  // Sort descending by period
  allRecords.sort((a, b) => b.period.localeCompare(a.period));

  // Filter records
  const filtered = allRecords.filter(rec => {
    if (searchQuery && !rec.period.includes(searchQuery)) {
      return false;
    }

    if (filterStatus === 'WIN') return rec.status === 'WIN';
    if (filterStatus === 'LOSS') return rec.status === 'LOSS';
    if (filterStatus === 'BIG') return rec.actualBigSmall === 'BIG' || rec.forecast === 'BIG';
    if (filterStatus === 'SMALL') return rec.actualBigSmall === 'SMALL' || rec.forecast === 'SMALL';

    return true;
  });

  return (
    <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
      {/* Title & Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
            FORECAST & RESULT HISTORY
          </h2>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'WIN', 'LOSS', 'BIG', 'SMALL'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                filterStatus === f
                  ? 'bg-cyan-500 text-black font-bold shadow-[0_0_10px_rgba(0,242,254,0.3)]'
                  : 'bg-[#131622] text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search period ID..."
          className="w-full pl-9 pr-4 py-2 bg-[#090A0F] border border-slate-800 rounded-xl text-xs font-mono text-cyan-200 placeholder:text-slate-600 outline-none focus:border-cyan-500/50 transition-all"
        />
      </div>

      {/* Table Display */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/80">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#131622] text-[11px] font-mono text-slate-400 border-b border-slate-800">
              <th className="p-3">PERIOD</th>
              <th className="p-3">FORECAST</th>
              <th className="p-3">CONF.</th>
              <th className="p-3">ACTUAL</th>
              <th className="p-3 text-right">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500 text-xs">
                  No records matching criteria
                </td>
              </tr>
            ) : (
              filtered.slice(0, 30).map((rec, idx) => {
                const isPending = rec.status === 'PENDING';
                const isWin = rec.status === 'WIN';
                const isLoss = rec.status === 'LOSS';

                return (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    {/* Period */}
                    <td className="p-3 text-slate-200 font-bold">
                      #{rec.period.slice(-8)}
                    </td>

                    {/* Forecast */}
                    <td className="p-3">
                      <span
                        className={`font-black ${
                          rec.forecast === 'BIG'
                            ? 'text-emerald-400'
                            : rec.forecast === 'SMALL'
                            ? 'text-blue-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {rec.forecast}
                      </span>
                    </td>

                    {/* Confidence */}
                    <td className="p-3 text-slate-400">
                      {rec.confidence}%
                    </td>

                    {/* Actual Result */}
                    <td className="p-3">
                      {rec.actualNumber !== undefined ? (
                        <span className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-white border border-slate-700">
                            {rec.actualNumber}
                          </span>
                          <span
                            className={`font-bold ${
                              rec.actualBigSmall === 'BIG' ? 'text-emerald-400' : 'text-blue-400'
                            }`}
                          >
                            {rec.actualBigSmall}
                          </span>
                        </span>
                      ) : (
                        <span className="text-amber-400/80 text-[11px] italic">Awaiting API...</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="p-3 text-right">
                      {isPending && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                          <Clock className="w-3 h-3 animate-spin" />
                          <span>PENDING</span>
                        </span>
                      )}
                      {isWin && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>WIN</span>
                        </span>
                      )}
                      {isLoss && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950/80 text-red-400 border border-red-500/30 text-[10px] font-bold">
                          <XCircle className="w-3 h-3 text-red-400" />
                          <span>LOSS</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
