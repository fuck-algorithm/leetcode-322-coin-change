import type { AlgorithmStep } from '../types';

interface MemoizationResult {
  steps: AlgorithmStep[];
  result: number;
  coinCombination: number[];
}

/**
 * 记忆化搜索算法实现
 * 通过自顶向下的递归+缓存方式解决零钱兑换问题
 */
export function coinChangeMemo(coins: number[], amount: number): MemoizationResult {
  // 收集算法执行的步骤
  const steps: AlgorithmStep[] = [];
  
  // 初始化记忆化缓存
  const memo: Record<number, number> = {};
  
  // 最佳硬币组合记录
  const bestCombination: Record<number, number[]> = {};
  
  // 步骤ID计数器
  let stepId = 0;
  
  // 添加一个初始步骤
  steps.push({
    id: stepId++,
    description: `开始记忆化搜索，目标金额: ${amount}`,
    currentAmount: amount,
    callStack: [{ amount, depth: 0, isCompleted: false }],
    memo: {}
  });
  
  // 递归函数
  const dp = (remainAmount: number, depth: number = 0): number => {
    // 基本情况：金额为0，不需要硬币
    if (remainAmount === 0) {
      return 0;
    }
    
    // 基本情况：金额为负，无解
    if (remainAmount < 0) {
      return -1;
    }
    
    // 检查记忆化缓存
    if (memo[remainAmount] !== undefined) {
      // 记录使用缓存的步骤
      const currentCallStack = steps[steps.length - 1].callStack?.map(item => ({ ...item })) || [];
      const currentMemo = { ...steps[steps.length - 1].memo };
      
      steps.push({
        id: stepId++,
        description: `使用缓存中的结果: dp(${remainAmount}) = ${memo[remainAmount]}`,
        currentAmount: remainAmount,
        callStack: [
          ...currentCallStack,
          { amount: remainAmount, depth, result: memo[remainAmount], isCompleted: true }
        ],
        memo: currentMemo
      });
      
      return memo[remainAmount];
    }
    
    // 添加当前函数调用到调用栈
    const currentCallStack = steps[steps.length - 1].callStack?.map(item => ({ ...item })) || [];
    const currentMemo = { ...steps[steps.length - 1].memo };
    
    currentCallStack.push({ amount: remainAmount, depth, isCompleted: false });
    
    steps.push({
      id: stepId++,
      description: `计算 dp(${remainAmount})`,
      currentAmount: remainAmount,
      callStack: currentCallStack,
      memo: currentMemo
    });
    
    let minCoins = Infinity;
    let bestCoin = -1;
    
    // 尝试每种硬币
    for (const coin of coins) {
      // 记录尝试使用当前硬币的步骤
      const subCallStack = steps[steps.length - 1].callStack?.map(item => ({ ...item })) || [];
      const subMemo = { ...steps[steps.length - 1].memo };
      
      steps.push({
        id: stepId++,
        description: `尝试使用面值 ${coin} 的硬币，计算 dp(${remainAmount - coin})`,
        currentAmount: remainAmount,
        callStack: subCallStack,
        memo: subMemo
      });
      
      // 递归计算使用当前硬币后所需的最少硬币数
      const subResult = dp(remainAmount - coin, depth + 1);
      
      if (subResult >= 0) {
        const currentCoins = subResult + 1;
        
        if (currentCoins < minCoins) {
          minCoins = currentCoins;
          bestCoin = coin;
        }
      }
    }
    
    // 存储结果到记忆化缓存
    const result = minCoins === Infinity ? -1 : minCoins;
    memo[remainAmount] = result;
    
    // 如果有解，记录最佳组合
    if (result > 0) {
      if (bestCoin > 0) {
        const subAmount = remainAmount - bestCoin;
        bestCombination[remainAmount] = [bestCoin, ...(bestCombination[subAmount] || [])];
      }
    }
    
    // 更新调用栈中的当前函数调用状态为已完成
    const finalCallStack = steps[steps.length - 1].callStack?.map(item => {
      if (item.amount === remainAmount && item.depth === depth) {
        return { ...item, result, isCompleted: true };
      }
      return item;
    }) || [];
    
    const finalMemo = { ...steps[steps.length - 1].memo, [remainAmount]: result };
    
    // 记录完成当前函数调用的步骤
    steps.push({
      id: stepId++,
      description: `完成计算 dp(${remainAmount}) = ${result}`,
      currentAmount: remainAmount,
      callStack: finalCallStack,
      memo: finalMemo
    });
    
    return result;
  };
  
  // 执行记忆化搜索
  const result = dp(amount);
  
  // 添加最终结果步骤
  steps.push({
    id: stepId++,
    description: result >= 0 
      ? `找到最优解: ${result} 个硬币` 
      : '无法凑出目标金额',
    currentAmount: amount,
    callStack: steps[steps.length - 1].callStack,
    memo: steps[steps.length - 1].memo,
    isOptimal: result >= 0
  });
  
  return {
    steps,
    result,
    coinCombination: bestCombination[amount] || []
  };
} 