import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep } from '../../../types';

interface MemoVisualizerProps {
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
 * 记忆化搜索算法可视化组件
 * 可视化递归调用栈和记忆化表
 */
const MemoVisualizer: React.FC<MemoVisualizerProps> = ({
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

    renderMemoVisualization(svg, step, dimensions);
  }, [currentStep, steps, dimensions]);

  // 渲染记忆化搜索可视化
  const renderMemoVisualization = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    step: AlgorithmStep,
    dimensions: { width: number; height: number }
  ) => {
    const { width, height } = dimensions;
    const callStack = step.callStack || [];
    const memo = step.memo || {};
    
    if (callStack.length === 0 && Object.keys(memo).length === 0) {
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .text('暂无记忆化搜索数据');
      return;
    }

    // 绘制布局
    const leftWidth = width * 0.4; // 调用栈区域宽度
    const rightWidth = width * 0.6; // 记忆表区域宽度
    const topMargin = 60;
    const leftMargin = 30;

    // 添加标题
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .text('记忆化搜索 - 递归调用栈与记忆表');

    // 绘制分隔线
    svg.append('line')
      .attr('x1', leftWidth)
      .attr('y1', topMargin)
      .attr('x2', leftWidth)
      .attr('y2', height - 30)
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 2);

    // 绘制调用栈
    const callStackGroup = svg.append('g')
      .attr('transform', `translate(${leftMargin}, ${topMargin})`);
    
    callStackGroup.append('text')
      .attr('x', leftWidth / 2 - leftMargin)
      .attr('y', -20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .text('递归调用栈');

    // 绘制调用帧
    const stackItemHeight = Math.min(60, (height - topMargin - 60) / Math.max(callStack.length, 1));
    const stackWidth = leftWidth - leftMargin * 2;
    
    const stackItems = callStackGroup.selectAll('.stack-item')
      .data(callStack)
      .enter()
      .append('g')
      .attr('class', 'stack-item')
      .attr('transform', (_, i) => `translate(0, ${i * stackItemHeight})`);

    stackItems.append('rect')
      .attr('width', stackWidth)
      .attr('height', stackItemHeight - 2)
      .attr('fill', (d) => d.isCompleted ? '#e8f5e9' : '#fff3e0')
      .attr('stroke', (d) => d.isCompleted ? '#66bb6a' : '#ffa726')
      .attr('stroke-width', 1)
      .attr('rx', 4);

    stackItems.append('text')
      .attr('x', stackWidth / 2)
      .attr('y', stackItemHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', '14px')
      .text(d => `计算 dp(${d.amount})` + (d.result !== undefined ? ` = ${d.result}` : ''));

    // 绘制记忆表
    const memoGroup = svg.append('g')
      .attr('transform', `translate(${leftWidth + leftMargin}, ${topMargin})`);
    
    memoGroup.append('text')
      .attr('x', (rightWidth - leftMargin) / 2)
      .attr('y', -20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .text('记忆化表');

    const memoEntries = Object.entries(memo);
    const cellSize = Math.min(50, (rightWidth - leftMargin * 2) / 8); // 每行最多8个
    const cellsPerRow = Math.floor((rightWidth - leftMargin * 2) / cellSize);

    const memoItems = memoGroup.selectAll('.memo-item')
      .data(memoEntries)
      .enter()
      .append('g')
      .attr('class', 'memo-item')
      .attr('transform', (_, i) => `translate(${(i % cellsPerRow) * cellSize}, ${Math.floor(i / cellsPerRow) * cellSize})`);

    memoItems.append('rect')
      .attr('width', cellSize - 2)
      .attr('height', cellSize - 2)
      .attr('fill', '#e8f5e9')
      .attr('stroke', '#66bb6a')
      .attr('stroke-width', 1)
      .attr('rx', 2);

    memoItems.append('text')
      .attr('x', (cellSize - 2) / 2)
      .attr('y', (cellSize - 2) / 3)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .text(d => `dp(${d[0]})`);

    memoItems.append('text')
      .attr('x', (cellSize - 2) / 2)
      .attr('y', (cellSize - 2) * 2/3)
      .attr('text-anchor', 'middle')
      .attr('font-weight', 'bold')
      .attr('font-size', '12px')
      .text(d => `${d[1]}`);
  };

  return (
    <div className="memo-visualizer w-full h-full overflow-hidden">
      <svg 
        ref={svgRef} 
        width={dimensions.width}
        height={dimensions.height}
        className="memo-visualization-svg"
      />
    </div>
  );
};

export default MemoVisualizer; 