/**
 * 动态规划步骤数据
 */
export interface DPStepData {
  /** 当前步骤的索引 */
  currentIndex: number;
  /** 目标金额 */
  amount: number;
  /** 可用硬币面值 */
  coins: number[];
  /** 动态规划数组 */
  dp: number[];
  /** 每个金额的最优硬币选择 */
  coinChoices?: { [key: number]: number };
}

/**
 * 动态规划可视化组件的Props
 */
export interface DPVisualizationProps {
  /** 当前步骤 */
  currentStep: number;
  /** 所有步骤数据 */
  steps: DPStepData[];
  /** 当前输入 (硬币和目标金额) */
  currentInput: {
    coins: number[];
    amount: number;
  };
  /** 输出结果 */
  output: {
    minCoins: number;
    possible: boolean;
  };
}

/**
 * 动态规划头部组件的Props
 */
export interface DPHeaderProps {
  /** 当前步骤数据 */
  stepData: DPStepData;
  /** 当前步骤 */
  currentStep: number;
  /** 总步骤数 */
  totalSteps: number;
  /** 当前输入 */
  currentInput: {
    coins: number[];
    amount: number;
  };
  /** SVG宽度 */
  width: number;
  /** SVG边距 */
  margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

/**
 * 动态规划表格组件的Props
 */
export interface DPTableProps {
  /** 当前步骤数据 */
  stepData: DPStepData;
  /** 单元格点击回调 */
  onCellClick?: (index: number) => void;
  /** 单元格悬停回调 */
  onCellHover?: (index: number) => void;
}

/**
 * 动态规划故事解说组件的Props
 */
export interface DPStoryProps {
  /** 当前步骤数据 */
  stepData: DPStepData;
  /** 当前步骤 */
  currentStep: number;
  /** 总步骤数 */
  totalSteps: number;
  /** SVG宽度 */
  width: number;
  /** SVG边距 */
  margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

/**
 * 动态规划步骤描述组件的Props
 */
export interface DPDescriptionProps {
  /** 当前步骤数据 */
  stepData: DPStepData;
  /** SVG宽度 */
  width: number;
  /** SVG边距 */
  margin: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

/**
 * 动态规划单元格类型
 */
export interface DPCell {
  /** 金额 */
  amount: number;
  /** 需要的最少硬币数 */
  minCoins: number;
  /** 是否已计算 */
  calculated: boolean;
  /** 使用的硬币 */
  coinsUsed?: number[];
}

// 定义布局边距类型
export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

// 定义输入参数类型
export interface DPInput {
  coins: number[];
  amount: number;
}

// 定义输出结果类型
export interface DPOutput {
  minCoins: number;
  coinCombination?: number[];
}

// 定义动态规划可视化组件通用Props
export interface DPComponentProps {
  stepData: DPStepData;
  width?: number;
  height?: number;
  margin?: Margin;
}

// 定义表格组件Props
export interface DPTableProps extends DPComponentProps {
  onCellClick?: (index: number) => void;
  onCellHover?: (index: number) => void;
}

// 定义故事组件Props
export interface DPStoryProps extends DPComponentProps {}

// 定义描述组件Props
export interface DPDescriptionProps extends DPComponentProps {} 