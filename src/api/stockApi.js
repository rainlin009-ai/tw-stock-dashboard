/**
 * stockApi.js
 * Fugle API 串接層
 * useMock = true  時回傳 Mock 資料（開發階段）
 * useMock = false 時串接真實 Fugle API
 *
 * Fugle API 文件：https://developer.fugle.tw/
 * 需替換下方 YOUR_FUGLE_API_KEY
 */

const useMock = true; // ← 開發階段開關，完成後設為 false
const FUGLE_API_KEY = 'YOUR_FUGLE_API_KEY';
const BASE_URL = 'https://api.fugle.tw/v1';

// ── Mock 資料 ───────────────────────────────────────────────
const MOCK_STOCKS = [
  { symbol: '2330', name: '台積電', price: 858, change: 12.5, turnoverRate: 2.1, volumeRatio: 1.2 },
  { symbol: '2454', name: '聯發科', price: 1245, change: -8.3, turnoverRate: 6.3, volumeRatio: 2.5 },
  { symbol: '2317', name: '鴻海', price: 178.5, change: 3.2, turnoverRate: 7.8, volumeRatio: 4.2 },
  { symbol: '2881', name: '富邦金', price: 72.4, change: 1.1, turnoverRate: 11.2, volumeRatio: 6.1 },
  { symbol: '2603', name: '長榮', price: 186.5, change: -5.7, turnoverRate: 8.4, volumeRatio: 3.8 },
  { symbol: '0050', name: '元大台灣50', price: 134.2, change: 0.8, turnoverRate: 1.5, volumeRatio: 0.9 },
  { symbol: '00878', name: '國泰永續高股息', price: 22.4, change: 0.3, turnoverRate: 3.2, volumeRatio: 1.8 },
  { symbol: '2618', name: '長榮航', price: 52.3, change: 2.1, turnoverRate: 9.5, volumeRatio: 4.7 },
  { symbol: '3034', name: '聯詠', price: 598, change: -15.2, turnoverRate: 5.8, volumeRatio: 2.9 },
  { symbol: '2002', name: '中鋼', price: 38.7, change: 0.5, turnoverRate: 6.1, volumeRatio: 1.5 },
];

// ── 工具函式 ───────────────────────────────────────────────
function delay(ms = 600) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildMockResponse(stocks) {
  return stocks.map((s) => ({
    symbol: s.symbol,
    name: s.name,
    price: s.price,
    change: s.change,
    changePercent: ((s.change / (s.price - s.change)) * 100).toFixed(2),
    turnoverRate: s.turnoverRate,
    volumeRatio: s.volumeRatio,
  }));
}

/**
 * 執行市場掃描，回傳所有股票資料
 * @returns {Promise<Array>}
 */
export async function fetchMarketScan() {
  if (useMock) {
    await delay(800);
    return buildMockResponse(MOCK_STOCKS);
  }

  // 真實串接：一次抓多檔（需要 WebSocket 或分批 REST 呼叫）
  // Fugle 單次 REST API 只能查一檔，這裡示範取前5檔
  const symbols = MOCK_STOCKS.map((s) => s.symbol); // 正式上線時替換為完整清單
  const results = await Promise.allSettled(
    symbols.map((sym) =>
      fetch(`${BASE_URL}/data/articles?symbol=${sym}&apiKey=${FUGLE_API_KEY}`)
        .then((r) => r.json())
        .catch(() => null)
    )
  );
  // 真實實作需對照 Fugle REST API 文件解析
  return results.filter(Boolean).map((r) => r.data);
}

/**
 * 取得單檔個股詳細資料
 * @param {string} symbol
 * @returns {Promise<Object|null>}
 */
export async function fetchStockDetail(symbol) {
  if (useMock) {
    await delay(400);
    const stock = MOCK_STOCKS.find((s) => s.symbol === symbol);
    if (!stock) return null;
    const basePrice = stock.price - stock.change;
    return {
      symbol: stock.symbol,
      name: stock.name,
      price: stock.price,
      change: stock.change,
      changePercent: ((stock.change / basePrice) * 100).toFixed(2),
      open: basePrice,
      high: stock.price + Math.abs(stock.change) * 0.3,
      low: basePrice - Math.abs(stock.change) * 0.2,
      turnoverRate: stock.turnoverRate,
      volumeRatio: stock.volumeRatio,
      yesterdayClose: basePrice,
    };
  }

  const res = await fetch(
    `${BASE_URL}/data/quote?symbol=${symbol}&apiKey=${FUGLE_API_KEY}`
  );
  if (!res.ok) return null;
  const data = await res.json();
  // 對應 Fugle API response schema
  return {
    symbol: data.symbol,
    name: data.name,
    price: data.trade.price,
    change: data.trade.change,
    changePercent: data.trade.changePercent,
    open: data.trade.open,
    high: data.trade.high,
    low: data.trade.low,
    turnoverRate: data.turnoverRate,
    volumeRatio: data.volumeRatio,
    yesterdayClose: data.trade.yesterdayClose,
  };
}
