import React, { useState } from 'react';
import {
  BarChart2,
  PieChart,
  Grid,
  TrendingUp,
  Flame,
  Snowflake,
  ChevronDown,
  ChevronUp,
  Award,
  Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { useApp } from '../context/AppContext';
import { AnalyticsEngine } from '../services/analyticsEngine';

export const AnalyticsDashboard: React.FC = () => {
  const { history, performance, forecastRecords, settings } = useApp();

  const [expandedSection, setExpandedSection] = useState<{
    trend: boolean;
    numbers: boolean;
    transition: boolean;
    streaks: boolean;
    performance: boolean;
  }>({
    trend: true,
    numbers: true,
    transition: true,
    streaks: true,
    performance: true
  });

  const toggleSection = (key: keyof typeof expandedSection) => {
    setExpandedSection(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const freqStats = AnalyticsEngine.calculateFrequencyStats(history);
  const numberStats = AnalyticsEngine.calculateNumberStats(history);
  const streakStats = AnalyticsEngine.calculateStreakStats(history);
  const transStats = AnalyticsEngine.calculateTransitionMatrix(history);

  // Prepare chart data for Number Frequency
  const numberChartData = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => ({
    number: `No. ${num}`,
    count: numberStats.frequencies[num] || 0,
    isBig: num >= 5
  }));

  // Prepare chart data for Trend Area Chart (chronological)
  const trendChartData = [...history].reverse().slice(-20).map((h, i) => ({
    index: i + 1,
    period: `#${h.period.slice(-4)}`,
    number: h.number,
    isBig: h.bigSmall === 'BIG' ? 1 : 0,
    isSmall: h.bigSmall === 'SMALL' ? 1 : 0
  }));

  // Prepare chart data for Performance & Confidence
  const perfChartData = [...forecastRecords]
    .filter(f => f.status === 'WIN' || f.status === 'LOSS')
    .reverse()
    .slice(-15)
    .map((f, i) => ({
      index: i + 1,
      period: `#${f.period.slice(-4)}`,
      confidence: f.confidence,
      win: f.status === 'WIN' ? 100 : 0
    }));

  return (
    <div className="space-y-6">
      {/* PERFORMANCE SUMMARY CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Win Rate */}
        <div className="p-4 rounded-2xl bg-[#0F111A]/90 border border-slate-800/90 backdrop-blur-md space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">WIN RATE</span>
          <div className="text-2xl font-black font-mono text-emerald-400">
            {performance.winRate}%
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            {performance.wins} W / {performance.losses} L
          </span>
        </div>

        {/* Current Streak */}
        <div className="p-4 rounded-2xl bg-[#0F111A]/90 border border-slate-800/90 backdrop-blur-md space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">ACTIVE WIN STREAK</span>
          <div className="text-2xl font-black font-mono text-cyan-300">
            {performance.currentWinStreak}x
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            Best Streak: {performance.bestWinStreak}x
          </span>
        </div>

        {/* Total Forecasts */}
        <div className="p-4 rounded-2xl bg-[#0F111A]/90 border border-slate-800/90 backdrop-blur-md space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">TOTAL FORECASTS</span>
          <div className="text-2xl font-black font-mono text-white">
            {performance.totalForecasts}
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            {performance.pending} Pending
          </span>
        </div>

        {/* Rolling 10 Accuracy */}
        <div className="p-4 rounded-2xl bg-[#0F111A]/90 border border-slate-800/90 backdrop-blur-md space-y-1">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">LAST 10 ACCURACY</span>
          <div className="text-2xl font-black font-mono text-purple-400">
            {performance.rollingAccuracy.last10}%
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            Rolling Window
          </span>
        </div>
      </div>

      {/* TREND CHART SECTION */}
      {settings.chartEnabled && (
        <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
          <button
            onClick={() => toggleSection('trend')}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
                LIVE RESULT & CONFIDENCE TREND
              </h3>
            </div>
            {expandedSection.trend ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>

          {expandedSection.trend && (
            <div className="space-y-6 pt-2">
              {/* Number Draw Area Chart */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-slate-400">Recent Number Draw Sequence (0-9)</span>
                <div className="h-48 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendChartData}>
                      <defs>
                        <linearGradient id="numGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00F2FE" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#00F2FE" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="period" stroke="#64748B" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 9]} stroke="#64748B" tick={{ fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#090A0F', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                      />
                      <Area type="monotone" dataKey="number" stroke="#00F2FE" strokeWidth={2} fillOpacity={1} fill="url(#numGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Confidence Trend Line Chart */}
              {perfChartData.length > 0 && (
                <div className="space-y-1 border-t border-slate-800/80 pt-4">
                  <span className="text-[11px] font-mono text-slate-400">Confidence Calibration History</span>
                  <div className="h-44 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={perfChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                        <XAxis dataKey="period" stroke="#64748B" tick={{ fontSize: 10 }} />
                        <YAxis domain={[40, 100]} stroke="#64748B" tick={{ fontSize: 10 }} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#090A0F', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                        />
                        <Line type="monotone" dataKey="confidence" stroke="#9D4EDD" strokeWidth={2} dot={{ fill: '#9D4EDD' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* NUMBER ANALYSIS SECTION */}
      <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
        <button
          onClick={() => toggleSection('numbers')}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Grid className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              NUMBER ANALYSIS (0 - 9)
            </h3>
          </div>
          {expandedSection.numbers ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {expandedSection.numbers && (
          <div className="space-y-4 pt-2">
            {/* Hottest & Coldest Highlights */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-r from-orange-950/40 to-[#131622] border border-orange-500/30 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">HOTTEST NUMBER</span>
                  <div className="text-lg font-black font-mono text-orange-300">
                    No. {numberStats.hottestNumber} ({numberStats.frequencies[numberStats.hottestNumber]}x)
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-950/40 to-[#131622] border border-blue-500/30 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <Snowflake className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">COLDEST NUMBER</span>
                  <div className="text-lg font-black font-mono text-blue-300">
                    No. {numberStats.coldestNumber} ({numberStats.frequencies[numberStats.coldestNumber]}x)
                  </div>
                </div>
              </div>
            </div>

            {/* Number Bar Chart */}
            <div className="h-44 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={numberChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="number" stroke="#64748B" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#64748B" tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090A0F', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                  />
                  <Bar dataKey="count" fill="#00F2FE" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Grid heatmap of missing gaps */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
              <span className="text-[11px] font-mono text-slate-400">Missing Gap Count (Periods Since Last Drawn)</span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 font-mono text-xs">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => {
                  const gap = numberStats.missingGaps[num];
                  const gapText = gap === 999 ? '99+' : gap;
                  return (
                    <div
                      key={num}
                      className="p-2 rounded-lg bg-[#131622] border border-slate-800 text-center space-y-0.5"
                    >
                      <span className={`font-black ${num >= 5 ? 'text-emerald-400' : 'text-blue-400'}`}>
                        {num}
                      </span>
                      <div className="text-[10px] text-slate-400">{gapText}p</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TRANSITION MATRIX SECTION */}
      <div className="bg-[#0F111A]/90 border border-slate-800/90 rounded-2xl p-4 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
        <button
          onClick={() => toggleSection('transition')}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              TRANSITION MATRIX PROBABILITIES
            </h3>
          </div>
          {expandedSection.transition ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {expandedSection.transition && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3.5 rounded-xl bg-[#131622] border border-slate-800 space-y-2">
                <span className="text-slate-400 text-[11px]">AFTER BIG DRAW</span>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-400 font-bold">P(BIG | BIG):</span>
                    <span className="text-white">{(transStats.pBigGivenBig * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-400 font-bold">P(SMALL | BIG):</span>
                    <span className="text-white">{(transStats.pSmallGivenBig * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#131622] border border-slate-800 space-y-2">
                <span className="text-slate-400 text-[11px]">AFTER SMALL DRAW</span>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-400 font-bold">P(BIG | SMALL):</span>
                    <span className="text-white">{(transStats.pBigGivenSmall * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-blue-400 font-bold">P(SMALL | SMALL):</span>
                    <span className="text-white">{(transStats.pSmallGivenSmall * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
