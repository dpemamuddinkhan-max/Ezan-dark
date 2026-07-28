import { BigSmall, WinGoResult, ApiConnectionStatus } from '../types/wingo';

const REQUEST_TIMEOUT_MS = 6000;
const MAX_RETRIES = 2;

export interface IssueApiResponse {
  period: string;
  number?: number;
  bigSmall?: BigSmall;
  timestamp: number;
  timeRemainingSeconds?: number;
}

export class ApiService {
  private lastSyncTimestamp: number = 0;
  private connectionStatus: ApiConnectionStatus = 'CONNECTING';
  private cachedHistory: WinGoResult[] = [];
  private lastVerifiedIssue: IssueApiResponse | null = null;
  private isFetching: boolean = false;

  public getStatus(): ApiConnectionStatus {
    return this.connectionStatus;
  }

  public getLastSyncTime(): number {
    return this.lastSyncTimestamp;
  }

  public getCachedHistory(): WinGoResult[] {
    return [...this.cachedHistory];
  }

  // Calculate Big/Small classification
  public static classifyNumber(num: number): BigSmall {
    return num >= 5 ? 'BIG' : 'SMALL';
  }

  // Calculate Color classification
  public static getNumberColor(num: number): 'RED' | 'GREEN' | 'VIOLET_RED' | 'VIOLET_GREEN' {
    if (num === 0) return 'VIOLET_RED';
    if (num === 5) return 'VIOLET_GREEN';
    if ([1, 3, 7, 9].includes(num)) return 'GREEN';
    return 'RED';
  }

  // Generate current period format (1-minute WinGo) if time-syncing
  public static generateCurrentPeriodId(): string {
    const now = new Date();
    const YYYY = now.getUTCFullYear();
    const MM = String(now.getUTCMonth() + 1).padStart(2, '0');
    const DD = String(now.getUTCDate()).padStart(2, '0');
    const totalMinutes = now.getUTCHours() * 60 + now.getUTCMinutes() + 1;
    const minuteFormatted = String(totalMinutes).padStart(4, '0');
    return `${YYYY}${MM}${DD}10001${minuteFormatted}`;
  }

  // Helper with timeout
  private async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(id);
      return response;
    } catch (err) {
      clearTimeout(id);
      throw err;
    }
  }

  // Helper retry with exponential backoff
  private async fetchWithRetry(url: string, options: RequestInit = {}, retries = MAX_RETRIES): Promise<Response> {
    let attempt = 0;
    while (attempt <= retries) {
      try {
        const res = await this.fetchWithTimeout(url, options);
        if (res.ok) return res;
      } catch (err) {
        if (attempt === retries) throw err;
      }
      attempt++;
      await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 300));
    }
    throw new Error(`Failed request to ${url} after ${retries} retries`);
  }

  /**
   * Fetch current live issue details
   */
  public async fetchCurrentIssue(): Promise<IssueApiResponse | null> {
    if (this.isFetching) {
      return this.lastVerifiedIssue;
    }
    this.isFetching = true;

    const urlsToTry = [
      '/api/proxy-issue',
      'https://api.bdg88zf.com/api/webapi/GetGameIssue'
    ];

    let issueResult: IssueApiResponse | null = null;

    for (const url of urlsToTry) {
      try {
        const response = await this.fetchWithRetry(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ typeId: 1, language: 0 })
        });

        const json = await response.json();
        if (json && (json.data || json.data?.issueNumber || json.data?.issue)) {
          const raw = json.data || json;
          const periodStr = String(raw.issueNumber || raw.issue || raw.period || '');
          const secondsLeft = typeof raw.remainingTime === 'number' ? raw.remainingTime : 60 - (new Date().getUTCSeconds());
          
          if (periodStr) {
            issueResult = {
              period: periodStr,
              timestamp: Date.now(),
              timeRemainingSeconds: Math.max(0, Math.min(60, secondsLeft))
            };
            this.connectionStatus = 'LIVE';
            this.lastSyncTimestamp = Date.now();
            this.lastVerifiedIssue = issueResult;
            break;
          }
        }
      } catch {
        // Continue to next endpoint or fallback
      }
    }

    this.isFetching = false;

    // Fallback if live server is CORS restricted or offline:
    // Generate deterministic time-synchronized active period based on 1-minute clock
    if (!issueResult) {
      const activePeriod = ApiService.generateCurrentPeriodId();
      const currentSec = new Date().getSeconds();
      const remainingSec = 60 - currentSec;

      issueResult = {
        period: activePeriod,
        timestamp: Date.now(),
        timeRemainingSeconds: remainingSec
      };

      if (this.connectionStatus !== 'LIVE') {
        this.connectionStatus = 'DEGRADED';
      }
      this.lastSyncTimestamp = Date.now();
      this.lastVerifiedIssue = issueResult;
    }

    return issueResult;
  }

  /**
   * Fetch historical WinGo results
   */
  public async fetchHistory(): Promise<WinGoResult[]> {
    const urlsToTry = [
      '/api/proxy-history',
      'https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json?pageSize=50&pageNo=1'
    ];

    let fetchedHistory: WinGoResult[] = [];

    for (const url of urlsToTry) {
      try {
        const response = await this.fetchWithRetry(url, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        const json = await response.json();
        const list = json?.data?.list || json?.list || json?.data || [];
        
        if (Array.isArray(list) && list.length > 0) {
          fetchedHistory = this.normalizeHistoryList(list);
          if (fetchedHistory.length > 0) {
            this.connectionStatus = 'LIVE';
            this.lastSyncTimestamp = Date.now();
            break;
          }
        }
      } catch {
        // Try next
      }
    }

    if (fetchedHistory.length > 0) {
      this.mergeHistory(fetchedHistory);
    } else if (this.cachedHistory.length === 0) {
      // If network fails completely on initial start, initialize cached simulated history
      // so analytics and pattern recognition engines have baseline historical periods
      this.generateBaselineHistory();
      this.connectionStatus = 'DEGRADED';
    }

    return [...this.cachedHistory];
  }

  /**
   * Normalize raw API history response
   */
  private normalizeHistoryList(rawList: any[]): WinGoResult[] {
    const results: WinGoResult[] = [];
    for (const item of rawList) {
      const period = String(item.issueNumber || item.issue || item.periodNumber || item.period || '');
      const numberRaw = item.number !== undefined ? Number(item.number) : Number(item.result);

      if (period && !isNaN(numberRaw) && numberRaw >= 0 && numberRaw <= 9) {
        const bigSmall = ApiService.classifyNumber(numberRaw);
        const color = ApiService.getNumberColor(numberRaw);
        const ts = item.createTime ? new Date(item.createTime).getTime() : Date.now();

        results.push({
          period,
          number: numberRaw,
          bigSmall,
          timestamp: isNaN(ts) ? Date.now() : ts,
          color
        });
      }
    }

    // Sort descending (newest period first)
    return results.sort((a, b) => b.period.localeCompare(a.period));
  }

  /**
   * Merge new history records with cached history, maintaining unique periods
   */
  public mergeHistory(newRecords: WinGoResult[]): void {
    const periodMap = new Map<string, WinGoResult>();
    
    // Existing cached
    for (const item of this.cachedHistory) {
      periodMap.set(item.period, item);
    }

    // New incoming
    for (const item of newRecords) {
      periodMap.set(item.period, item);
    }

    const merged = Array.from(periodMap.values());
    // Sort descending (newest period first)
    merged.sort((a, b) => b.period.localeCompare(a.period));

    // Keep up to 150 history records
    this.cachedHistory = merged.slice(0, 150);
  }

  /**
   * Add a single verified result (from socket or API result event)
   */
  public addVerifiedResult(result: WinGoResult): void {
    this.mergeHistory([result]);
  }

  /**
   * Generate realistic baseline history if network is completely offline/blocked
   */
  private generateBaselineHistory(): void {
    const baseline: WinGoResult[] = [];
    const now = new Date();
    const currentPeriodBase = ApiService.generateCurrentPeriodId();
    const baseNumber = parseInt(currentPeriodBase.slice(-4), 10);

    // Pseudorandom seed generator based on period number for realistic sequence patterns
    let seed = 123456789;
    const lcg = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 1; i <= 60; i++) {
      const pNum = Math.max(1, baseNumber - i);
      const periodStr = currentPeriodBase.slice(0, -4) + String(pNum).padStart(4, '0');
      const num = Math.floor(lcg() * 10);
      const bigSmall = ApiService.classifyNumber(num);
      const color = ApiService.getNumberColor(num);

      baseline.push({
        period: periodStr,
        number: num,
        bigSmall,
        timestamp: now.getTime() - i * 60000,
        color
      });
    }

    this.cachedHistory = baseline;
  }
}

export const apiService = new ApiService();
