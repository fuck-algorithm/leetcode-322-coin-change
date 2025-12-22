import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { AlgorithmType } from '../../types';
import type { AlgorithmTypeValue } from '../../types';
import DPVisualizer from './dp/DPVisualizer';
import MemoVisualizer from './memo/MemoVisualizer';
import GreedyVisualizer from './greedy/GreedyVisualizer';
import BruteVisualizer from './brute/BruteVisualizer';

interface VisualizationCanvasProps {
  algorithmType: AlgorithmTypeValue;
  currentStep: number;
  steps: any[]; // 我们将使用更具体的类型
  currentInput: {
    coins: number[];
    amount: number;
  };
  output: {
    minCoins: number | null;
    possible: boolean;
  };
  className?: string;
}

/**
 * 可视化画布组件
 * 根据不同算法类型渲染对应的可视化内容
 */
const VisualizationCanvas: React.FC<VisualizationCanvasProps> = ({
  algorithmType,
  currentStep,
  steps,
  currentInput,
  output,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  // 监听容器大小变化，调整画布尺寸
  useEffect(() => {
    if (!containerRef.current) return;
    
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === containerRef.current) {
          const { width, height } = entry.contentRect;
          setDimensions({ width, height });
        }
      }
    });
    
    resizeObserver.observe(containerRef.current);
    
    return () => {
      if (containerRef.current) {
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, []);
  
  // 如果没有步骤数据，显示引导信息
  if (!steps || steps.length === 0) {
    return (
      <div 
        ref={containerRef}
        className={`visualization-canvas flex flex-col items-center justify-center bg-gray-50 rounded-lg p-4 ${className}`}
      >
        <h3 className="text-xl font-bold text-gray-700 mb-2">硬币找零问题可视化</h3>
        <p className="text-gray-600 text-center max-w-md">
          请在控制面板输入硬币面值和目标金额，然后点击"运行"按钮开始可视化。
        </p>
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-blue-700 mb-2">算法说明</h4>
          <p className="text-blue-600 text-sm">
            硬币找零问题是给定一组硬币面值和一个目标金额，找出能够凑出该金额的最少硬币数量。
            根据选择的算法，将展示不同的解题策略和过程。
          </p>
        </div>
      </div>
    );
  }
  
  // 根据算法类型渲染对应的可视化组件
  const renderVisualizer = () => {
    switch (algorithmType) {
      case AlgorithmType.DP:
        return (
          <DPVisualizer
            currentStep={currentStep}
            steps={steps}
            currentInput={currentInput}
            output={output}
            dimensions={dimensions}
          />
        );
      
      case AlgorithmType.MEMO:
        return (
          <MemoVisualizer
            currentStep={currentStep}
            steps={steps}
            currentInput={currentInput}
            output={output}
            dimensions={dimensions}
          />
        );
      
      case AlgorithmType.GREEDY:
        return (
          <GreedyVisualizer
            currentStep={currentStep}
            steps={steps}
            currentInput={currentInput}
            output={output}
            dimensions={dimensions}
          />
        );
      
      case AlgorithmType.BRUTE:
        return (
          <BruteVisualizer
            currentStep={currentStep}
            steps={steps}
            currentInput={currentInput}
            output={output}
            dimensions={dimensions}
          />
        );
      
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">
              {`未找到算法 "${algorithmType}" 的可视化实现，请选择其他算法。`}
            </p>
          </div>
        );
    }
  };
  
  return (
    <div 
      ref={containerRef}
      className={`visualization-canvas w-full h-full overflow-hidden ${className}`}
      data-algorithm-type={algorithmType}
    >
      {renderVisualizer()}
    </div>
  );
};

export default VisualizationCanvas; 