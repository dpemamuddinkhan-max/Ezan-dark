import React, { useState } from 'react';
import { ShieldCheck, Lock, ArrowRight, Zap, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PasswordLock: React.FC = () => {
  const { unlockApp, settings } = useApp();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    const success = unlockApp(password);
    if (!success) {
      setError(true);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
    } else {
      setError(false);
    }
  };

  const themeGlowClass = {
    cyan: 'shadow-[0_0_50px_rgba(0,242,254,0.15)] border-cyan-500/40',
    purple: 'shadow-[0_0_50px_rgba(157,78,221,0.15)] border-purple-500/40',
    green: 'shadow-[0_0_50px_rgba(16,185,129,0.15)] border-emerald-500/40',
    orange: 'shadow-[0_0_50px_rgba(249,115,22,0.15)] border-orange-500/40',
    blue: 'shadow-[0_0_50px_rgba(59,130,246,0.15)] border-blue-500/40'
  }[settings.theme];

  const buttonGradientClass = {
    cyan: 'from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold',
    purple: 'from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-semibold',
    green: 'from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-semibold',
    orange: 'from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-black font-semibold',
    blue: 'from-blue-500 to-cyan-600 hover:from-blue-400 hover:to-cyan-500 text-white font-semibold'
  }[settings.theme];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0F] p-4 text-white font-sans antialiased selection:bg-cyan-500 selection:text-black">
      {/* Background Grid Accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />
      
      {/* Ambient Radial Glow */}
      <div className="absolute w-[350px] h-[350px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div
        className={`w-full max-w-md bg-[#0F111A]/90 backdrop-blur-xl rounded-2xl border p-6 sm:p-8 relative transition-all duration-300 ${themeGlowClass} ${
          isShaking ? 'animate-[shake_0.5s_ease-in-out]' : ''
        }`}
      >
        {/* Top Header Badge */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-purple-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(0,242,254,0.2)]">
            <ShieldCheck className="w-8 h-8 text-cyan-400" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-wider bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
            IZAAN DARK MAX
          </h1>

          <div className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-mono text-cyan-300">
            <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span>LIVE ANALYTICS SYSTEM</span>
          </div>
        </div>

        {/* Form Input */}
        <form onSubmit={handleUnlock} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-slate-400 font-mono flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Enter Access Passcode</span>
            </label>

            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                placeholder="••••"
                className={`w-full px-4 py-3.5 bg-[#090A0F] border ${
                  error ? 'border-red-500/80 text-red-300' : 'border-slate-800 text-cyan-100 focus:border-cyan-500'
                } rounded-xl text-center text-xl tracking-[0.5em] font-mono outline-none transition-all placeholder:tracking-normal placeholder:text-slate-600 placeholder:text-sm`}
                autoFocus
                maxLength={10}
              />
            </div>

            {error && (
              <div className="flex items-center gap-1.5 text-red-400 text-xs font-mono mt-1.5 justify-center">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                <span>Invalid passcode. Access denied.</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${buttonGradientClass} flex items-center justify-center gap-2 text-sm font-bold tracking-wider uppercase transition-all shadow-lg active:scale-[0.98] cursor-pointer`}
          >
            <span>Unlock System</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-4 border-t border-slate-800/80 text-center text-[11px] font-mono text-slate-500">
          Encrypted Session Engine • Mobile-First WebView v3.0
        </div>
      </div>
    </div>
  );
};
