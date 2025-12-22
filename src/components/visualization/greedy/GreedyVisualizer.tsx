import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep } from '../../../types';

interface GreedyVisualizerProps {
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
 * 贪心算法可视化组件
 * 可视化贪心选择过程和硬币组合
 */
const GreedyVisualizer: React.FC<GreedyVisualizerProps> = ({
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

    renderGreedyVisualization(svg, step, dimensions, currentInput);
  }, [currentStep, steps, dimensions, currentInput]);

  // 渲染贪心算法可视化
  const renderGreedyVisualization = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    step: AlgorithmStep,
    dimensions: { width: number; height: number },
    input: { coins: number[], amount: number }
  ) => {
    const { width, height } = dimensions;
    const coinsUsed = step.coinsUsed || [];
    const sortedCoins = [...input.coins].sort((a, b) => b - a); // 从大到小排序
    
    // 基本布局
    const topMargin = 60;
    const leftMargin = 40;
    const rightMargin = 40;
    const bottomMargin = 40;
    const coinAreaHeight = height - topMargin - bottomMargin;
    const coinAreaWidth = width - leftMargin - rightMargin;
    
    // 添加标题
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .text('贪心算法 - 优先使用大面额硬币');

    // 显示步骤描述
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 60)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .text(step.description || '');

    // 计算当前状态
    const totalAmount = coinsUsed.reduce((sum, coin) => sum + coin, 0);
    const remainingAmount = input.amount - totalAmount;

    // 绘制硬币选择区域
    const coinSelectionGroup = svg.append('g')
      .attr('transform', `translate(${leftMargin}, ${topMargin})`);
    
    coinSelectionGroup.append('text')
      .attr('x', 0)
      .attr('y', -10)
      .attr('font-size', '16px')
      .text('可用硬币:');

    // 绘制可用硬币
    const coinRadius = Math.min(30, coinAreaWidth / (sortedCoins.length * 3));
    const coins = coinSelectionGroup.selectAll('.coin')
      .data(sortedCoins)
      .enter()
      .append('g')
      .attr('class', 'coin')
      .attr('transform', (_, i) => `translate(${i * coinRadius * 3 + coinRadius}, ${coinRadius})`);

    coins.append('circle')
      .attr('r', coinRadius)
      .attr('fill', (d) => {
        // 不同面额硬币使用不同颜色
        if (d >= 10) return '#ffd700'; // 金色
        if (d >= 5) return '#c0c0c0'; // 银色
        return '#cd7f32'; // 铜色
      })
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .style('filter', 'drop-shadow(2px 2px 2px rgba(0,0,0,0.3))');

    coins.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', coinRadius * 0.7)
      .attr('font-weight', 'bold')
      .text(d => d);

    // 绘制已选择的硬币
    const coinUsageGroup = svg.append('g')
      .attr('transform', `translate(${leftMargin}, ${topMargin + coinRadius * 4})`);
    
    coinUsageGroup.append('text')
      .attr('x', 0)
      .attr('y', -10)
      .attr('font-size', '16px')
      .text('已选择硬币:');
    
    // 计算每种硬币的使用数量
    const coinCounts: Record<number, number> = {};
    coinsUsed.forEach(coin => {
      coinCounts[coin] = (coinCounts[coin] || 0) + 1;
    });

    const usedCoinEntries = Object.entries(coinCounts).sort((a, b) => Number(b[0]) - Number(a[0]));
    
    const usedCoins = coinUsageGroup.selectAll('.used-coin-group')
      .data(usedCoinEntries)
      .enter()
      .append('g')
      .attr('class', 'used-coin-group')
      .attr('transform', (_, i) => `translate(${i * coinRadius * 5 + coinRadius}, ${coinRadius})`);

    // 绘制已使用的硬币及其数量
    usedCoins.append('circle')
      .attr('r', coinRadius)
      .attr('fill', (d) => {
        const value = Number(d[0]);
        if (value >= 10) return '#ffd700';
        if (value >= 5) return '#c0c0c0';
        return '#cd7f32';
      })
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .style('filter', 'drop-shadow(2px 2px 2px rgba(0,0,0,0.3))');

    usedCoins.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('font-size', coinRadius * 0.7)
      .attr('font-weight', 'bold')
      .text(d => d[0]);

    usedCoins.append('text')
      .attr('x', coinRadius * 1.5)
      .attr('y', 0)
      .attr('dominant-baseline', 'middle')
      .attr('font-size', coinRadius * 0.8)
      .text(d => `× ${d[1]}`);

    // 显示状态信息
    const statusGroup = svg.append('g')
      .attr('transform', `translate(${leftMargin}, ${height - bottomMargin})`);
    
    statusGroup.append('text')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text(`当前总额: ${totalAmount} / ${input.amount}`);
    
    statusGroup.append('text')
      .attr('y', 25)
      .attr('font-size', '16px')
      .text(`剩余金额: ${remainingAmount}`);
    
    statusGroup.append('text')
      .attr('y', 50)
      .attr('font-size', '16px')
      .text(`已使用硬币数: ${coinsUsed.length}`);
  };

  return (
    <div className="greedy-visualizer w-full h-full overflow-hidden">
      <svg 
        ref={svgRef} 
        width={dimensions.width}
        height={dimensions.height}
        className="greedy-visualization-svg"
      />
    </div>
  );
};

export default GreedyVisualizer; 