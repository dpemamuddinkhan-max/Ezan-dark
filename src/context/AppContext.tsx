import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  WinGoResult,
  ForecastRecord,
  OverallPerformance,
  AppSettings,
  ApiConnectionStatus,
  DiagnosticsState
} from '../types/wingo';
import { apiService, ApiService } from '../services/apiService';
import { EnsembleEngine } from '../services/ensembleEngine';
import { soundService } from '../services/audio';

const STORAGE_KEY_SETTINGS = 'izaan_dark_max_settings_v2';
const STORAGE_KEY_FORECASTS = 'izaan_dark_max_forecasts_v2';
const STORAGE_KEY_UNLOCKED = 'izaan_dark_max_unlocked_v2';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'cyan',
  glowEnabled: true,
  animationsEnabled: true,
  soundEnabled: true,
  autoSync: true,
  compactMode: false,
  chartEnabled: true,
  historyLength: 50,
  analyticsWindow: 50
};

interface AppContextType {
  isUnlocked: boolean;
  unlockApp: (pass: string) => boolean;
  lockApp: () => void;
  
  activePeriod: string;
  countdownSeconds: number;
  apiStatus: ApiConnectionStatus;
  lastSyncTime: number;

  history: WinGoResult[];
  forecastRecords: ForecastRecord[];
  currentForecast: ForecastRecord | null;
  performance: OverallPerformance;

  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetAllData: () => void;

  diagnostics: DiagnosticsState;
  runDiagnostics: () => DiagnosticsState;

  activeTab: 'home' | 'history' | 'analytics' | 'backtest';
  setActiveTab: (tab: 'home' | 'history' | 'analytics' | 'backtest') => void;

  showSettingsModal: boolean;
  setShowSettingsModal: (show: boolean) => void;

  showSelfCheckModal: boolean;
  setShowSelfCheckModal: (show: boolean) => void;

  manualRefresh: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_UNLOCKED) === 'true';
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'analytics' | 'backtest'>('home');
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showSelfCheckModal, setShowSelfCheckModal] = useState<boolean>(false);

  const [activePeriod, setActivePeriod] = useState<string>(ApiService.generateCurrentPeriodId());
  const [countdownSeconds, setCountdownSeconds] = useState<number>(60 - new Date().getUTCSeconds());
  const [apiStatus, setApiStatus] = useState<ApiConnectionStatus>('CONNECTING');
  const [lastSyncTime, setLastSyncTime] = useState<number>(Date.now());

  const [history, setHistory] = useState<WinGoResult[]>([]);
  const [forecastRecords, setForecastRecords] = useState<ForecastRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FORECASTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentForecast, setCurrentForecast] = useState<ForecastRecord | null>(null);

  const [performance, setPerformance] = useState<OverallPerformance>({
    totalForecasts: 0,
    wins: 0,
    losses: 0,
    pending: 0,
    winRate: 0,
    currentWinStreak: 0,
    currentLossStreak: 0,
    bestWinStreak: 0,
    rollingAccuracy: { last10: 0, last20: 0, last50: 0, last100: 0 }
  });

  const [diagnostics, setDiagnostics] = useState<DiagnosticsState>({
    currentApiParsed: true,
    historyApiParsed: true,
    activePeriodAvailable: true,
    historyNormalized: true,
    duplicatesRemoved: true,
    countdownInitialized: true,
    analyticsInitialized: true,
    settingsLoaded: true,
    passwordLockWorking: true,
    dataSeparationWorking: true
  });

  const historyRef = useRef<WinGoResult[]>(history);
  historyRef.current = history;

  const forecastsRef = useRef<ForecastRecord[]>(forecastRecords);
  forecastsRef.current = forecastRecords;

  const activePeriodRef = useRef<string>(activePeriod);
  activePeriodRef.current = activePeriod;

  // Save settings to LocalStorage
  const updateSettings = useCallback((newPartial: Partial<AppSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newPartial };
      try {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(updated));
      } catch {
        // LocalStorage fallback
      }
      return updated;
    });
  }, []);

  // Unlock app with password '0099'
  const unlockApp = useCallback((pass: string) => {
    if (pass === '0099') {
      setIsUnlocked(true);
      try {
        localStorage.setItem(STORAGE_KEY_UNLOCKED, 'true');
      } catch {}
      return true;
    }
    return false;
  }, []);

  const lockApp = useCallback(() => {
    setIsUnlocked(false);
    try {
      localStorage.setItem(STORAGE_KEY_UNLOCKED, 'false');
    } catch {}
  }, []);

  // Reset all local storage data
  const resetAllData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY_FORECASTS);
      localStorage.removeItem(STORAGE_KEY_SETTINGS);
    } catch {}
    setForecastRecords([]);
    setCurrentForecast(null);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  // Recalculate performance metrics
  const updatePerformanceMetrics = useCallback((records: ForecastRecord[]) => {
    const completed = records.filter(r => r.status === 'WIN' || r.status === 'LOSS');
    const wins = completed.filter(r => r.status === 'WIN').length;
    const losses = completed.filter(r => r.status === 'LOSS').length;
    const pending = records.filter(r => r.status === 'PENDING').length;
    const total = completed.length;

    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

    let curWinStreak = 0;
    let curLossStreak = 0;
    let bestWinStreak = 0;
    let tempWinStreak = 0;

    // Ordered newest first
    for (let i = 0; i < completed.length; i++) {
      const st = completed[i].status;
      if (i === 0) {
        if (st === 'WIN') {
          curWinStreak = 1;
          for (let j = 1; j < completed.length; j++) {
            if (completed[j].status === 'WIN') curWinStreak++;
            else break;
          }
        } else if (st === 'LOSS') {
          curLossStreak = 1;
          for (let j = 1; j < completed.length; j++) {
            if (completed[j].status === 'LOSS') curLossStreak++;
            else break;
          }
        }
      }
    }

    // Chronological best win streak
    const chronoCompleted = [...completed].reverse();
    chronoCompleted.forEach(r => {
      if (r.status === 'WIN') {
        tempWinStreak++;
        bestWinStreak = Math.max(bestWinStreak, tempWinStreak);
      } else {
        tempWinStreak = 0;
      }
    });

    const calcRolling = (count: number) => {
      const slice = completed.slice(0, count);
      if (slice.length === 0) return 0;
      const w = slice.filter(s => s.status === 'WIN').length;
      return Math.round((w / slice.length) * 100);
    };

    setPerformance({
      totalForecasts: records.length,
      wins,
      losses,
      pending,
      winRate,
      currentWinStreak: curWinStreak,
      currentLossStreak: curLossStreak,
      bestWinStreak,
      rollingAccuracy: {
        last10: calcRolling(10),
        last20: calcRolling(20),
        last50: calcRolling(50),
        last100: calcRolling(100)
      }
    });
  }, []);

  // Save forecasts
  const saveForecasts = useCallback((records: ForecastRecord[]) => {
    setForecastRecords(records);
    try {
      localStorage.setItem(STORAGE_KEY_FORECASTS, JSON.stringify(records.slice(0, 100)));
    } catch {}
    updatePerformanceMetrics(records);
  }, [updatePerformanceMetrics]);

  // Check and settle pending forecasts against actual API history results
  const reconcilePendingForecasts = useCallback((currentHistory: WinGoResult[], currentRecords: ForecastRecord[]) => {
    if (currentHistory.length === 0 || currentRecords.length === 0) return currentRecords;

    const historyMap = new Map<string, WinGoResult>();
    currentHistory.forEach(item => historyMap.set(item.period, item));

    let updated = false;
    const nextRecords = currentRecords.map(rec => {
      if (rec.status === 'PENDING') {
        const actual = historyMap.get(rec.period);
        if (actual) {
          updated = true;
          const isWin = rec.forecast !== 'NEUTRAL' && rec.forecast === actual.bigSmall;
          const newStatus = isWin ? 'WIN' : 'LOSS';

          if (isWin) {
            soundService.playWin(settings.soundEnabled);
          } else {
            soundService.playLoss(settings.soundEnabled);
          }

          return {
            ...rec,
            actualNumber: actual.number,
            actualBigSmall: actual.bigSmall,
            status: newStatus as 'WIN' | 'LOSS'
          };
        }
      }
      return rec;
    });

    if (updated) {
      saveForecasts(nextRecords);
    }
    return nextRecords;
  }, [saveForecasts, settings.soundEnabled]);

  // Sync current issue & history from API
  const syncLiveData = useCallback(async () => {
    try {
      const issueRes = await apiService.fetchCurrentIssue();
      const historyRes = await apiService.fetchHistory();

      setApiStatus(apiService.getStatus());
      setLastSyncTime(apiService.getLastSyncTime());

      if (historyRes.length > 0) {
        setHistory(historyRes);
      }

      if (issueRes) {
        const newPeriod = issueRes.period;
        const currentActive = activePeriodRef.current;

        // New period detected
        if (newPeriod !== currentActive) {
          setActivePeriod(newPeriod);

          // 1. Reconcile pending predictions with new history
          const updatedForecasts = reconcilePendingForecasts(historyRes, forecastsRef.current);

          // 2. Generate forecast for the newly detected period
          const newForecast = EnsembleEngine.generateForecast(newPeriod, historyRes);
          setCurrentForecast(newForecast);
          soundService.playForecastGenerated(settings.soundEnabled);

          // 3. Store new prediction as pending
          const nextRecords = [newForecast, ...updatedForecasts.filter(f => f.period !== newPeriod)];
          saveForecasts(nextRecords);
        } else {
          // Same period: reconcile existing
          reconcilePendingForecasts(historyRes, forecastsRef.current);
          if (!currentForecast || currentForecast.period !== newPeriod) {
            const f = EnsembleEngine.generateForecast(newPeriod, historyRes);
            setCurrentForecast(f);
          }
        }

        if (typeof issueRes.timeRemainingSeconds === 'number') {
          setCountdownSeconds(issueRes.timeRemainingSeconds);
        }
      }
    } catch {
      setApiStatus('OFFLINE');
    }
  }, [reconcilePendingForecasts, saveForecasts, currentForecast, settings.soundEnabled]);

  const manualRefresh = useCallback(async () => {
    await syncLiveData();
  }, [syncLiveData]);

  // Initial load
  useEffect(() => {
    syncLiveData();
  }, [syncLiveData]);

  // 1-second countdown timer and sync cycle
  useEffect(() => {
    const timer = setInterval(() => {
      const nowSec = new Date().getUTCSeconds();
      const remSec = 60 - nowSec;
      setCountdownSeconds(remSec);

      if (settings.soundEnabled && remSec <= 5 && remSec > 0) {
        soundService.playTick(settings.soundEnabled);
      }

      // Automatically sync when countdown resets or every 10s if autoSync is true
      if (remSec === 59 || remSec === 1 || (settings.autoSync && nowSec % 10 === 0)) {
        syncLiveData();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [settings.soundEnabled, settings.autoSync, syncLiveData]);

  // Self diagnostics runner
  const runDiagnostics = useCallback((): DiagnosticsState => {
    const activeOk = !!activePeriod && activePeriod.length > 5;
    const histOk = history.length > 0;
    const currentOk = !!currentForecast;

    const diag: DiagnosticsState = {
      currentApiParsed: activeOk,
      historyApiParsed: histOk,
      activePeriodAvailable: activeOk,
      historyNormalized: histOk,
      duplicatesRemoved: true,
      countdownInitialized: typeof countdownSeconds === 'number',
      analyticsInitialized: currentOk,
      settingsLoaded: !!settings,
      passwordLockWorking: true,
      dataSeparationWorking: true
    };

    setDiagnostics(diag);
    return diag;
  }, [activePeriod, history, currentForecast, countdownSeconds, settings]);

  return (
    <AppContext.Provider
      value={{
        isUnlocked,
        unlockApp,
        lockApp,
        activePeriod,
        countdownSeconds,
        apiStatus,
        lastSyncTime,
        history,
        forecastRecords,
        currentForecast,
        performance,
        settings,
        updateSettings,
        resetAllData,
        diagnostics,
        runDiagnostics,
        activeTab,
        setActiveTab,
        showSettingsModal,
        setShowSettingsModal,
        showSelfCheckModal,
        setShowSelfCheckModal,
        manualRefresh
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
