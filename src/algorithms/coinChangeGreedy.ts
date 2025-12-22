import type { AlgorithmStep } from '../types';

interface GreedyResult {
  steps: AlgorithmStep[];
  result: number;
  coinCombination: number[];
}

/**
 * 贪心算法实现
 * 优先使用大面额硬币，不保证所有情况下都能找到最优解
 */
export function coinChangeGreedy(coins: number[], amount: number): GreedyResult {
  // 收集算法执行的步骤
  const steps: AlgorithmStep[] = [];
  
  // 使用的硬币组合
  const coinsUsed: number[] = [];
  
  // 步骤ID计数器
  let stepId = 0;
  
  // 添加初始步骤
  steps.push({
    id: stepId++,
    description: `开始贪心算法，目标金额: ${amount}`,
    currentAmount: amount,
    coinsUsed: []
  });
  
  // 对硬币面值进行降序排序（从大到小）
  const sortedCoins = [...coins].sort((a, b) => b - a);
  
  // 添加排序步骤
  steps.push({
    id: stepId++,
    description: `对硬币面值进行降序排序: [${sortedCoins.join(', ')}]`,
    currentAmount: amount,
    coinsUsed: []
  });
  
  let remainingAmount = amount;
  
  // 贪心选择过程
  for (const coin of sortedCoins) {
    // 当前面值硬币可以使用的数量
    while (remainingAmount >= coin) {
      coinsUsed.push(coin);
      remainingAmount -= coin;
      
      // 添加选择硬币的步骤
      steps.push({
        id: stepId++,
        description: `选择面值 ${coin} 的硬币，剩余金额: ${remainingAmount}`,
        currentAmount: remainingAmount,
        coinsUsed: [...coinsUsed]
      });
    }
  }
  
  // 检查是否成功凑出目标金额
  const isSuccess = remainingAmount === 0;
  
  // 添加最终结果步骤
  steps.push({
    id: stepId++,
    description: isSuccess 
      ? `贪心算法找到解: ${coinsUsed.length} 个硬币` 
      : `贪心算法无法凑出目标金额，剩余 ${remainingAmount}`,
    currentAmount: remainingAmount,
    coinsUsed: [...coinsUsed],
    isOptimal: isSuccess
  });
  
  return {
    steps,
    result: isSuccess ? coinsUsed.length : -1,
    coinCombination: coinsUsed
  };
} 