import type { 
  AlgorithmExecutor, 
  AlgorithmMetrics, 
  AlgorithmResult, 
  AlgorithmStep, 
  CoinChangeInput 
} from '../../types';

interface GreedyState {
  remainingAmount: number;
  sortedCoins: number[];
  usedCoins: number[];
  currentCoinIndex: number;
  currentCoin: number;
  isValid: boolean;
}

export class GreedyAlgorithm implements AlgorithmExecutor {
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
    
    // 排序硬币，降序
    const sortedCoins = [...input.coins].sort((a, b) => b - a);
    
    // 添加初始步骤
    this.steps.push({
      id: 0,
      description: `初始化贪心算法，按面额降序排列硬币: [${sortedCoins.join(', ')}]`,
      state: {
        remainingAmount: input.amount,
        sortedCoins,
        usedCoins: [],
        currentCoinIndex: -1,
        currentCoin: -1,
        isValid: true
      },
      isCompleted: false
    });
    
    this.generateAllSteps(sortedCoins);
  }

  private generateAllSteps(sortedCoins: number[]): void {
    const { amount } = this.input;
    let remainingAmount = amount;
    const usedCoins: number[] = [];
    let isValid = true;
    
    // 贪心选择：每次选择不超过剩余金额的最大面额
    for (let i = 0; i < sortedCoins.length && remainingAmount > 0; i++) {
      const coin = sortedCoins[i];
      
      while (remainingAmount >= coin) {
        usedCoins.push(coin);
        remainingAmount -= coin;
        
        this.steps.push({
          id: this.steps.length,
          description: `选择硬币${coin}，剩余金额${remainingAmount}`,
          state: {
            remainingAmount,
            sortedCoins,
            usedCoins: [...usedCoins],
            currentCoinIndex: i,
            currentCoin: coin,
            isValid
          },
          isCompleted: false
        });
        
        this.metrics.exploredStates++;
      }
      
      // 记录尝试但未选择的硬币
      if (i < sortedCoins.length - 1 && sortedCoins[i+1] > remainingAmount && remainingAmount > 0) {
        this.steps.push({
          id: this.steps.length,
          description: `硬币${sortedCoins[i+1]}大于剩余金额${remainingAmount}，无法使用`,
          state: {
            remainingAmount,
            sortedCoins,
            usedCoins: [...usedCoins],
            currentCoinIndex: i + 1,
            currentCoin: sortedCoins[i+1],
            isValid
          },
          isCompleted: false
        });
      }
    }
    
    // 如果有剩余金额，说明贪心算法失败
    if (remainingAmount > 0) {
      isValid = false;
      
      this.steps.push({
        id: this.steps.length,
        description: `贪心算法失败：无法凑出剩余金额${remainingAmount}`,
        state: {
          remainingAmount,
          sortedCoins,
          usedCoins: [...usedCoins],
          currentCoinIndex: -1,
          currentCoin: -1,
          isValid: false
        },
        isCompleted: false
      });
    }
    
    // 最终结果
    const minCoins = isValid ? usedCoins.length : -1;
    
    // 添加最终结果步骤
    this.steps.push({
      id: this.steps.length,
      description: isValid 
        ? `贪心算法成功：使用${minCoins}个硬币，组合为[${usedCoins.join(', ')}]` 
        : `贪心算法失败：无法凑出金额${amount}`,
      state: {
        remainingAmount,
        sortedCoins,
        usedCoins: [...usedCoins],
        currentCoinIndex: -1,
        currentCoin: -1,
        isValid
      },
      result: minCoins,
      isCompleted: true
    });
    
    // 检查是否为最优解
    const isOptimal = this.checkIfOptimal(amount, sortedCoins, minCoins);
    
    // 设置结果
    this.result = {
      minCoins,
      coinCombination: isValid ? usedCoins : [],
      isOptimal
    };
    
    if (!isOptimal && isValid) {
      this.steps.push({
        id: this.steps.length,
        description: `注意：贪心算法得到的结果不一定是最优解`,
        state: {
          remainingAmount,
          sortedCoins,
          usedCoins: [...usedCoins],
          currentCoinIndex: -1,
          currentCoin: -1,
          isValid
        },
        isCompleted: true
      });
    }
    
    this.endTime = performance.now();
    this.metrics.timeToSolution = this.endTime - this.startTime;
    this.metrics.stepsCount = this.steps.length;
    this.metrics.memoryUsage = sortedCoins.length * 4 + usedCoins.length * 4; // 估计内存占用（字节）
  }
  
  // 检查贪心解是否是最优解
  // 这里简单实现，实际上需要和动态规划结果比较
  private checkIfOptimal(amount: number, coins: number[], greedyResult: number): boolean {
    // 特殊情况：如果硬币中包含1，且贪心成功，那么结果一定是最优的
    if (coins.includes(1) && greedyResult !== -1) {
      return true;
    }
    
    // 特殊情况：如果硬币是"规范"的（每个硬币是前一个的倍数），贪心算法总是最优的
    let isCanonical = true;
    for (let i = 1; i < coins.length; i++) {
      if (coins[i-1] % coins[i] !== 0) {
        isCanonical = false;
        break;
      }
    }
    
    if (isCanonical && greedyResult !== -1) {
      return true;
    }
    
    // 一般情况下，我们需要与动态规划结果比较
    // 这里简化处理，返回false表示"不确定是否最优"
    return false;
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