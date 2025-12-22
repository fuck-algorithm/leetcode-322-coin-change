import type { DPStepData } from '../../../types/dpTypes';

/**
 * 获取当前步骤的描述文本
 */
export function getStepDescription(stepData: DPStepData): string {
  const { currentIndex, dp, coins } = stepData;
  
  if (currentIndex === undefined) {
    return '初始化动态规划表格';
  }
  
  if (currentIndex === 0) {
    return '凑出金额0不需要任何硬币，所以dp[0] = 0';
  }
  
  if (dp[currentIndex] === Infinity || dp[currentIndex] === Number.MAX_SAFE_INTEGER) {
    return `无法凑出金额${currentIndex}`;
  }
  
  // 寻找用于该金额的最优硬币
  const usedCoin = coins.find((coin: number) => 
    currentIndex - coin >= 0 && 
    dp[currentIndex - coin] + 1 === dp[currentIndex]
  );
  
  if (usedCoin) {
    return `凑出金额${currentIndex}，选择硬币${usedCoin}，剩余金额${currentIndex - usedCoin}需要${dp[currentIndex - usedCoin]}枚硬币`;
  }
  
  return `计算凑出金额${currentIndex}需要的最少硬币数: ${dp[currentIndex]}`;
}

/**
 * 根据硬币面值获取对应的颜色
 */
export function getCoinColor(coinValue: number): string {
  const colors = [
    '#f59e0b', // 黄色（金币）
    '#94a3b8', // 银色
    '#b45309', // 铜色
    '#059669', // 绿色
    '#7c3aed'  // 紫色
  ];
  
  const index = (coinValue % colors.length);
  return colors[index];
}

/**
 * 获取单元格背景填充颜色
 * @param value 单元格值
 * @param index 单元格索引
 * @param currentIndex 当前步骤索引
 * @returns 背景颜色
 */
export function getCellFillColor(value: number, index: number, currentIndex: number | undefined): string {
  // 如果是当前正在计算的格子
  if (index === currentIndex) {
    return '#dbeafe'; // 浅蓝色
  }
  
  // 如果是无解（Infinity）
  if (value === Infinity || value === Number.MAX_SAFE_INTEGER) {
    return '#fee2e2'; // 浅红色
  }
  
  // 已计算的格子
  if (index < (currentIndex || 0)) {
    return '#e0f2fe'; // 更浅的蓝色
  }
  
  // 未计算的格子
  return '#f9fafb'; // 浅灰色
}

/**
 * 获取单元格边框颜色
 * @param index 单元格索引
 * @param currentIndex 当前步骤索引
 * @returns 边框颜色
 */
export function getCellStrokeColor(index: number, currentIndex: number | undefined): string {
  if (index === currentIndex) {
    return '#2563eb'; // 蓝色
  }
  return '#d1d5db'; // 灰色
}

/**
 * 获取单元格文本颜色
 * @param value 单元格值
 * @param index 单元格索引
 * @param currentIndex 当前步骤索引
 * @returns 文本颜色
 */
export function getCellTextColor(value: number, index: number, currentIndex: number | undefined): string {
  if (value === Infinity || value === Number.MAX_SAFE_INTEGER) {
    return '#ef4444'; // 红色
  }
  
  if (index === currentIndex) {
    return '#1e40af'; // 深蓝色
  }
  
  return '#374151'; // 深灰色
}

/**
 * 格式化单元格显示值
 * @param value 单元格值
 * @returns 格式化后的值
 */
export function formatCellValue(value: number): string {
  if (value === Infinity || value === Number.MAX_SAFE_INTEGER) {
    return '∞'; // 无穷大符号
  }
  return value.toString();
} 