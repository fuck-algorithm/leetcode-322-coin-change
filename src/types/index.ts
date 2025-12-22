/**
 * 算法类型常量
 */
export const AlgorithmType = {
  DP: 'dp',           // 动态规划
  MEMO: 'memo',       // 记忆化搜索
  GREEDY: 'greedy',   // 贪心算法
  BRUTE: 'brute'      // 暴力搜索
} as const;

// 算法类型值类型
export type AlgorithmTypeValue = 'dp' | 'memo' | 'greedy' | 'brute';

// 算法状态常量
export const AlgorithmStatus = {
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed'
} as const;

export type AlgorithmStatusValue = typeof AlgorithmStatus[keyof typeof AlgorithmStatus];

// 播放状态类型
export type PlaybackState = 'playing' | 'paused' | 'stopped';

// 算法步骤接口
export interface AlgorithmStep {
  id: number;                    // 步骤ID
  description: string;           // 步骤描述
  currentAmount?: number;        // 当前处理的金额
  dpTable?: number[];            // DP表状态
  callStack?: CallStackItem[];   // 调用栈
  memo?: Record<number, number>; // 记忆化表
  coinsUsed?: number[];          // 使用的硬币
  exploredPaths?: number[][];    // 探索的路径
  isOptimal?: boolean;           // 是否是最优解
  isCompleted?: boolean;         // 是否完成
  result?: number;               // 结果
  state?: Record<string, unknown>; // 算法状态快照
  codeLineNumber?: number;       // 对应的代码行号（用于代码高亮）
  variables?: Record<string, string | number | boolean | null | undefined>; // 当前变量状态
}

// 调用栈项接口
export interface CallStackItem {
  amount: number;      // 当前处理的金额
  depth: number;       // 递归深度
  result?: number;     // 结果
  isCompleted: boolean; // 是否完成
}

// 硬币零钱问题输入接口
export interface CoinChangeInput {
  coins: number[];  // 可用硬币面值
  amount: number;   // 目标金额
}

// 算法结果接口
export interface AlgorithmResult {
  minCoins: number;   // 最少硬币数
  coinCombination: number[]; // 使用的硬币组合
  isOptimal: boolean; // 是否是最优解
}

// 算法度量指标接口
export interface AlgorithmMetrics {
  stepsCount: number;      // 算法步骤数
  memoryUsage: number;     // 内存使用量(字节)
  exploredStates: number;  // 探索的状态数
  timeToSolution: number;  // 求解时间(毫秒)
}

// 硬币视觉表示
export interface CoinVisualization {
  value: number;
  id: string;
  x?: number;
  y?: number;
  selected?: boolean;
}

// 整体应用状态
export interface AppState {
  currentAlgorithm: AlgorithmTypeValue;
  input: CoinChangeInput;
  playback: PlaybackState;
  steps: AlgorithmStep[];
  result: AlgorithmResult | null;
  metrics: Record<AlgorithmTypeValue, AlgorithmMetrics>;
}

// 算法执行器接口
export interface AlgorithmExecutor {
  initialize(input: CoinChangeInput): void;
  executeStep(): AlgorithmStep | null;
  getAllSteps(): AlgorithmStep[];
  getResult(): AlgorithmResult;
  getMetrics(): AlgorithmMetrics;
}

// 可视化渲染器接口
export interface Renderer {
  render(container: HTMLElement, step: AlgorithmStep, input: CoinChangeInput): void;
  clear(): void;
  resize(width: number, height: number): void;
} 