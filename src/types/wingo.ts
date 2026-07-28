export type BigSmall = 'BIG' | 'SMALL';
export type ForecastStatus = 'WIN' | 'LOSS' | 'PENDING';
export type ApiConnectionStatus = 'LIVE' | 'DEGRADED' | 'OFFLINE' | 'CONNECTING';

export interface WinGoResult {
  period: string;
  number: number;
  bigSmall: BigSmall;
  timestamp: number;
  color?: 'RED' | 'GREEN' | 'VIOLET_RED' | 'VIOLET_GREEN';
}

export interface ForecastRecord {
  period: string;
  forecast: BigSmall | 'NEUTRAL';
  confidence: number; // 0 - 100
  actualNumber?: number;
  actualBigSmall?: BigSmall;
  status: ForecastStatus;
  timestamp: number;
  detectedPattern: string;
  signals: SignalBreakdown[];
  explanation: string;
}

export interface SignalBreakdown {
  name: string;
  prediction: BigSmall | 'NEUTRAL';
  score: number; // 0 - 1
  sampleSize: number;
  reason: string;
}

export interface FrequencyStats {
  bigCount: number;
  smallCount: number;
  bigPercentage: number;
  smallPercentage: number;
  recentDist: {
    w5: { big: number; small: number };
    w10: { big: number; small: number };
    w20: { big: number; small: number };
    w30: { big: number; small: number };
    w50: { big: number; small: number };
    w100: { big: number; small: number };
  };
}

export interface StreakStats {
  currentStreakType: BigSmall | 'NONE';
  currentStreakCount: number;
  longestBigStreak: number;
  longestSmallStreak: number;
  avgStreakLength: number;
  sequenceTypes: {
    BBBB: number;
    SSSS: number;
    BBSS: number;
    SSBB: number;
    BSBS: number;
    SBSB: number;
  };
}

export interface TransitionMatrixStats {
  pBigGivenBig: number; // P(BIG | BIG)
  pSmallGivenBig: number; // P(SMALL | BIG)
  pBigGivenSmall: number; // P(BIG | SMALL)
  pSmallGivenSmall: number; // P(SMALL | SMALL)
  twoStepTransitions: Record<string, { bigCount: number; smallCount: number; total: number }>;
}

export interface PatternStats {
  currentPatternName: string;
  patternStrength: number; // 0 - 100
  patternSampleSize: number;
  last10Sequence: BigSmall[];
  dominantRecentSide: BigSmall | 'EQUAL';
  transitionBias: BigSmall | 'BALANCED';
  nowExplanation: string;
  historyExplanation: string;
}

export interface NumberStats {
  frequencies: Record<number, number>;
  hottestNumber: number;
  coldestNumber: number;
  missingGaps: Record<number, number>;
  numberToBigSmall: {
    smallTotal: number;
    bigTotal: number;
  };
}

export interface OverallPerformance {
  totalForecasts: number;
  wins: number;
  losses: number;
  pending: number;
  winRate: number;
  currentWinStreak: number;
  currentLossStreak: number;
  bestWinStreak: number;
  rollingAccuracy: {
    last10: number;
    last20: number;
    last50: number;
    last100: number;
  };
}

export type ThemeColor = 'cyan' | 'purple' | 'green' | 'orange' | 'blue';

export interface AppSettings {
  theme: ThemeColor;
  glowEnabled: boolean;
  animationsEnabled: boolean;
  soundEnabled: boolean;
  autoSync: boolean;
  compactMode: boolean;
  chartEnabled: boolean;
  historyLength: number; // default 50
  analyticsWindow: number; // default 50
}

export interface DiagnosticsState {
  currentApiParsed: boolean;
  historyApiParsed: boolean;
  activePeriodAvailable: boolean;
  historyNormalized: boolean;
  duplicatesRemoved: boolean;
  countdownInitialized: boolean;
  analyticsInitialized: boolean;
  settingsLoaded: boolean;
  passwordLockWorking: boolean;
  dataSeparationWorking: boolean;
  lastErrorMessage?: string;
}

export interface BacktestResult {
  totalTested: number;
  wins: number;
  losses: number;
  winRate: number;
  patternBreakdown: Record<string, { total: number; wins: number; winRate: number }>;
  confidenceCalibration: {
    highConfWinRate: number; // >70%
    medConfWinRate: number;  // 55-70%
    lowConfWinRate: number;  // <55%
  };
}
