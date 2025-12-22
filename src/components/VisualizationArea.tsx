import React from 'react';
import DPVisualization from './dp/DPVisualization';
import type { DPStepData } from '../types/dpTypes';

interface VisualizationAreaProps {
  algorithmType: string;
  currentStep: number;
  steps: DPStepData[];
  currentInput: {
    coins: number[];
    amount: number;
  };
  output: {
    minCoins: number;
    possible: boolean;
  };
}

/**
 * 可视化区域组件
 * 根据不同的算法类型显示不同的可视化内容
 */
const VisualizationArea: React.FC<VisualizationAreaProps> = ({
  algorithmType,
  currentStep,
  steps,
  currentInput,
  output
}) => {
  // 如果没有步骤数据，显示引导信息
  if (!steps || steps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-50 rounded-lg p-4">
        <h3 className="text-xl font-bold text-gray-700 mb-2">硬币找零问题可视化</h3>
        <p className="text-gray-600 text-center max-w-md">
          请在左侧控制面板输入硬币面值和目标金额，然后点击"运行"按钮开始可视化。
        </p>
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-700 mb-2">算法说明</h4>
          <p className="text-blue-600 text-sm">
            硬币找零问题是给定一组硬币面值和一个目标金额，找出能够凑出该金额的最少硬币数量。
            这是一个经典的动态规划问题，通过逐步构建最优解来解决。
          </p>
        </div>
      </div>
    );
  }

  // 根据算法类型显示对应的可视化组件
  switch (algorithmType) {
    case 'dp':
      return (
        <DPVisualization 
          currentStep={currentStep}
          steps={steps}
          currentInput={currentInput}
          output={output}
        />
      );
    
    // 可以添加其他算法的可视化组件
    default:
      return (
        <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg">
          <p className="text-gray-500">
            {`未找到算法 "${algorithmType}" 的可视化实现，请选择其他算法。`}
          </p>
        </div>
      );
  }
};

export default VisualizationArea; 