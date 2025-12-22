import type { AlgorithmStep } from '../types';

interface BruteForceResult {
  steps: AlgorithmStep[];
  result: number;
  coinCombination: number[];
}

/**
 * 暴力搜索算法实现
 * 尝试所有可能的硬币组合，找出所需硬币数量最少的解
 */
export function coinChangeBrute(coins: number[], amount: number): BruteForceResult {
  // 收集算法执行的步骤
  const steps: AlgorithmStep[] = [];
  
  // 探索的所有路径
  const allPaths: number[][] = [];
  
  // 最佳解
  let bestSolution: number[] = [];
  
  // 步骤ID计数器
  let stepId = 0;
  
  // 添加初始步骤
  steps.push({
    id: stepId++,
    description: `开始暴力搜索，目标金额: ${amount}`,
    currentAmount: amount,
    exploredPaths: []
  });
  
  // 递归搜索函数
  const search = (remainAmount: number, currentPath: number[] = []): void => {
    // 基本情况：找到一个解
    if (remainAmount === 0) {
      allPaths.push([...currentPath]);
      
      // 如果是第一个解或比当前最佳解更好
      if (bestSolution.length === 0 || currentPath.length < bestSolution.length) {
        bestSolution = [...currentPath];
        
        // 添加找到更好解的步骤
        steps.push({
          id: stepId++,
          description: `找到新的最优解: ${bestSolution.length} 个硬币`,
          currentAmount: 0,
          coinsUsed: [...bestSolution],
          exploredPaths: [...allPaths]
        });
      }
      return;
    }
    
    // 基本情况：金额为负，无解
    if (remainAmount < 0) {
      return;
    }
    
    // 尝试使用每种硬币
    for (const coin of coins) {
      // 添加当前尝试的步骤
      const newPath = [...currentPath, coin];
      const currentAmount = remainAmount - coin;
      
      steps.push({
        id: stepId++,
        description: `尝试使用面值 ${coin} 的硬币，剩余金额: ${currentAmount}`,
        currentAmount,
        coinsUsed: [...currentPath],
        exploredPaths: [...allPaths]
      });
      
      // 递归搜索
      search(currentAmount, newPath);
    }
  };
  
  // 开始搜索
  search(amount);
  
  // 如果没有找到任何解
  if (allPaths.length === 0) {
    steps.push({
      id: stepId++,
      description: '无法凑出目标金额',
      currentAmount: amount,
      exploredPaths: []
    });
    
    return {
      steps,
      result: -1,
      coinCombination: []
    };
  }
  
  // 添加最终结果步骤
  steps.push({
    id: stepId++,
    description: `暴力搜索完成，找到 ${allPaths.length} 种解法，最优解: ${bestSolution.length} 个硬币`,
    currentAmount: 0,
    coinsUsed: [...bestSolution],
    exploredPaths: [...allPaths],
    isOptimal: true
  });
  
  return {
    steps,
    result: bestSolution.length,
    coinCombination: bestSolution
  };
} 