import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { PasswordLock } from './components/PasswordLock';
import { Header } from './components/Header';
import { LiveCard } from './components/LiveCard';
import { ForecastOrb } from './components/ForecastOrb';
import { PatternPanel } from './components/PatternPanel';
import { HistoryTable } from './components/HistoryTable';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { BacktestView } from './components/BacktestView';
import { SettingsModal } from './components/SettingsModal';
import { SelfCheckModal } from './components/SelfCheckModal';

const DashboardContent: React.FC = () => {
  const { isUnlocked, activeTab, settings } = useApp();

  if (!isUnlocked) {
    return <PasswordLock />;
  }

  // Theme theme accent variables
  const themeGlowMap = {
    cyan: 'selection:bg-cyan-500 selection:text-black',
    purple: 'selection:bg-purple-500 selection:text-white',
    green: 'selection:bg-emerald-500 selection:text-black',
    orange: 'selection:bg-orange-500 selection:text-black',
    blue: 'selection:bg-blue-500 selection:text-white'
  }[settings.theme];

  return (
    <div className={`min-h-screen bg-[#090A0F] text-slate-100 font-sans antialiased pb-12 ${themeGlowMap}`}>
      {/* Background Cyber Mesh */}
      <div className="fixed inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />

      {/* Top Header Navigation */}
      <Header />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-6 relative z-10">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <LiveCard />
            <ForecastOrb />
            <PatternPanel />
            <HistoryTable />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <HistoryTable />
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <AnalyticsDashboard />
          </div>
        )}

        {activeTab === 'backtest' && (
          <div className="space-y-6">
            <BacktestView />
          </div>
        )}
      </main>

      {/* Modals */}
      <SettingsModal />
      <SelfCheckModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
