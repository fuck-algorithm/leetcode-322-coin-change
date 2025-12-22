import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { DPStoryProps } from '../../types/dpTypes';

/**
 * 动态规划算法故事解说组件
 * 显示当前步骤的算法故事解说
 */
const DPStory: React.FC<DPStoryProps> = ({ 
  stepData,
  currentStep,
  totalSteps,
  width,
  margin
}) => {
  const storyRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!storyRef.current || !stepData) return;

    const storySelection = d3.select(storyRef.current);
    storySelection.selectAll('*').remove();

    // 定义故事区域的宽度和高度
    const storyWidth = width - margin.left - margin.right;
    const storyHeight = 120; // 固定高度

    // 创建故事区域背景
    storySelection.append('rect')
      .attr('width', storyWidth)
      .attr('height', storyHeight)
      .attr('fill', '#f9fafb') // 浅灰色背景
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('stroke', '#e5e7eb')
      .attr('stroke-width', 1);

    // 添加故事标题
    storySelection.append('text')
      .attr('x', 15)
      .attr('y', 25)
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('算法故事解说');

    // 添加当前步骤/总步骤
    storySelection.append('text')
      .attr('x', storyWidth - 15)
      .attr('y', 25)
      .attr('font-size', '14px')
      .attr('text-anchor', 'end')
      .text(`步骤 ${currentStep} / ${totalSteps}`);

    // 根据当前步骤获取故事内容
    const { currentIndex, dp, coins } = stepData;
    let storyText = '';

    if (currentIndex === 0) {
      storyText = '我们从金额为0的情况开始。不需要任何硬币就能凑出0元，因此dp[0] = 0。';
    } else if (dp[currentIndex] === Infinity || dp[currentIndex] === Number.MAX_SAFE_INTEGER) {
      storyText = `尝试凑出金额${currentIndex}元，但经过所有可能的硬币组合，我们发现无法凑出这个金额。`;
    } else {
      const selectedCoin = coins.find((coin: number) => (currentIndex - coin >= 0) && 
        (dp[currentIndex - coin] + 1 === dp[currentIndex]));
      
      if (selectedCoin) {
        storyText = `要凑出${currentIndex}元，我们可以使用一枚${selectedCoin}元硬币，然后凑出剩余的${currentIndex - selectedCoin}元。
        由于dp[${currentIndex - selectedCoin}] = ${dp[currentIndex - selectedCoin]}，所以dp[${currentIndex}] = dp[${currentIndex - selectedCoin}] + 1 = ${dp[currentIndex]}。`;
      } else {
        storyText = `我们正在计算凑出${currentIndex}元所需的最少硬币数。通过比较所有可能的硬币组合，最少需要${dp[currentIndex]}枚硬币。`;
      }
    }

    // 添加故事内容 - 使用foreignObject以支持换行
    storySelection.append('foreignObject')
      .attr('x', 15)
      .attr('y', 30)
      .attr('width', storyWidth - 30)
      .attr('height', storyHeight - 40)
      .append('xhtml:div')
      .style('font-size', '14px')
      .style('line-height', '1.5')
      .style('padding', '5px')
      .style('color', '#374151')
      .html(storyText);

  }, [stepData, currentStep, totalSteps, width, margin]);

  return <g ref={storyRef} className="dp-story"></g>;
};

export default DPStory; 