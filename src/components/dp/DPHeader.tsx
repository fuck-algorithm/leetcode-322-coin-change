import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { DPHeaderProps } from '../../types/dpTypes';

/**
 * 动态规划头部组件
 * 显示问题描述和当前步骤信息
 */
const DPHeader: React.FC<DPHeaderProps> = ({ 
  stepData,
  currentStep,
  totalSteps,
  currentInput,
  width,
  margin
}) => {
  const headerRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!headerRef.current || !stepData) return;

    const headerSelection = d3.select(headerRef.current);
    headerSelection.selectAll('*').remove();

    // 定义头部区域的宽度和高度
    const headerWidth = width - margin.left - margin.right;
    const headerHeight = 100; // 固定高度

    // 创建头部区域背景
    headerSelection.append('rect')
      .attr('width', headerWidth)
      .attr('height', headerHeight)
      .attr('fill', '#f9fafb') // 浅灰色背景
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('stroke', '#e5e7eb')
      .attr('stroke-width', 1);

    // 添加标题
    headerSelection.append('text')
      .attr('x', 15)
      .attr('y', 30)
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .text('零钱兑换 - 动态规划算法');

    // 添加问题描述
    headerSelection.append('text')
      .attr('x', 15)
      .attr('y', 55)
      .attr('font-size', '14px')
      .text(`目标金额: ${currentInput.amount} 元，可用硬币: ${currentInput.coins.join('元, ')}元`);

    // 添加当前步骤/总步骤
    headerSelection.append('text')
      .attr('x', 15)
      .attr('y', 80)
      .attr('font-size', '14px')
      .text(`步骤: ${currentStep + 1} / ${totalSteps}`);

    // 添加图例
    const legend = headerSelection.append('g')
      .attr('transform', `translate(${headerWidth - 300}, 30)`);

    // 计算中
    legend.append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 15)
      .attr('height', 15)
      .attr('rx', 3)
      .attr('fill', '#dbeafe');

    legend.append('text')
      .attr('x', 20)
      .attr('y', 12)
      .attr('font-size', '12px')
      .text('计算中');

    // 已计算
    legend.append('rect')
      .attr('x', 100)
      .attr('y', 0)
      .attr('width', 15)
      .attr('height', 15)
      .attr('rx', 3)
      .attr('fill', '#e0f2fe');

    legend.append('text')
      .attr('x', 120)
      .attr('y', 12)
      .attr('font-size', '12px')
      .text('已计算');

    // 未计算
    legend.append('rect')
      .attr('x', 0)
      .attr('y', 20)
      .attr('width', 15)
      .attr('height', 15)
      .attr('rx', 3)
      .attr('fill', '#f9fafb');

    legend.append('text')
      .attr('x', 20)
      .attr('y', 32)
      .attr('font-size', '12px')
      .text('未计算');

    // 无解
    legend.append('rect')
      .attr('x', 100)
      .attr('y', 20)
      .attr('width', 15)
      .attr('height', 15)
      .attr('rx', 3)
      .attr('fill', '#fee2e2');

    legend.append('text')
      .attr('x', 120)
      .attr('y', 32)
      .attr('font-size', '12px')
      .text('无解');

  }, [stepData, currentStep, totalSteps, currentInput, width, margin]);

  return <g ref={headerRef} className="dp-header"></g>;
};

export default DPHeader; 