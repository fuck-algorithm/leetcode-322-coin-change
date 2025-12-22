import type { 
  AlgorithmExecutor, 
  AlgorithmMetrics, 
  AlgorithmResult, 
  AlgorithmStep, 
  CoinChangeInput 
} from '../../types';

interface BruteState {
  callStack: number[];
  currentAmount: number;
  exploredNodes: {
    [key: number]: {
      visited: boolean;
      result: number | null;
      children: number[];
      parent: number | null;
      path: number[];
      depth: number;
    }
  };
  bestSolution: {
    minCoins: number;
    coinCombination: number[];
  };
  totalExplored: number;
}

export class BruteAlgorithm implements AlgorithmExecutor {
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
  
  // 暴力搜索的辅助数据结构
  private exploredNodes: BruteState['exploredNodes'] = {};
  private bestSolution: BruteState['bestSolution'] = {
    minCoins: Infinity,
    coinCombination: []
  };
  private totalExplored: number = 0;
  private maxDepth: number = 100; // 限制搜索深度，防止无限递归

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
    
    // 初始化搜索节点
    this.exploredNodes = {};
    this.bestSolution = {
      minCoins: Infinity,
      coinCombination: []
    };
    this.totalExplored = 0;
    
    // 初始化根节点
    this.exploredNodes[input.amount] = {
      visited: false,
      result: null,
      children: [],
      parent: null,
      path: [],
      depth: 0
    };
    
    // 添加初始步骤
    this.steps.push({
      id: 0,
      description: '初始化暴力搜索，开始计算金额' + input.amount,
      state: {
        callStack: [input.amount],
        currentAmount: input.amount,
        exploredNodes: JSON.parse(JSON.stringify(this.exploredNodes)),
        bestSolution: { ...this.bestSolution },
        totalExplored: 0
      },
      isCompleted: false
    });
    
    this.generateAllSteps();
  }

  private generateAllSteps(): void {
    const { amount } = this.input;
    
    // 从顶层调用开始记录每一步
    this.bruteCoinChange(amount, [], 0);
    
    // 最终结果
    const minCoins = this.bestSolution.minCoins === Infinity ? -1 : this.bestSolution.minCoins;
    const coinCombination = minCoins === -1 ? [] : this.bestSolution.coinCombination;
    
    // 添加最终结果步骤
    this.steps.push({
      id: this.steps.length,
      description: minCoins === -1 
        ? `无法找到组合凑成金额${amount}` 
        : `找到最优解：使用${minCoins}个硬币，组合为[${coinCombination.join(', ')}]`,
      state: {
        callStack: [],
        currentAmount: amount,
        exploredNodes: JSON.parse(JSON.stringify(this.exploredNodes)),
        bestSolution: { 
          minCoins: minCoins === -1 ? Infinity : minCoins, 
          coinCombination 
        },
        totalExplored: this.totalExplored
      },
      result: minCoins,
      isCompleted: true
    });
    
    // 设置结果
    this.result = {
      minCoins,
      coinCombination,
      isOptimal: true // 暴力搜索一定是最优的（如果有解的话）
    };
    
    this.endTime = performance.now();
    this.metrics.timeToSolution = this.endTime - this.startTime;
    this.metrics.stepsCount = this.steps.length;
    this.metrics.memoryUsage = Object.keys(this.exploredNodes).length * 24; // 估计内存占用（字节）
    this.metrics.exploredStates = this.totalExplored;
  }

  private bruteCoinChange(remain: number, currentCoins: number[], depth: number): number {
    const { coins } = this.input;
    
    // 防止无限递归
    if (depth > this.maxDepth) {
      return -1;
    }
    
    // 基础情况：金额为0
    if (remain === 0) {
      // 更新最优解
      if (currentCoins.length < this.bestSolution.minCoins) {
        this.bestSolution = {
          minCoins: currentCoins.length,
          coinCombination: [...currentCoins]
        };
        
        this.steps.push({
          id: this.steps.length,
          description: `找到新的最优解：使用${currentCoins.length}个硬币，组合为[${currentCoins.join(', ')}]`,
          state: {
            callStack: [remain],
            currentAmount: remain,
            exploredNodes: JSON.parse(JSON.stringify(this.exploredNodes)),
            bestSolution: { ...this.bestSolution },
            totalExplored: this.totalExplored
          },
          isCompleted: false
        });
      }
      
      return currentCoins.length;
    }
    
    // 基础情况：金额为负数
    if (remain < 0) {
      return -1;
    }
    
    // 记录节点信息
    if (!this.exploredNodes[remain]) {
      this.exploredNodes[remain] = {
        visited: false,
        result: null,
        children: [],
        parent: null,
        path: [...currentCoins],
        depth
      };
    }
    
    // 标记为已访问
    this.exploredNodes[remain].visited = true;
    this.totalExplored++;
    
    if (this.totalExplored % 10 === 0) {
      this.steps.push({
        id: this.steps.length,
        description: `已探索${this.totalExplored}个节点，当前金额${remain}，已使用硬币[${currentCoins.join(', ')}]`,
        state: {
          callStack: [remain],
          currentAmount: remain,
          exploredNodes: JSON.parse(JSON.stringify(this.exploredNodes)),
          bestSolution: { ...this.bestSolution },
          totalExplored: this.totalExplored
        },
        isCompleted: false
      });
    }
    
    let minCoins = Infinity;
    
    // 尝试每个硬币
    for (const coin of coins) {
      if (coin <= remain) {
        // 添加子节点关系
        if (!this.exploredNodes[remain].children.includes(remain - coin)) {
          this.exploredNodes[remain].children.push(remain - coin);
        }
        
        if (!this.exploredNodes[remain - coin]) {
          this.exploredNodes[remain - coin] = {
            visited: false,
            result: null,
            children: [],
            parent: remain,
            path: [...currentCoins, coin],
            depth: depth + 1
          };
        }
        
        // 重要的节点记录步骤
        if (remain <= 5 || remain % 5 === 0) {
          this.steps.push({
            id: this.steps.length,
            description: `尝试使用硬币${coin}，计算子问题f(${remain - coin})`,
            state: {
              callStack: [remain],
              currentAmount: remain,
              exploredNodes: JSON.parse(JSON.stringify(this.exploredNodes)),
              bestSolution: { ...this.bestSolution },
              totalExplored: this.totalExplored
            },
            isCompleted: false
          });
        }
        
        // 递归调用
        const nextCoins = [...currentCoins, coin];
        const res = this.bruteCoinChange(remain - coin, nextCoins, depth + 1);
        
        if (res >= 0) {
          minCoins = Math.min(minCoins, res);
          
          // 更新节点结果
          this.exploredNodes[remain].result = minCoins;
        }
      }
    }
    
    // 更新节点结果
    if (minCoins === Infinity) {
      this.exploredNodes[remain].result = -1;
      return -1;
    } else {
      this.exploredNodes[remain].result = minCoins;
      return minCoins;
    }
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