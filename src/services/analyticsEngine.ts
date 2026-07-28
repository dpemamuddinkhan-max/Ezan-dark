import {
  WinGoResult,
  BigSmall,
  FrequencyStats,
  StreakStats,
  TransitionMatrixStats,
  PatternStats,
  NumberStats
} from '../types/wingo';

export class AnalyticsEngine {

  /**
   * Calculate Frequency Statistics across multiple sample windows
   */
  public static calculateFrequencyStats(history: WinGoResult[]): FrequencyStats {
    if (history.length === 0) {
      return {
        bigCount: 0,
        smallCount: 0,
        bigPercentage: 50,
        smallPercentage: 50,
        recentDist: {
          w5: { big: 0, small: 0 },
          w10: { big: 0, small: 0 },
          w20: { big: 0, small: 0 },
          w30: { big: 0, small: 0 },
          w50: { big: 0, small: 0 },
          w100: { big: 0, small: 0 }
        }
      };
    }

    let bigTotal = 0;
    let smallTotal = 0;

    history.forEach(item => {
      if (item.bigSmall === 'BIG') bigTotal++;
      else if (item.bigSmall === 'SMALL') smallTotal++;
    });

    const total = bigTotal + smallTotal || 1;
    const bigPct = Math.round((bigTotal / total) * 100);
    const smallPct = 100 - bigPct;

    const countWindow = (windowSize: number) => {
      const slice = history.slice(0, windowSize);
      let b = 0, s = 0;
      slice.forEach(item => {
        if (item.bigSmall === 'BIG') b++;
        if (item.bigSmall === 'SMALL') s++;
      });
      return { big: b, small: s };
    };

    return {
      bigCount: bigTotal,
      smallCount: smallTotal,
      bigPercentage: bigPct,
      smallPercentage: smallPct,
      recentDist: {
        w5: countWindow(5),
        w10: countWindow(10),
        w20: countWindow(20),
        w30: countWindow(30),
        w50: countWindow(50),
        w100: countWindow(100)
      }
    };
  }

  /**
   * Calculate Streak Statistics
   */
  public static calculateStreakStats(history: WinGoResult[]): StreakStats {
    if (history.length === 0) {
      return {
        currentStreakType: 'NONE',
        currentStreakCount: 0,
        longestBigStreak: 0,
        longestSmallStreak: 0,
        avgStreakLength: 0,
        sequenceTypes: { BBBB: 0, SSSS: 0, BBSS: 0, SSBB: 0, BSBS: 0, SBSB: 0 }
      };
    }

    // Chronological order (oldest first for forward analysis)
    const chrono = [...history].reverse();

    let currentStreakType: BigSmall | 'NONE' = 'NONE';
    let currentStreakCount = 0;
    let maxBigStreak = 0;
    let maxSmallStreak = 0;

    const streaks: number[] = [];
    let activeType: BigSmall | null = null;
    let activeLen = 0;

    chrono.forEach(item => {
      if (item.bigSmall === activeType) {
        activeLen++;
      } else {
        if (activeType !== null) {
          streaks.push(activeLen);
          if (activeType === 'BIG') maxBigStreak = Math.max(maxBigStreak, activeLen);
          if (activeType === 'SMALL') maxSmallStreak = Math.max(maxSmallStreak, activeLen);
        }
        activeType = item.bigSmall;
        activeLen = 1;
      }
    });

    if (activeType !== null) {
      streaks.push(activeLen);
      if (activeType === 'BIG') maxBigStreak = Math.max(maxBigStreak, activeLen);
      if (activeType === 'SMALL') maxSmallStreak = Math.max(maxSmallStreak, activeLen);
    }

    // Most recent streak from original history[0]
    if (history.length > 0) {
      currentStreakType = history[0].bigSmall;
      currentStreakCount = 1;
      for (let i = 1; i < history.length; i++) {
        if (history[i].bigSmall === currentStreakType) {
          currentStreakCount++;
        } else {
          break;
        }
      }
    }

    const totalStreakSum = streaks.reduce((a, b) => a + b, 0);
    const avgLen = streaks.length > 0 ? parseFloat((totalStreakSum / streaks.length).toFixed(1)) : 0;

    // Detect specific 4-step sequence occurrences in recent history
    const seqStr = history.slice(0, 30).map(x => x.bigSmall === 'BIG' ? 'B' : 'S').reverse().join('');
    
    const countSeq = (sub: string) => {
      let count = 0;
      for (let i = 0; i <= seqStr.length - sub.length; i++) {
        if (seqStr.substring(i, i + sub.length) === sub) count++;
      }
      return count;
    };

    return {
      currentStreakType,
      currentStreakCount,
      longestBigStreak: maxBigStreak,
      longestSmallStreak: maxSmallStreak,
      avgStreakLength: avgLen,
      sequenceTypes: {
        BBBB: countSeq('BBBB'),
        SSSS: countSeq('SSSS'),
        BBSS: countSeq('BBSS'),
        SSBB: countSeq('SSBB'),
        BSBS: countSeq('BSBS'),
        SBSB: countSeq('SBSB')
      }
    };
  }

  /**
   * Calculate First-Order and Second-Order Transition Matrix Probabilities
   */
  public static calculateTransitionMatrix(history: WinGoResult[]): TransitionMatrixStats {
    if (history.length < 2) {
      return {
        pBigGivenBig: 0.5,
        pSmallGivenBig: 0.5,
        pBigGivenSmall: 0.5,
        pSmallGivenSmall: 0.5,
        twoStepTransitions: {}
      };
    }

    // Chronological order
    const chrono = [...history].reverse();

    let bb = 0, sb = 0; // After Big -> Big vs Small
    let bs = 0, ss = 0; // After Small -> Big vs Small

    const twoStep: Record<string, { bigCount: number; smallCount: number; total: number }> = {
      'BB': { bigCount: 0, smallCount: 0, total: 0 },
      'BS': { bigCount: 0, smallCount: 0, total: 0 },
      'SB': { bigCount: 0, smallCount: 0, total: 0 },
      'SS': { bigCount: 0, smallCount: 0, total: 0 }
    };

    for (let i = 0; i < chrono.length - 1; i++) {
      const prev = chrono[i].bigSmall;
      const curr = chrono[i + 1].bigSmall;

      if (prev === 'BIG') {
        if (curr === 'BIG') bb++;
        else sb++;
      } else if (prev === 'SMALL') {
        if (curr === 'BIG') bs++;
        else ss++;
      }

      if (i < chrono.length - 2) {
        const p1 = chrono[i].bigSmall === 'BIG' ? 'B' : 'S';
        const p2 = chrono[i + 1].bigSmall === 'BIG' ? 'B' : 'S';
        const next = chrono[i + 2].bigSmall;
        const key = `${p1}${p2}`;

        if (twoStep[key]) {
          twoStep[key].total++;
          if (next === 'BIG') twoStep[key].bigCount++;
          else twoStep[key].smallCount++;
        }
      }
    }

    const totalAfterBig = bb + sb || 1;
    const totalAfterSmall = bs + ss || 1;

    return {
      pBigGivenBig: parseFloat((bb / totalAfterBig).toFixed(2)),
      pSmallGivenBig: parseFloat((sb / totalAfterBig).toFixed(2)),
      pBigGivenSmall: parseFloat((bs / totalAfterSmall).toFixed(2)),
      pSmallGivenSmall: parseFloat((ss / totalAfterSmall).toFixed(2)),
      twoStepTransitions: twoStep
    };
  }

  /**
   * Pattern Engine: Detect active pattern and generate statistical descriptions
   */
  public static calculatePatternStats(history: WinGoResult[]): PatternStats {
    if (history.length < 5) {
      return {
        currentPatternName: 'INSUFFICIENT DATA',
        patternStrength: 0,
        patternSampleSize: history.length,
        last10Sequence: history.map(h => h.bigSmall),
        dominantRecentSide: 'EQUAL',
        transitionBias: 'BALANCED',
        nowExplanation: 'Collecting initial result data...',
        historyExplanation: 'More history periods required for statistical pattern recognition.'
      };
    }

    const last10 = history.slice(0, 10).map(x => x.bigSmall);
    const seq10Str = last10.map(x => x === 'BIG' ? 'B' : 'S').join(''); // newest first

    let patternName = 'BALANCED REPEATS';
    let strength = 50;

    const streakStats = this.calculateStreakStats(history);
    const currentStreak = streakStats.currentStreakCount;
    const currentType = streakStats.currentStreakType;

    if (currentStreak >= 4) {
      patternName = `${currentType} LONG STREAK (${currentStreak})`;
      strength = Math.min(95, 60 + currentStreak * 7);
    } else if (seq10Str.startsWith('BSBS') || seq10Str.startsWith('SBSB')) {
      patternName = 'ALTERNATING ZIG-ZAG';
      strength = 82;
    } else if (seq10Str.startsWith('BBSS') || seq10Str.startsWith('SSBB')) {
      patternName = 'DOUBLE REPEAT CYCLE';
      strength = 78;
    } else if (seq10Str.startsWith('BBS') || seq10Str.startsWith('SSB')) {
      patternName = 'PAIRED REVERSAL';
      strength = 70;
    } else if (currentStreak === 3) {
      patternName = `${currentType} TRIPLE CLUSTER`;
      strength = 75;
    } else {
      patternName = 'SHORT STREAK ROTATION';
      strength = 58;
    }

    // Count big vs small in last 10
    const b10Count = last10.filter(x => x === 'BIG').length;
    const s10Count = 10 - b10Count;

    let dominantSide: BigSmall | 'EQUAL' = 'EQUAL';
    if (b10Count > s10Count + 1) dominantSide = 'BIG';
    else if (s10Count > b10Count + 1) dominantSide = 'SMALL';

    // Transition bias
    const trans = this.calculateTransitionMatrix(history);
    let transitionBias: BigSmall | 'BALANCED' = 'BALANCED';
    if (currentType === 'BIG') {
      if (trans.pBigGivenBig > 0.58) transitionBias = 'BIG';
      else if (trans.pSmallGivenBig > 0.58) transitionBias = 'SMALL';
    } else if (currentType === 'SMALL') {
      if (trans.pBigGivenSmall > 0.58) transitionBias = 'BIG';
      else if (trans.pSmallGivenSmall > 0.58) transitionBias = 'SMALL';
    }

    const recentSeqDisplay = last10.slice(0, 6).map(x => x === 'BIG' ? 'B' : 'S').reverse().join(' ');

    const nowExp = `Recent results show ${patternName.toLowerCase()} with sequence [${recentSeqDisplay}]. ${dominantSide !== 'EQUAL' ? `${dominantSide} is currently dominant (${Math.max(b10Count, s10Count)}/10).` : 'Big and Small are currently balanced.'}`;

    // Calculate historical matches for similar 3-step sequence
    const sub3 = seq10Str.substring(0, 3); // newest 3
    let matchCount = 0;
    let followBigCount = 0;

    const fullSeqStr = history.map(x => x.bigSmall === 'BIG' ? 'B' : 'S').reverse().join('');
    for (let i = 0; i <= fullSeqStr.length - 4; i++) {
      if (fullSeqStr.substring(i, i + 3) === sub3.split('').reverse().join('')) {
        matchCount++;
        if (fullSeqStr[i + 3] === 'B') followBigCount++;
      }
    }

    const followBigPct = matchCount > 0 ? Math.round((followBigCount / matchCount) * 100) : 50;
    const historyExp = matchCount >= 3
      ? `Across ${matchCount} historical matches of sequence (${sub3}), BIG followed ${followBigPct}% of the time.`
      : `Broad historical trend exhibits ${transitionBias !== 'BALANCED' ? transitionBias : 'equal'} continuation bias.`;

    return {
      currentPatternName: patternName,
      patternStrength: strength,
      patternSampleSize: history.length,
      last10Sequence: last10,
      dominantRecentSide: dominantSide,
      transitionBias,
      nowExplanation: nowExp,
      historyExplanation: historyExp
    };
  }

  /**
   * Number Analysis: 0-9 frequencies, gaps, and hottest/coldest
   */
  public static calculateNumberStats(history: WinGoResult[]): NumberStats {
    const freqs: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    const missingGaps: Record<number, number> = { 0: 999, 1: 999, 2: 999, 3: 999, 4: 999, 5: 999, 6: 999, 7: 999, 8: 999, 9: 999 };

    history.forEach((item, index) => {
      if (freqs[item.number] !== undefined) {
        freqs[item.number]++;
        if (missingGaps[item.number] === 999) {
          missingGaps[item.number] = index;
        }
      }
    });

    let hottest = 0;
    let coldest = 0;
    let maxCount = -1;
    let minCount = 999999;

    for (let i = 0; i <= 9; i++) {
      if (freqs[i] > maxCount) {
        maxCount = freqs[i];
        hottest = i;
      }
      if (freqs[i] < minCount) {
        minCount = freqs[i];
        coldest = i;
      }
    }

    let smallTotal = 0;
    let bigTotal = 0;
    for (let i = 0; i <= 4; i++) smallTotal += freqs[i];
    for (let i = 5; i <= 9; i++) bigTotal += freqs[i];

    return {
      frequencies: freqs,
      hottestNumber: hottest,
      coldestNumber: coldest,
      missingGaps,
      numberToBigSmall: { smallTotal, bigTotal }
    };
  }
}
