import type { 
  AlgorithmExecutor, 
  AlgorithmMetrics, 
  AlgorithmResult, 
  AlgorithmStep, 
  CoinChangeInput 
} from '../../types';

interface DPState {
  dp: number[];
  currentAmount: number;
  currentCoin: number;
  previousValue: number;
  currentValue: number;
  bestCombinations: number[][];
}

export class DPAlgorithm implements AlgorithmExecutor {
  private input: CoinChangeInput = { coins: [], amount: 0 };
  private steps: AlgorithmStep[] = [];
  private currentStepIndex: number = 0;
  private result: AlgorithmResult = { minCoins: -1, coinCombination: [], isOptimal: false };
  private metrics: AlgorithmMetrics = {
    stepsCount: 0,
    memoryUsage: 0,
    exploredStates: 0,
    timeToSolution: 0
  };
  private startTime: number = 0;
  private endTime: number = 0;

  public initialize(input: CoinChangeInput): void {
    this.input = input;
    this.steps = [];
    this.currentStepIndex = 0;
    this.result = { minCoins: -1, coinCombination: [], isOptimal: false };
    this.metrics = {
      stepsCount: 0,
      memoryUsage: 0,
      exploredStates: 0,
      timeToSolution: 0
    };
    this.startTime = performance.now();
    
    // 初始化DP数组
    const dp = new Array(input.amount + 1).fill(input.amount + 1);
    dp[0] = 0; // 基础情况：金额为0时需要0个硬币
    
    // 初始化用于回溯的最优组合数组
    const bestCombinations: number[][] = Array(input.amount + 1).fill(null).map(() => []);
    
    // 添加初始步骤
    this.steps.push({
      id: 0,
      description: '初始化DP数组，金额为0时需要0个硬币',
      state: {
        dp: [...dp],
        currentAmount: 0,
        currentCoin: 0,
        previousValue: 0,
        currentValue: 0,
        bestCombinations: JSON.parse(JSON.stringify(bestCombinations))
      },
      isCompleted: false
    });
    
    this.generateAllSteps(dp, bestCombinations);
  }

  private generateAllSteps(dp: number[], bestCombinations: number[][]): void {
    const { coins, amount } = this.input;
    
    // 为所有金额计算最少硬币数
    for (let i = 1; i <= amount; i++) {
      for (let j = 0; j < coins.length; j++) {
        const coin = coins[j];
        if (coin <= i) {
          const previousDp = dp[i];
          
          // 如果使用当前硬币可以得到更少的硬币数
          if (dp[i - coin] + 1 < dp[i]) {
            dp[i] = dp[i - coin] + 1;
            
            // 更新最优组合
            bestCombinations[i] = [...bestCombinations[i - coin], coin];
            
            this.steps.push({
              id: this.steps.length,
              description: `金额${i}，使用硬币${coin}，最少硬币数更新为${dp[i]}`,
              state: {
                dp: [...dp],
                currentAmount: i,
                currentCoin: coin,
                previousValue: previousDp,
                currentValue: dp[i],
                bestCombinations: JSON.parse(JSON.stringify(bestCombinations))
              },
              isCompleted: false
            });
            
            this.metrics.exploredStates++;
          } else {
            // 尝试但未更新
            this.steps.push({
              id: this.steps.length,
              description: `金额${i}，尝试硬币${coin}，但不能得到更优解`,
              state: {
                dp: [...dp],
                currentAmount: i,
                currentCoin: coin,
                previousValue: dp[i],
                currentValue: dp[i - coin] + 1,
                bestCombinations: JSON.parse(JSON.stringify(bestCombinations))
              },
              isCompleted: false
            });
            
            this.metrics.exploredStates++;
          }
        }
      }
    }
    
    // 添加最终结果步骤
    const minCoins = dp[amount] > amount ? -1 : dp[amount];
    const coinCombination = minCoins === -1 ? [] : bestCombinations[amount];
    
    this.steps.push({
      id: this.steps.length,
      description: minCoins === -1 
        ? `无法找到组合凑成金额${amount}` 
        : `找到最优解：使用${minCoins}个硬币，组合为[${coinCombination.join(', ')}]`,
      state: {
        dp: [...dp],
        currentAmount: amount,
        currentCoin: -1,
        previousValue: 0,
        currentValue: minCoins,
        bestCombinations: JSON.parse(JSON.stringify(bestCombinations))
      },
      result: minCoins,
      isCompleted: true
    });
    
    // 设置结果
    this.result = {
      minCoins,
      coinCombination,
      isOptimal: true
    };
    
    this.endTime = performance.now();
    this.metrics.timeToSolution = this.endTime - this.startTime;
    this.metrics.stepsCount = this.steps.length;
    this.metrics.memoryUsage = (amount + 1) * 8; // 估计DP数组的内存占用（字节）
  }

  public executeStep(): AlgorithmStep {
    if (this.currentStepIndex < this.steps.length) {
      const step = this.steps[this.currentStepIndex];
      this.currentStepIndex++;
      return step;
    }
    // 如果已经执行完所有步骤，返回最后一步
    return this.steps[this.steps.length - 1];
  }

  public getAllSteps(): AlgorithmStep[] {
    return this.steps;
  }

  public getResult(): AlgorithmResult {
    return this.result;
  }

  public getMetrics(): AlgorithmMetrics {
    return this.metrics;
  }
} 