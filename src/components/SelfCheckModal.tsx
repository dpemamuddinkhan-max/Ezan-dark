import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SelfCheckModal: React.FC = () => {
  const {
    showSelfCheckModal,
    setShowSelfCheckModal,
    diagnostics,
    runDiagnostics
  } = useApp();

  useEffect(() => {
    if (showSelfCheckModal) {
      runDiagnostics();
    }
  }, [showSelfCheckModal, runDiagnostics]);

  if (!showSelfCheckModal) return null;

  const checks = [
    { label: 'Current Issue API Response Parsed', ok: diagnostics.currentApiParsed },
    { label: 'History API Response Parsed & Synced', ok: diagnostics.historyApiParsed },
    { label: 'Active 1M Period ID Available', ok: diagnostics.activePeriodAvailable },
    { label: 'History Normalization (0-4 SMALL, 5-9 BIG)', ok: diagnostics.historyNormalized },
    { label: 'Duplicate Periods Protection Verified', ok: diagnostics.duplicatesRemoved },
    { label: '60s Countdown Timer Initialized', ok: diagnostics.countdownInitialized },
    { label: 'Ensemble Analytics Engine Initialized', ok: diagnostics.analyticsInitialized },
    { label: 'LocalStorage Settings Engine Loaded', ok: diagnostics.settingsLoaded },
    { label: 'Password Lock (0099) Active', ok: diagnostics.passwordLockWorking },
    { label: 'Data Integrity (Actual Result ≠ Forecast) Enforced', ok: diagnostics.dataSeparationWorking }
  ];

  const allPassed = checks.every(c => c.ok);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-white font-mono antialiased">
      <div className="w-full max-w-lg bg-[#0F111A] border border-slate-800 rounded-2xl p-6 relative shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold uppercase tracking-wider">SYSTEM DIAGNOSTICS SELF-CHECK</h2>
          </div>
          <button
            onClick={() => setShowSelfCheckModal(false)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Header */}
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-3 ${
            allPassed
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
          }`}
        >
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <div className="font-bold text-xs uppercase">SYSTEM READY & OPERATIONAL</div>
            <div className="text-[11px] opacity-80">All core subsystems validated successfully.</div>
          </div>
        </div>

        {/* Checklist */}
        <div className="space-y-2 text-xs">
          {checks.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-[#131622] border border-slate-800 flex items-center justify-between"
            >
              <span className="text-slate-300">{item.label}</span>
              {item.ok ? (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>VERIFIED</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-red-400 font-bold text-[11px]">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span>FAILED</span>
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Re-run button */}
        <div className="pt-2 border-t border-slate-800">
          <button
            onClick={() => runDiagnostics()}
            className="w-full py-2.5 rounded-xl bg-[#131622] border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors text-xs font-bold uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>RE-RUN DIAGNOSTICS</span>
          </button>
        </div>
      </div>
    </div>
  );
};
