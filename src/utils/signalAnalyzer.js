/**
 * signalAnalyzer.js
 * 純函式：傳入 { turnoverRate, volumeRatio }，回傳訊號物件
 */

/**
 * @param {number} turnoverRate - 換手率 (%)
 * @param {number} volumeRatio  - 量比 (當日成交量 / 近5日均量)
 * @returns {{ label: string, color: string, action: string }}
 */
export function analyzeSignal(turnoverRate, volumeRatio) {
  // 規則一：啟動信號
  if (turnoverRate > 5 && volumeRatio >= 2 && volumeRatio <= 3) {
    return {
      label: '啟動信號',
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
      action: '資金進場可評估',
    };
  }

  // 規則二：資金加速
  if (turnoverRate >= 5 && turnoverRate <= 10 && volumeRatio >= 3 && volumeRatio <= 5) {
    return {
      label: '資金加速',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/30',
      action: '情緒升溫，準備上車',
    };
  }

  // 規則三：極端放量
  if (turnoverRate > 10 && volumeRatio > 5) {
    return {
      label: '極端放量',
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      action: '注意位階，低位跟進，高位快跑',
    };
  }

  // 規則四：誘多陷阱
  if (turnoverRate > 5 && volumeRatio < 2) {
    return {
      label: '誘多陷阱',
      color: 'text-gray-400',
      bg: 'bg-gray-500/10',
      border: 'border-gray-500/30',
      action: '無新資金，立刻撤退',
    };
  }

  // 預設：無明顯訊號
  return {
    label: '無明顯訊號',
    color: 'text-slate-400',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/30',
    action: '觀望',
  };
}
