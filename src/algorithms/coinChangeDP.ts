import type { AlgorithmStep } from '../types';

interface DPResult {
  steps: AlgorithmStep[];
  result: number;
  coinCombination: number[];
}

/**
 * 硬币兑换问题的动态规划解法
 * 返回生成的每一步的状态，用于可视化
 */
export function coinChangeDP(coins: number[], amount: number): DPResult {
  // 收集算法执行的步骤
  const steps: AlgorithmStep[] = [];
  
  // 使用的硬币组合
  const coinCombination: number[] = [];
  
  // 步骤ID计数器
  let stepId = 0;
  
  // 添加初始步骤
  steps.push({
    id: stepId++,
    description: `开始动态规划，目标金额: ${amount}`,
    currentAmount: 0,
    dpTable: []
  });
  
  // 特殊情况：金额为0
  if (amount === 0) {
    steps.push({
      id: stepId++,
      description: '金额为0，不需要硬币',
      currentAmount: 0,
      dpTable: [0],
      isOptimal: true
    });
    
    return {
      steps,
      result: 0,
      coinCombination: []
    };
  }
  
  // 初始化DP表
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  
  // 记录每个金额的最优选择
  const coinChoice = new Array(amount + 1).fill(-1);
  
  // 添加DP表初始化步骤
  steps.push({
    id: stepId++,
    description: '初始化DP表，dp[0] = 0，其余为无穷大',
    currentAmount: 0,
    dpTable: [...dp]
  });
  
  // 填充DP表
  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (coin <= i) {
        const currentValue = dp[i];
        const newValue = dp[i - coin] + 1;
        
        // 添加考虑当前硬币的步骤
        steps.push({
          id: stepId++,
          description: `考虑金额 ${i}，尝试使用面值 ${coin} 的硬币，dp[${i}] = min(${currentValue}, dp[${i - coin}] + 1) = min(${currentValue}, ${newValue})`,
          currentAmount: i,
          dpTable: [...dp]
        });
        
        if (newValue < dp[i]) {
          dp[i] = newValue;
          coinChoice[i] = coin;
          
          // 添加更新DP表的步骤
          steps.push({
            id: stepId++,
            description: `更新dp[${i}] = ${dp[i]}，使用面值 ${coin} 的硬币`,
            currentAmount: i,
            dpTable: [...dp]
          });
        }
      }
    }
  }
  
  // 构建最优硬币组合
  if (dp[amount] !== Infinity) {
    let remaining = amount;
    while (remaining > 0) {
      const coin = coinChoice[remaining];
      if (coin === -1) break; // 无解
      
      coinCombination.push(coin);
      remaining -= coin;
    }
  }
  
  // 添加最终结果步骤
  const result = dp[amount] === Infinity ? -1 : dp[amount];
  steps.push({
    id: stepId++,
    description: result >= 0 
      ? `动态规划完成，最少需要 ${result} 个硬币` 
      : '无法凑出目标金额',
    currentAmount: amount,
    dpTable: [...dp],
    isOptimal: result >= 0
  });
  
  return {
    steps,
    result,
    coinCombination
  };
} 