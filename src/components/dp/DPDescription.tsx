import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { DPDescriptionProps } from '../../types/dpTypes';

/**
 * 动态规划算法步骤详细描述组件
 * 显示当前步骤的详细解释和计算过程
 */
const DPDescription: React.FC<DPDescriptionProps> = ({ 
  stepData,
  width,
  margin
}) => {
  const descRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!descRef.current || !stepData) return;

    const descSelection = d3.select(descRef.current);
    descSelection.selectAll('*').remove();

    // 定义描述区域的宽度和高度
    const descWidth = width - margin.left - margin.right;
    const descHeight = 150; // 固定高度

    // 创建描述区域背景
    descSelection.append('rect')
      .attr('width', descWidth)
      .attr('height', descHeight)
      .attr('fill', '#f0f9ff') // 浅蓝色背景
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('stroke', '#bae6fd')
      .attr('stroke-width', 1);

    // 添加描述标题
    descSelection.append('text')
      .attr('x', 15)
      .attr('y', 25)
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('详细步骤解释');

    // 根据当前步骤获取描述内容
    const { currentIndex, dp, coins } = stepData;
    let descText = '';

    if (currentIndex === 0) {
      descText = `<strong>步骤1:</strong> 初始化 dp[0] = 0，因为凑出金额0不需要任何硬币。<br/>
                  <strong>步骤2:</strong> 对于金额 1 到 ${stepData.amount}，我们初始化 dp[i] = Infinity，表示还未找到解。`;
    } else {
      const coinOptions = coins
        .filter((coin: number) => currentIndex - coin >= 0)
        .map((coin: number) => {
          const prevValue = dp[currentIndex - coin];
          const newValue = prevValue === Infinity ? Infinity : prevValue + 1;
          const isSelected = newValue === dp[currentIndex];
          
          return {
            coin,
            prevValue,
            newValue,
            isSelected
          };
        });

      if (coinOptions.length === 0) {
        descText = `<strong>计算 dp[${currentIndex}]:</strong><br/>
                    没有任何硬币可以用来凑出金额 ${currentIndex}，因此 dp[${currentIndex}] = Infinity (表示无解)。`;
      } else {
        descText = `<strong>计算 dp[${currentIndex}]:</strong><br/>
                    我们有以下选择:<br/>`;
        
        coinOptions.forEach((option: any) => {
          descText += `- 使用硬币 ${option.coin}: dp[${currentIndex}] = dp[${currentIndex - option.coin}] + 1 = ${option.prevValue} + 1 = ${option.newValue}`;
          if (option.isSelected) {
            descText += ' <span style="color: #2563eb; font-weight: bold;">(最优解)</span>';
          }
          descText += '<br/>';
        });
        
        descText += `<br/><strong>结论:</strong> dp[${currentIndex}] = ${dp[currentIndex]}`;
      }
    }

    // 添加描述内容 - 使用foreignObject以支持HTML格式
    descSelection.append('foreignObject')
      .attr('x', 15)
      .attr('y', 30)
      .attr('width', descWidth - 30)
      .attr('height', descHeight - 40)
      .append('xhtml:div')
      .style('font-size', '14px')
      .style('line-height', '1.5')
      .style('padding', '5px')
      .style('color', '#0c4a6e')
      .html(descText);

  }, [stepData, width, margin]);

  return <g ref={descRef} className="dp-description"></g>;
};

export default DPDescription; 