import type { 
  AlgorithmExecutor, 
  AlgorithmMetrics, 
  AlgorithmResult, 
  AlgorithmStep, 
  CoinChangeInput 
} from '../../types';

interface MemoState {
  memo: number[];
  callStack: number[];
  currentAmount: number;
  exploredTree: {
    [key: number]: {
      visited: boolean;
      result: number | null;
      children: number[];
      parent: number | null;
    }
  };
  usedCoins: {
    [key: number]: number[];
  };
}

export class MemoAlgorithm implements AlgorithmExecutor {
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
  
  // 记忆化搜索的辅助数据结构
  private memo: number[] = [];
  private exploredTree: MemoState['exploredTree'] = {};
  private usedCoins: MemoState['usedCoins'] = {};
  private callHistory: number[][] = [];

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
    
    // 初始化记忆化数组，用-2表示未计算状态
    this.memo = new Array(input.amount + 1).fill(-2);
    this.exploredTree = {};
    this.usedCoins = {};
    this.callHistory = [];
    
    // 初始化搜索树结构
    for (let i = 0; i <= input.amount; i++) {
      this.exploredTree[i] = {
        visited: false,
        result: null,
        children: [],
        parent: null
      };
    }
    
    // 添加初始步骤
    this.steps.push({
      id: 0,
      description: '初始化记忆化搜索，开始计算金额' + input.amount,
      state: {
        memo: [...this.memo],
        callStack: [input.amount],
        currentAmount: input.amount,
        exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
        usedCoins: {}
      },
      isCompleted: false
    });
    
    this.generateAllSteps();
  }

  private generateAllSteps(): void {
    const { amount } = this.input;
    
    // 从顶层调用开始记录每一步
    this.simulateRecursion(amount, []);
    
    // 从记忆化数组中获取结果
    const minCoins = this.memo[amount];
    
    // 构建最优硬币组合
    const coinCombination = this.usedCoins[amount] || [];
    
    // 添加最终结果步骤
    this.steps.push({
      id: this.steps.length,
      description: minCoins === -1 
        ? `无法找到组合凑成金额${amount}` 
        : `找到最优解：使用${minCoins}个硬币，组合为[${coinCombination.join(', ')}]`,
      state: {
        memo: [...this.memo],
        callStack: [],
        currentAmount: amount,
        exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
        usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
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
    this.metrics.memoryUsage = (amount + 1) * 4; // 估计memo数组的内存占用（字节）
    this.metrics.exploredStates = Object.values(this.exploredTree).filter(node => node.visited).length;
  }

  private simulateRecursion(remain: number, callStack: number[]): number {
    const { coins } = this.input;
    
    // 基础情况：金额为0
    if (remain === 0) {
      this.memo[remain] = 0;
      this.exploredTree[remain].visited = true;
      this.exploredTree[remain].result = 0;
      this.usedCoins[remain] = [];
      
      this.steps.push({
        id: this.steps.length,
        description: '基础情况：金额为0需要0个硬币',
        state: {
          memo: [...this.memo],
          callStack: [...callStack, remain],
          currentAmount: remain,
          exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
          usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
        },
        isCompleted: false
      });
      
      return 0;
    }
    
    // 基础情况：金额为负数
    if (remain < 0) {
      this.steps.push({
        id: this.steps.length,
        description: `金额为负数${remain}，无效组合`,
        state: {
          memo: [...this.memo],
          callStack: [...callStack, remain],
          currentAmount: remain,
          exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
          usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
        },
        isCompleted: false
      });
      
      return -1;
    }
    
    // 检查备忘录
    if (this.memo[remain] !== -2) {
      this.steps.push({
        id: this.steps.length,
        description: `从备忘录获取金额${remain}的结果：${this.memo[remain]}`,
        state: {
          memo: [...this.memo],
          callStack: [...callStack, remain],
          currentAmount: remain,
          exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
          usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
        },
        isCompleted: false
      });
      
      return this.memo[remain];
    }
    
    // 标记当前节点为已访问
    this.exploredTree[remain].visited = true;
    
    // 尝试每个硬币
    let minCoins = Infinity;
    let bestCoin = -1;
    
    for (const coin of coins) {
      // 记录调用栈
      const newCallStack = [...callStack, remain];
      this.callHistory.push(newCallStack);
      
      // 添加子节点关系
      if (!this.exploredTree[remain].children.includes(remain - coin)) {
        this.exploredTree[remain].children.push(remain - coin);
      }
      
      if (remain - coin >= 0) {
        this.exploredTree[remain - coin].parent = remain;
      }
      
      this.steps.push({
        id: this.steps.length,
        description: `尝试使用硬币${coin}，计算子问题f(${remain - coin})`,
        state: {
          memo: [...this.memo],
          callStack: newCallStack,
          currentAmount: remain,
          exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
          usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
        },
        isCompleted: false
      });
      
      // 递归调用
      const res = this.simulateRecursion(remain - coin, newCallStack);
      
      if (res >= 0) {
        if (res + 1 < minCoins) {
          minCoins = res + 1;
          bestCoin = coin;
          
          this.steps.push({
            id: this.steps.length,
            description: `使用硬币${coin}更新金额${remain}的最优解为${minCoins}`,
            state: {
              memo: [...this.memo],
              callStack: newCallStack,
              currentAmount: remain,
              exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
              usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
            },
            isCompleted: false
          });
        }
      }
    }
    
    // 更新备忘录
    this.memo[remain] = minCoins === Infinity ? -1 : minCoins;
    this.exploredTree[remain].result = this.memo[remain];
    
    // 更新使用的硬币
    if (this.memo[remain] !== -1 && bestCoin !== -1) {
      this.usedCoins[remain] = [...(this.usedCoins[remain - bestCoin] || []), bestCoin];
    }
    
    this.steps.push({
      id: this.steps.length,
      description: `完成金额${remain}的计算，结果为${this.memo[remain]}，${
        this.memo[remain] === -1 ? '无法凑出该金额' : `需要${this.memo[remain]}个硬币`
      }`,
      state: {
        memo: [...this.memo],
        callStack: callStack,
        currentAmount: remain,
        exploredTree: JSON.parse(JSON.stringify(this.exploredTree)),
        usedCoins: JSON.parse(JSON.stringify(this.usedCoins))
      },
      isCompleted: false
    });
    
    return this.memo[remain];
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