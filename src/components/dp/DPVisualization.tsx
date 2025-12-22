import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import DPHeader from './DPHeader';
import DPTable from './DPTable';
import DPStory from './DPStory';
import DPDescription from './DPDescription';
import type { DPVisualizationProps, DPStepData } from '../../types/dpTypes';

/**
 * 动态规划可视化主组件
 * 负责整合所有子组件并管理布局
 */
const DPVisualization: React.FC<DPVisualizationProps> = ({
  currentStep,
  steps,
  currentInput,
  output
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [stepData, setStepData] = useState<DPStepData | null>(null);

  // 设置可视化区域的边距
  const margin = { top: 20, right: 20, bottom: 20, left: 40 };

  // 当步骤变化时更新数据
  useEffect(() => {
    if (!steps || steps.length === 0 || currentStep >= steps.length) {
      setStepData(null);
      return;
    }

    const currentStepData = steps[currentStep];
    setStepData(currentStepData);
  }, [steps, currentStep]);

  // 调整SVG尺寸以响应窗口变化
  useEffect(() => {
    const handleResize = () => {
      if (svgRef.current) {
        // 获取父容器宽度，高度固定
        const containerWidth = svgRef.current.parentElement?.clientWidth || 800;
        setDimensions({
          width: containerWidth,
          height: 600
        });
      }
    };

    // 初始调整
    handleResize();

    // 监听窗口大小变化
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (!stepData) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-gray-500">暂无可视化数据，请选择算法并运行。</p>
      </div>
    );
  }

  return (
    <div className="visualization-container w-full h-full overflow-auto">
      <svg 
        ref={svgRef} 
        width={dimensions.width} 
        height={dimensions.height}
        className="dp-visualization-svg"
      >
        {/* 头部区域 */}
        <g transform={`translate(${margin.left}, ${margin.top})`}>
          <DPHeader 
            stepData={stepData}
            currentStep={currentStep}
            totalSteps={steps ? steps.length : 0}
            currentInput={currentInput}
            width={dimensions.width}
            margin={margin}
          />
        </g>
        
        {/* 表格区域 */}
        <g transform={`translate(${margin.left}, ${margin.top + 120})`}>
          <DPTable 
            stepData={stepData}
            onCellClick={(index: number) => console.log('Cell clicked:', index)}
            onCellHover={(index: number) => console.log('Cell hover:', index)}
          />
        </g>
        
        {/* 故事解说区域 */}
        <g transform={`translate(${margin.left}, ${margin.top + 300})`}>
          <DPStory 
            stepData={stepData}
            currentStep={currentStep}
            totalSteps={steps ? steps.length : 0}
            width={dimensions.width}
            margin={margin}
          />
        </g>
        
        {/* 详细描述区域 */}
        <g transform={`translate(${margin.left}, ${margin.top + 440})`}>
          <DPDescription 
            stepData={stepData}
            width={dimensions.width}
            margin={margin}
          />
        </g>
      </svg>
    </div>
  );
};

export default DPVisualization; 