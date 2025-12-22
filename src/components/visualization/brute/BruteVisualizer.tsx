import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep } from '../../../types';

interface BruteVisualizerProps {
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
 * 暴力搜索算法可视化组件
 * 可视化搜索树和搜索路径
 */
const BruteVisualizer: React.FC<BruteVisualizerProps> = ({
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

    renderBruteVisualization(svg, step, dimensions, currentInput);
  }, [currentStep, steps, dimensions, currentInput]);

  // 渲染暴力搜索可视化
  const renderBruteVisualization = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    step: AlgorithmStep,
    dimensions: { width: number; height: number },
    input: { coins: number[], amount: number }
  ) => {
    const { width, height } = dimensions;
    const exploredPaths = step.exploredPaths || [];
    
    // 基本布局
    const topMargin = 60;
    const leftMargin = 40;
    const rightMargin = 40;
    const bottomMargin = 40;
    
    // 添加标题
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .text('暴力搜索 - 探索所有可能的硬币组合');

    // 显示步骤描述
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 60)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .text(step.description || '');

    if (exploredPaths.length === 0) {
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .text('暂无搜索路径数据');
      return;
    }

    // 绘制搜索树
    const treeGroup = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${topMargin + 40})`);
    
    // 限制显示的路径数量，防止过多
    const maxPathsToShow = 7;
    const pathsToShow = exploredPaths.slice(0, maxPathsToShow);
    
    // 计算树的布局
    const treeHeight = height - topMargin - bottomMargin - 80;
    const maxDepth = Math.max(...pathsToShow.map(path => path.length));
    const levelHeight = treeHeight / maxDepth;
    
    // 绘制搜索路径
    pathsToShow.forEach((path, pathIndex) => {
      const pathWidth = width / (pathsToShow.length + 1);
      const pathX = pathIndex * pathWidth - (width / 2) + (pathWidth / 2);
      
      // 绘制路径线
      for (let i = 0; i < path.length - 1; i++) {
        treeGroup.append('line')
          .attr('x1', pathX)
          .attr('y1', i * levelHeight)
          .attr('x2', pathX)
          .attr('y2', (i + 1) * levelHeight)
          .attr('stroke', path === step.coinsUsed ? '#4caf50' : '#90caf9')
          .attr('stroke-width', path === step.coinsUsed ? 2 : 1);
      }
      
      // 绘制路径节点（硬币）
      path.forEach((coin, coinIndex) => {
        const nodeGroup = treeGroup.append('g')
          .attr('transform', `translate(${pathX}, ${coinIndex * levelHeight})`);
        
        const isHighlighted = path === step.coinsUsed;
        const radius = isHighlighted ? 18 : 15;
        
        nodeGroup.append('circle')
          .attr('r', radius)
          .attr('fill', () => {
            // 不同面额硬币使用不同颜色
            if (coin >= 10) return '#ffd700'; // 金色
            if (coin >= 5) return '#c0c0c0'; // 银色
            return '#cd7f32'; // 铜色
          })
          .attr('stroke', isHighlighted ? '#4caf50' : '#90caf9')
          .attr('stroke-width', isHighlighted ? 2 : 1);
        
        nodeGroup.append('text')
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'middle')
          .attr('font-size', radius * 0.7)
          .attr('font-weight', 'bold')
          .text(coin);
      });
      
      // 显示路径总额
      const pathSum = path.reduce((sum, coin) => sum + coin, 0);
      treeGroup.append('text')
        .attr('x', pathX)
        .attr('y', path.length * levelHeight + 20)
        .attr('text-anchor', 'middle')
        .attr('font-size', '12px')
        .attr('fill', pathSum === input.amount ? '#4caf50' : '#f44336')
        .text(`总额: ${pathSum}/${input.amount}`);
    });
    
    // 显示搜索状态信息
    const statusGroup = svg.append('g')
      .attr('transform', `translate(${leftMargin}, ${height - bottomMargin})`);
    
    statusGroup.append('text')
      .attr('font-size', '14px')
      .attr('font-weight', 'bold')
      .text(`已探索路径数: ${exploredPaths.length}`);
    
    if (step.isOptimal) {
      statusGroup.append('text')
        .attr('y', 25)
        .attr('font-size', '14px')
        .attr('fill', '#4caf50')
        .attr('font-weight', 'bold')
        .text(`已找到最优解: ${step.coinsUsed?.length || 0} 个硬币`);
    }
    
    // 显示注意事项
    if (exploredPaths.length >= maxPathsToShow) {
      svg.append('text')
        .attr('x', width - rightMargin)
        .attr('y', height - bottomMargin)
        .attr('text-anchor', 'end')
        .attr('font-size', '12px')
        .attr('fill', '#757575')
        .text(`注: 仅显示 ${maxPathsToShow} 条搜索路径中的一部分，实际共 ${exploredPaths.length} 条`);
    }
  };

  return (
    <div className="brute-visualizer w-full h-full overflow-hidden">
      <svg 
        ref={svgRef} 
        width={dimensions.width}
        height={dimensions.height}
        className="brute-visualization-svg"
      />
    </div>
  );
};

export default BruteVisualizer; 