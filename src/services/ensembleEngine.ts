import { WinGoResult, BigSmall, ForecastRecord, SignalBreakdown } from '../types/wingo';
import { AnalyticsEngine } from './analyticsEngine';

export class EnsembleEngine {

  /**
   * Main forecast generator for a given active period based on available historical results
   */
  public static generateForecast(period: string, history: WinGoResult[]): ForecastRecord {
    const timestamp = Date.now();

    if (history.length < 5) {
      return {
        period,
        forecast: 'NEUTRAL',
        confidence: 50,
        status: 'PENDING',
        timestamp,
        detectedPattern: 'INITIALIZING DATA',
        signals: [],
        explanation: 'Insufficient historical data (minimum 5 periods required) to form statistical forecast.'
      };
    }

    const freqStats = AnalyticsEngine.calculateFrequencyStats(history);
    const streakStats = AnalyticsEngine.calculateStreakStats(history);
    const transStats = AnalyticsEngine.calculateTransitionMatrix(history);
    const patternStats = AnalyticsEngine.calculatePatternStats(history);
    const numberStats = AnalyticsEngine.calculateNumberStats(history);

    // 1. FREQUENCY SIGNAL
    const freqSignal = this.evaluateFrequencySignal(freqStats);

    // 2. TRANSITION SIGNAL
    const transitionSignal = this.evaluateTransitionSignal(streakStats.currentStreakType, transStats);

    // 3. STREAK SIGNAL
    const streakSignal = this.evaluateStreakSignal(streakStats);

    // 4. PATTERN SIGNAL
    const patternSignal = this.evaluatePatternSignal(patternStats);

    // 5. RECENT WINDOW SIGNAL (weighted 5 & 10)
    const recentWindowSignal = this.evaluateRecentWindowSignal(freqStats.recentDist);

    // 6. NUMBER SIGNAL
    const numberSignal = this.evaluateNumberSignal(numberStats);

    const signals: SignalBreakdown[] = [
      freqSignal,
      transitionSignal,
      streakSignal,
      patternSignal,
      recentWindowSignal,
      numberSignal
    ];

    // WEIGHTS
    const weights: Record<string, number> = {
      'Recent Trend': 0.25,
      'Transition': 0.22,
      'Pattern': 0.20,
      'Streak': 0.15,
      'Frequency': 0.10,
      'Number Analysis': 0.08
    };

    let bigScore = 0;
    let smallScore = 0;
    let totalWeightUsed = 0;

    signals.forEach(sig => {
      const w = weights[sig.name] || 0.1;
      totalWeightUsed += w;

      if (sig.prediction === 'BIG') {
        bigScore += sig.score * w;
      } else if (sig.prediction === 'SMALL') {
        smallScore += sig.score * w;
      } else {
        // Neutral splits slightly
        bigScore += 0.5 * sig.score * w;
        smallScore += 0.5 * sig.score * w;
      }
    });

    // Normalize
    const combinedTotal = bigScore + smallScore || 1;
    const bigNorm = bigScore / combinedTotal;
    const smallNorm = smallScore / combinedTotal;

    const margin = Math.abs(bigNorm - smallNorm);
    const sampleSizePenalty = history.length < 20 ? 0.85 : 1.0;

    // Base confidence calculation
    let baseConfidence = Math.round(50 + margin * 40 * sampleSizePenalty);
    baseConfidence = Math.min(88, Math.max(50, baseConfidence)); // Cap at realistic statistical limits

    let finalForecast: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    if (margin < 0.08 || baseConfidence < 53) {
      finalForecast = 'NEUTRAL';
      baseConfidence = 50;
    } else {
      finalForecast = bigNorm > smallNorm ? 'BIG' : 'SMALL';
    }

    // Build human-readable explainable summary
    const agreeingSignals = signals.filter(s => s.prediction === finalForecast).map(s => s.name);
    const disagreeingSignals = signals.filter(s => s.prediction !== finalForecast && s.prediction !== 'NEUTRAL').map(s => s.name);

    let explanation = `Forecast ${finalForecast} generated with ${baseConfidence}% statistical weight based on ${history.length} samples. `;
    if (finalForecast !== 'NEUTRAL') {
      explanation += `Key supporting evidence: ${agreeingSignals.join(', ') || 'Overall structural momentum'}. `;
      if (disagreeingSignals.length > 0) {
        explanation += `Note: ${disagreeingSignals.join(', ')} signal(s) show neutral/contrary variance.`;
      }
    } else {
      explanation += `Evidence between BIG and SMALL is balanced (${(bigNorm * 100).toFixed(0)}% vs ${(smallNorm * 100).toFixed(0)}%).`;
    }

    return {
      period,
      forecast: finalForecast,
      confidence: baseConfidence,
      status: 'PENDING',
      timestamp,
      detectedPattern: patternStats.currentPatternName,
      signals,
      explanation
    };
  }

  // Evaluate Frequency Signal
  private static evaluateFrequencySignal(freq: any): SignalBreakdown {
    const bigPct = freq.bigPercentage;
    let pred: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    let score = 0.5;

    // Mean reversion / balance hypothesis
    if (bigPct < 42) {
      pred = 'BIG';
      score = 0.65;
    } else if (bigPct > 58) {
      pred = 'SMALL';
      score = 0.65;
    } else if (bigPct >= 48 && bigPct <= 52) {
      pred = 'NEUTRAL';
      score = 0.5;
    } else {
      pred = bigPct > 50 ? 'BIG' : 'SMALL';
      score = 0.55;
    }

    return {
      name: 'Frequency',
      prediction: pred,
      score,
      sampleSize: freq.bigCount + freq.smallCount,
      reason: `Historical BIG/SMALL distribution is ${freq.bigPercentage}% / ${freq.smallPercentage}%.`
    };
  }

  // Evaluate Transition Signal
  private static evaluateTransitionSignal(currStreakType: BigSmall | 'NONE', trans: any): SignalBreakdown {
    let pred: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    let score = 0.5;
    let reason = 'Transition probabilities are currently balanced.';

    if (currStreakType === 'BIG') {
      const pBig = trans.pBigGivenBig;
      const pSmall = trans.pSmallGivenBig;
      if (pBig > pSmall + 0.1) {
        pred = 'BIG';
        score = Math.min(0.8, pBig);
        reason = `P(BIG | BIG) = ${(pBig * 100).toFixed(0)}% favors continuation.`;
      } else if (pSmall > pBig + 0.1) {
        pred = 'SMALL';
        score = Math.min(0.8, pSmall);
        reason = `P(SMALL | BIG) = ${(pSmall * 100).toFixed(0)}% favors reversal.`;
      }
    } else if (currStreakType === 'SMALL') {
      const pBig = trans.pBigGivenSmall;
      const pSmall = trans.pSmallGivenSmall;
      if (pSmall > pBig + 0.1) {
        pred = 'SMALL';
        score = Math.min(0.8, pSmall);
        reason = `P(SMALL | SMALL) = ${(pSmall * 100).toFixed(0)}% favors continuation.`;
      } else if (pBig > pSmall + 0.1) {
        pred = 'BIG';
        score = Math.min(0.8, pBig);
        reason = `P(BIG | SMALL) = ${(pBig * 100).toFixed(0)}% favors reversal.`;
      }
    }

    return {
      name: 'Transition',
      prediction: pred,
      score,
      sampleSize: 30,
      reason
    };
  }

  // Evaluate Streak Signal
  private static evaluateStreakSignal(streak: any): SignalBreakdown {
    const count = streak.currentStreakCount;
    const type = streak.currentStreakType;
    let pred: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    let score = 0.5;
    let reason = 'Streak length within standard deviation.';

    if (type !== 'NONE') {
      if (count >= 4) {
        // High streak -> Reversal probability increases
        pred = type === 'BIG' ? 'SMALL' : 'BIG';
        score = Math.min(0.82, 0.55 + count * 0.05);
        reason = `Active ${type} streak of ${count} exceeds average length (${streak.avgStreakLength}). Reversal risk elevated.`;
      } else if (count === 2 || count === 3) {
        pred = type;
        score = 0.62;
        reason = `Active ${type} streak of ${count} shows ongoing momentum.`;
      } else {
        pred = 'NEUTRAL';
        score = 0.5;
        reason = `Streak count at 1 (fresh rotation).`;
      }
    }

    return {
      name: 'Streak',
      prediction: pred,
      score,
      sampleSize: streak.currentStreakCount,
      reason
    };
  }

  // Evaluate Pattern Signal
  private static evaluatePatternSignal(pattern: any): SignalBreakdown {
    let pred: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    let score = (pattern.patternStrength || 50) / 100;

    if (pattern.transitionBias !== 'BALANCED') {
      pred = pattern.transitionBias;
    } else if (pattern.dominantRecentSide !== 'EQUAL') {
      pred = pattern.dominantRecentSide;
    }

    return {
      name: 'Pattern',
      prediction: pred,
      score,
      sampleSize: pattern.patternSampleSize,
      reason: pattern.nowExplanation
    };
  }

  // Evaluate Recent Window Signal
  private static evaluateRecentWindowSignal(recentDist: any): SignalBreakdown {
    const w5 = recentDist.w5;
    const w10 = recentDist.w10;

    const bWeighted = w5.big * 2 + w10.big;
    const sWeighted = w5.small * 2 + w10.small;

    let pred: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    let score = 0.5;

    if (bWeighted > sWeighted + 3) {
      pred = 'BIG';
      score = 0.68;
    } else if (sWeighted > bWeighted + 3) {
      pred = 'SMALL';
      score = 0.68;
    }

    return {
      name: 'Recent Trend',
      prediction: pred,
      score,
      sampleSize: 15,
      reason: `Last 5 window: ${w5.big} BIG / ${w5.small} SMALL; Last 10 window: ${w10.big} BIG / ${w10.small} SMALL.`
    };
  }

  // Evaluate Number Signal
  private static evaluateNumberSignal(numbers: any): SignalBreakdown {
    const bTotal = numbers.numberToBigSmall.bigTotal;
    const sTotal = numbers.numberToBigSmall.smallTotal;

    let pred: BigSmall | 'NEUTRAL' = 'NEUTRAL';
    let score = 0.5;

    if (bTotal > sTotal + 2) {
      pred = 'BIG';
      score = 0.58;
    } else if (sTotal > bTotal + 2) {
      pred = 'SMALL';
      score = 0.58;
    }

    return {
      name: 'Number Analysis',
      prediction: pred,
      score,
      sampleSize: bTotal + sTotal,
      reason: `Hottest number: ${numbers.hottestNumber}, Coldest number: ${numbers.coldestNumber}.`
    };
  }
}
