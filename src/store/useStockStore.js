import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStockStore = create(
  persist(
    (set, get) => ({
      // Watchlist: array of stock symbols
      watchlist: [],

      // Active tab: 'scanner' | 'watchlist'
      activeTab: 'scanner',

      // Selected stock for detail view
      selectedStock: null,

      // Scan results
      scanResults: [],

      // Loading states
      isScanning: false,

      // ── Actions ──────────────────────────────────────────
      setActiveTab: (tab) => set({ activeTab: tab }),

      setScanResults: (results) => set({ scanResults: results }),

      setScanning: (val) => set({ isScanning: val }),

      selectStock: (stock) => set({ selectedStock: stock }),

      addToWatchlist: (stock) => {
        const { watchlist } = get();
        if (watchlist.find((s) => s.symbol === stock.symbol)) return;
        set({ watchlist: [...watchlist, stock] });
      },

      removeFromWatchlist: (symbol) => {
        const { watchlist, selectedStock } = get();
        const updated = watchlist.filter((s) => s.symbol !== symbol);
        set({
          watchlist: updated,
          selectedStock: selectedStock?.symbol === symbol ? null : selectedStock,
        });
      },

      isInWatchlist: (symbol) => {
        return !!get().watchlist.find((s) => s.symbol === symbol);
      },
    }),
    {
      name: 'tw-stock-watchlist',
      partialize: (state) => ({ watchlist: state.watchlist }),
    }
  )
);

export default useStockStore;
