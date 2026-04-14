import { useState } from 'react';
import useStockStore from './store/useStockStore';
import MarketScanner from './components/MarketScanner';
import WatchlistPanel from './components/WatchlistPanel';
import { BarChart2, Heart, Activity } from 'lucide-react';

export default function App() {
  const { activeTab, setActiveTab, watchlist } = useStockStore();

  const tabs = [
    {
      id: 'scanner',
      label: '市場掃描',
      icon: BarChart2,
      badge: null,
    },
    {
      id: 'watchlist',
      label: '自選與個股',
      icon: Heart,
      badge: watchlist.length > 0 ? watchlist.length : null,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Activity size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-none">台股量價監測儀表板</h1>
              <p className="text-xs text-slate-500 mt-0.5">TW Stock · 資料僅供參考</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 border border-green-500/20 text-green-400">
              即時監測
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all ${
                    isActive
                      ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                      : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                  {tab.badge && (
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full bg-indigo-600 text-white">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {activeTab === 'scanner' && <MarketScanner />}
        {activeTab === 'watchlist' && <WatchlistPanel />}
      </main>
    </div>
  );
}
