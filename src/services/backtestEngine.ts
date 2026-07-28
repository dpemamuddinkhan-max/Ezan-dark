import { WinGoResult, BacktestResult } from '../types/wingo';
import { EnsembleEngine } from './ensembleEngine';

export class BacktestEngine {

  /**
   * Run chronological backtest on historical dataset without look-ahead bias
   */
  public static runBacktest(history: WinGoResult[]): BacktestResult {
    if (history.length < 15) {
      return {
        totalTested: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        patternBreakdown: {},
        confidenceCalibration: {
          highConfWinRate: 0,
          medConfWinRate: 0,
          lowConfWinRate: 0
        }
      };
    }

    // Chronological order (oldest period first)
    const chrono = [...history].reverse();

    let wins = 0;
    let losses = 0;
    let totalTested = 0;

    const patternStats: Record<string, { total: number; wins: number; winRate: number }> = {};

    let highWins = 0, highTotal = 0; // > 70%
    let medWins = 0, medTotal = 0;   // 58 - 70%
    let lowWins = 0, lowTotal = 0;   // < 58%

    // Need at least 10 historical periods before evaluating period N
    for (let i = 10; i < chrono.length; i++) {
      const historicalSub = chrono.slice(0, i).reverse(); // newest first for engine
      const currentItem = chrono[i];

      const forecastRecord = EnsembleEngine.generateForecast(currentItem.period, historicalSub);

      if (forecastRecord.forecast === 'NEUTRAL') {
        continue; // Skip neutral predictions in accuracy backtest
      }

      totalTested++;
      const isWin = forecastRecord.forecast === currentItem.bigSmall;

      if (isWin) wins++;
      else losses++;

      // Pattern breakdown
      const pat = forecastRecord.detectedPattern || 'GENERAL';
      if (!patternStats[pat]) {
        patternStats[pat] = { total: 0, wins: 0, winRate: 0 };
      }
      patternStats[pat].total++;
      if (isWin) patternStats[pat].wins++;

      // Confidence calibration tracking
      const conf = forecastRecord.confidence;
      if (conf >= 70) {
        highTotal++;
        if (isWin) highWins++;
      } else if (conf >= 58) {
        medTotal++;
        if (isWin) medWins++;
      } else {
        lowTotal++;
        if (isWin) lowWins++;
      }
    }

    // Calculate pattern win rates
    Object.keys(patternStats).forEach(p => {
      const stat = patternStats[p];
      stat.winRate = stat.total > 0 ? Math.round((stat.wins / stat.total) * 100) : 0;
    });

    const winRate = totalTested > 0 ? Math.round((wins / totalTested) * 100) : 0;

    return {
      totalTested,
      wins,
      losses,
      winRate,
      patternBreakdown: patternStats,
      confidenceCalibration: {
        highConfWinRate: highTotal > 0 ? Math.round((highWins / highTotal) * 100) : 0,
        medConfWinRate: medTotal > 0 ? Math.round((medWins / medTotal) * 100) : 0,
        lowConfWinRate: lowTotal > 0 ? Math.round((lowWins / lowTotal) * 100) : 0
      }
    };
  }
}
