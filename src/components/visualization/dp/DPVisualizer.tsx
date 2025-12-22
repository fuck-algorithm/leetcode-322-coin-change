import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep } from '../../../types';

interface DPVisualizerProps {
  currentStep: number;
  steps: AlgorithmStep[];
  currentInput: {
    coins: number[];
    amount: number;
  };
  output: {
    minCoins: number | null;
    possible: boolean;
  };
  dimensions: {
    width: number;
    height: number;
  };
}

/**
 * 动态规划算法可视化组件
 * 可视化DP表格填充过程和状态变化
 */
const DPVisualizer: React.FC<DPVisualizerProps> = ({
  currentStep,
  steps,
  currentInput,
  output,
  dimensions
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  // 根据当前步骤更新可视化
  useEffect(() => {
    if (!svgRef.current || !steps || steps.length === 0) return;
    
    // 确保currentStep在有效范围内
    const validStep = Math.max(0, Math.min(currentStep, steps.length - 1));
    const step = steps[validStep];
    
    if (!step) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    renderDPVisualization(svg, step, dimensions);
  }, [currentStep, steps, dimensions]);

  // 渲染DP可视化
  const renderDPVisualization = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    step: AlgorithmStep,
    dimensions: { width: number; height: number }
  ) => {
    const { width, height } = dimensions;
    const dpTable = step.dpTable || [];
    
    if (dpTable.length === 0) {
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .text('暂无DP表数据');
      return;
    }

    // 基本配置
    const cellSize = Math.min(50, (width - 100) / (dpTable.length + 1));
    const topMargin = 80; // 增加顶部边距以容纳步骤描述
    const leftMargin = 60;

    // 添加标题
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .text('动态规划表 - 每个金额需要的最少硬币数');
    
    // 添加步骤描述
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 50)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .attr('fill', '#666')
      .text(step.description || '');

    // 绘制表格单元格
    const cells = svg.append('g')
      .attr('transform', `translate(${leftMargin}, ${topMargin})`)
      .selectAll('.dp-cell')
      .data(dpTable)
      .enter()
      .append('g')
      .attr('class', 'dp-cell')
      .attr('transform', (_, i) => `translate(${i * cellSize}, 0)`);

    // 添加单元格背景矩形
    cells.append('rect')
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('fill', (_, i) => i === step.currentAmount ? '#e3f2fd' : '#ffffff')
      .attr('stroke', (_, i) => i === step.currentAmount ? '#1565c0' : '#e0e0e0')
      .attr('stroke-width', (_, i) => i === step.currentAmount ? 2 : 1)
      .attr('rx', 4); // 添加圆角

    // 添加单元格索引
    cells.append('text')
      .attr('x', cellSize / 2)
      .attr('y', -10)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .text((_, i) => `${i}`);

    // 添加单元格值
    cells.append('text')
      .attr('x', cellSize / 2)
      .attr('y', cellSize / 2)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', '14px')
      .attr('font-weight', (_, i) => i === step.currentAmount ? 'bold' : 'normal')
      .attr('fill', (d) => d === Infinity ? '#e53935' : '#000000')
      .text((d) => d === Infinity ? '∞' : d);
  };

  return (
    <div className="dp-visualizer w-full h-full overflow-hidden">
      <svg 
        ref={svgRef} 
        width={dimensions.width}
        height={dimensions.height}
        className="dp-visualization-svg"
      />
    </div>
  );
};

export default DPVisualizer; 