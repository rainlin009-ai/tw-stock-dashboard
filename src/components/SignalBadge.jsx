import { useState, useEffect } from 'react';
import useStockStore from '../store/useStockStore';
import { fetchMarketScan } from '../api/stockApi';
import { analyzeSignal } from '../utils/signalAnalyzer';
import { Heart, TrendingUp, TrendingDown, Minus } from 'lucide-react';

function SignalBadge({ turnoverRate, volumeRatio }) {
  const signal = analyzeSignal(turnoverRate, volumeRatio);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${signal.bg} ${signal.border} ${signal.color}`}
    >
      {signal.label}
      <span className="opacity-60 text-xs">·</span>
      {signal.action}
    </span>
  );
}

export default function MarketScanner() {
  const { scanResults, isScanning, setScanResults, setScanning, addToWatchlist, removeFromWatchlist, isInWatchlist } = useStockStore();
  const [favorited, setFavorited] = useState({});

  async function handleScan() {
    setScanning(true);
    try {
      const data = await fetchMarketScan();
      setScanResults(data);
    } finally {
      setScanning(false);
    }
  }

  function toggleFavorite(stock) {
    const inList = isInWatchlist(stock.symbol);
    if (inList) {
      removeFromWatchlist(stock.symbol);
    } else {
      addToWatchlist(stock);
    }
    setFavorited((prev) => ({ ...prev, [stock.symbol]: !inList }));
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">市場掃描</h2>
        <button
          onClick={handleScan}
          disabled={isScanning}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-semibold transition-colors"
        >
          {isScanning ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              掃描中...
            </>
          ) : (
            <>
              <TrendingUp size={16} />
              執行掃描
            </>
          )}
        </button>
      </div>

      {/* Results Table */}
      {scanResults.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-500">
          <TrendingUp size={48} className="mb-3 opacity-30" />
          <p className="text-sm">點擊「執行掃描」開始監測</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-700/50">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800/60 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-4 py-3 font-medium">代號</th>
                <th className="text-left px-4 py-3 font-medium">名稱</th>
                <th className="text-right px-4 py-3 font-medium">即時股價</th>
                <th className="text-right px-4 py-3 font-medium">漲跌</th>
                <th className="text-right px-4 py-3 font-medium">換手率%</th>
                <th className="text-right px-4 py-3 font-medium">量比</th>
                <th className="text-left px-4 py-3 font-medium">策略訊號</th>
                <th className="text-center px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {scanResults.map((stock) => {
                const isUp = parseFloat(stock.change) >= 0;
                const isFav = isInWatchlist(stock.symbol);
                return (
                  <tr
                    key={stock.symbol}
                    className="bg-slate-900/30 hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-indigo-300 font-semibold">{stock.symbol}</td>
                    <td className="px-4 py-3 text-slate-300">{stock.name}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-white">{stock.price}</td>
                    <td className="px-4 py-3 text-right flex items-center justify-end gap-1">
                      {isUp ? (
                        <TrendingUp size={13} className="text-green-400" />
                      ) : (
                        <TrendingDown size={13} className="text-red-400" />
                      )}
                      <span className={`font-mono font-semibold ${isUp ? 'text-green-400' : 'text-red-400'}`}>
                        {isUp ? '+' : ''}{stock.change} ({stock.changePercent}%)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-300">{stock.turnoverRate}%</td>
                    <td className="px-4 py-3 text-right font-mono text-slate-300">{stock.volumeRatio}x</td>
                    <td className="px-4 py-3">
                      <SignalBadge turnoverRate={stock.turnoverRate} volumeRatio={stock.volumeRatio} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleFavorite(stock)}
                        className={`p-2 rounded-lg transition-colors ${
                          isFav
                            ? 'text-red-400 bg-red-500/10 hover:bg-red-500/20'
                            : 'text-slate-500 hover:text-red-400 hover:bg-slate-700/50'
                        }`}
                        title={isFav ? '移除最愛' : '加入最愛'}
                      >
                        <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
