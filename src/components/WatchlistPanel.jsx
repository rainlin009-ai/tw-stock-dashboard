import { useState, useEffect } from 'react';
import useStockStore from '../store/useStockStore';
import { fetchStockDetail } from '../api/stockApi';
import { analyzeSignal } from '../utils/signalAnalyzer';
import { Heart, TrendingUp, TrendingDown, X, Loader2 } from 'lucide-react';

function SignalPanel({ turnoverRate, volumeRatio }) {
  const signal = analyzeSignal(turnoverRate, volumeRatio);
  return (
    <div className={`rounded-xl border p-4 ${signal.bg} ${signal.border}`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-lg font-bold ${signal.color}`}>{signal.label}</span>
        <span className={`text-sm font-semibold px-3 py-1 rounded-full border ${signal.color} ${signal.bg} ${signal.border}`}>
          {signal.action}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="text-xs text-slate-400 mb-1">換手率</div>
          <div className={`text-xl font-mono font-bold ${signal.color}`}>{turnoverRate}%</div>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="text-xs text-slate-400 mb-1">量比</div>
          <div className={`text-xl font-mono font-bold ${signal.color}`}>{volumeRatio}x</div>
        </div>
      </div>
    </div>
  );
}

export default function WatchlistPanel() {
  const { watchlist, selectedStock, selectStock, removeFromWatchlist } = useStockStore();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedStock) { setDetail(null); return; }
    setLoading(true);
    fetchStockDetail(selectedStock.symbol)
      .then((d) => setDetail(d))
      .finally(() => setLoading(false));
  }, [selectedStock]);

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <Heart size={48} className="mb-3 opacity-30" />
        <p className="text-sm">尚無自選股</p>
        <p className="text-xs mt-1">從市場掃描加入最愛</p>
      </div>
    );
  }

  return (
    <div className="flex gap-4 h-full min-h-0">
      {/* Sidebar: Watchlist */}
      <div className="w-56 flex-shrink-0 flex flex-col gap-1">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 px-1">自選清單</h3>
        {watchlist.map((stock) => {
          const isSelected = selectedStock?.symbol === stock.symbol;
          return (
            <button
              key={stock.symbol}
              onClick={() => selectStock(stock)}
              className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex items-center justify-between group ${
                isSelected
                  ? 'bg-indigo-600/20 border border-indigo-500/30'
                  : 'hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <div>
                <div className={`text-sm font-semibold ${isSelected ? 'text-indigo-300' : 'text-slate-200'}`}>
                  {stock.symbol}
                </div>
                <div className="text-xs text-slate-500">{stock.name}</div>
              </div>
              <span className={`text-xs font-mono font-semibold ${parseFloat(stock.change) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {parseFloat(stock.change) >= 0 ? '+' : ''}{stock.change}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main: Stock Detail */}
      <div className="flex-1 min-w-0">
        {!selectedStock ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <Heart size={40} className="mb-3 opacity-20" />
            <p className="text-sm">從左側選擇一檔股票</p>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <Loader2 size={32} className="animate-spin mb-2 opacity-50" />
            <p className="text-xs">載入中...</p>
          </div>
        ) : detail ? (
          <div className="flex flex-col gap-4">
            {/* Stock Header */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white">{detail.symbol}</h2>
                <p className="text-slate-400 text-sm">{detail.name}</p>
              </div>
              <button
                onClick={() => removeFromWatchlist(detail.symbol)}
                className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Price */}
            <div className="flex items-end gap-4">
              <span className="text-5xl font-mono font-bold text-white">{detail.price}</span>
              <div className={`flex items-center gap-1 mb-1 ${parseFloat(detail.change) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {parseFloat(detail.change) >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                <span className="text-xl font-mono font-semibold">
                  {parseFloat(detail.change) >= 0 ? '+' : ''}{detail.change}
                </span>
                <span className="text-lg font-mono">({detail.changePercent}%)</span>
              </div>
            </div>

            {/* OHLC */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: '開盤', value: detail.open },
                { label: '最高', value: detail.high },
                { label: '最低', value: detail.low },
                { label: '昨收', value: detail.yesterdayClose },
              ].map((item) => (
                <div key={item.label} className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-400 mb-1">{item.label}</div>
                  <div className="text-sm font-mono font-semibold text-slate-200">{item.value}</div>
                </div>
              ))}
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/50 rounded-xl p-4">
                <div className="text-xs text-slate-400 mb-2">換手率</div>
                <div className={`text-3xl font-mono font-bold ${detail.turnoverRate > 5 ? 'text-orange-400' : 'text-slate-200'}`}>
                  {detail.turnoverRate}%
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4">
                <div className="text-xs text-slate-400 mb-2">量比</div>
                <div className={`text-3xl font-mono font-bold ${detail.volumeRatio > 2 ? 'text-cyan-400' : 'text-slate-200'}`}>
                  {detail.volumeRatio}x
                </div>
              </div>
            </div>

            {/* Strategy Signal */}
            <div>
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide mb-3">策略訊號</h3>
              <SignalPanel turnoverRate={detail.turnoverRate} volumeRatio={detail.volumeRatio} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <p className="text-sm">找不到這檔股票資料</p>
          </div>
        )}
      </div>
    </div>
  );
}
