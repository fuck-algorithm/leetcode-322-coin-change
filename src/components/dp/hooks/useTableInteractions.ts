import { useCallback, useEffect } from 'react';
import * as d3 from 'd3';
import type { DPStepData } from '../../../types/dpTypes';
import { getCoinColor } from '../utils/dpHelpers';

/**
 * 表格交互Hook
 * 处理表格单元格的悬停和点击交互
 */
export function useTableInteractions(
  cells: d3.Selection<any, any, any, any> | null,
  stepData: DPStepData | null
) {
  useEffect(() => {
    if (!cells || !stepData) return;

    // 创建tooltip元素（如果不存在）
    let tooltip = d3.select('body').select('.dp-tooltip');
    if (tooltip.empty()) {
      tooltip = d3.select('body')
        .append('div')
        .attr('class', 'dp-tooltip')
        .style('position', 'absolute')
        .style('visibility', 'hidden')
        .style('background-color', 'white')
        .style('border', '1px solid #d1d5db')
        .style('padding', '8px')
        .style('border-radius', '6px')
        .style('box-shadow', '0 2px 6px rgba(0, 0, 0, 0.1)')
        .style('z-index', '1000')
        .style('max-width', '250px')
        .style('font-size', '14px')
        .style('pointer-events', 'none') as any;
    }

    // 创建点击通知元素（如果不存在）
    let notification = d3.select('body').select('.dp-notification');
    if (notification.empty()) {
      notification = d3.select('body')
        .append('div')
        .attr('class', 'dp-notification')
        .style('position', 'absolute')
        .style('visibility', 'hidden')
        .style('background-color', 'white')
        .style('border', '1px solid #93c5fd')
        .style('padding', '12px')
        .style('border-radius', '8px')
        .style('box-shadow', '0 4px 12px rgba(59, 130, 246, 0.2)')
        .style('z-index', '1001')
        .style('max-width', '350px')
        .style('font-size', '14px')
        .style('cursor', 'pointer')
        .style('line-height', '1.5') as any;
    }

    // 设置交互
    const setupInteractions = () => {
      cells.on('mouseover', function(event: MouseEvent, d: number) {
        const index = cells.nodes().indexOf(this);
        const { dp, coins, coinChoices } = stepData;
        
        // 显示tooltip
        tooltip
          .style('visibility', 'visible')
          .style('left', `${event.pageX + 15}px`)
          .style('top', `${event.pageY - 10}px`);
        
        // 设置tooltip内容
        let content = `<div style="font-weight: bold; margin-bottom: 5px; color: #1e40af">金额: ${index} 元</div>`;
        
        if (index === 0) {
          content += `<div>不需要硬币 (金额为0)</div>`;
        } else if (dp[index] === Infinity || dp[index] === Number.MAX_SAFE_INTEGER) {
          content += `<div style="color: #ef4444">❌ 无法用给定硬币凑出此金额</div>`;
        } else {
          content += `<div style="color: #059669">✅ 需要 ${dp[index]} 个硬币</div>`;
          
          // 显示硬币组合
          if (coinChoices && index in coinChoices) {
            let amount = index;
            let usedCoins: number[] = [];
            
            while (amount > 0) {
              const coin = coinChoices[amount];
              usedCoins.push(coin);
              amount -= coin;
            }
            
            content += `<div style="margin-top: 5px">最佳硬币组合:</div>`;
            content += `<div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px">`;
            
            // 为每个硬币创建一个图标
            usedCoins.forEach(coin => {
              const coinColor = getCoinColor(coin);
              content += `<div style="background-color: ${coinColor}; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold">${coin}</div>`;
            });
            
            content += `</div>`;
          }
        }
        
        // 添加提示
        content += `<div style="margin-top: 8px; font-size: 12px; color: #6b7280">💡 点击查看详细信息</div>`;
        
        tooltip.html(content);
        
        // 高亮当前单元格
        d3.select(this).select('rect')
          .style('stroke', '#3b82f6')
          .style('stroke-width', 2)
          .style('filter', 'drop-shadow(0 0 5px rgba(59, 130, 246, 0.5))');
      });
      
      cells.on('mouseout', function() {
        // 隐藏tooltip
        tooltip.style('visibility', 'hidden');
        
        // 恢复单元格样式
        const index = cells.nodes().indexOf(this);
        d3.select(this).select('rect')
          .style('stroke', index === stepData.currentIndex ? '#2563eb' : '#d1d5db')
          .style('stroke-width', index === stepData.currentIndex ? 2 : 1)
          .style('filter', index === stepData.currentIndex ? 'drop-shadow(0 0 3px rgba(37, 99, 235, 0.5))' : 'none');
      });
      
      cells.on('click', function(event: MouseEvent, d: number) {
        const index = cells.nodes().indexOf(this);
        const { dp, coins, coinChoices } = stepData;
        
        // 显示通知框
        notification
          .style('visibility', 'visible')
          .style('left', `${event.pageX + 15}px`)
          .style('top', `${event.pageY - 10}px`);
        
        // 设置通知框内容
        let content = `<div style="font-weight: bold; margin-bottom: 8px; color: #1e40af">金额: ${index} 元</div>`;
        
        if (index === 0) {
          content += `<p>金额为0时不需要任何硬币，所以答案是0。</p>`;
          content += `<p>这是动态规划的基础情况，我们从这里开始构建其他解。</p>`;
        } else if (dp[index] === Infinity || dp[index] === Number.MAX_SAFE_INTEGER) {
          content += `<p>无法用给定的硬币凑出 ${index} 元。</p>`;
          content += `<p>这意味着没有任何硬币组合可以精确地组成这个金额。</p>`;
        } else {
          content += `<p>凑出 ${index} 元需要最少 <strong>${dp[index]}</strong> 个硬币。</p>`;
          
          // 显示硬币组合
          if (coinChoices && index in coinChoices) {
            let amount = index;
            let usedCoins: number[] = [];
            
            while (amount > 0) {
              const coin = coinChoices[amount];
              usedCoins.push(coin);
              amount -= coin;
            }
            
            content += `<p>最佳组合方式: `;
            content += usedCoins.join(' + ');
            content += ` = ${index} 元</p>`;
            
            // 解释
            content += `<p>我们：</p>`;
            amount = index;
            let step = 1;
            while (amount > 0) {
              const coin = coinChoices[amount];
              const newAmount = amount - coin;
              content += `<p>${step}. 使用一个 ${coin} 元硬币，还需凑出 ${newAmount} 元</p>`;
              amount = newAmount;
              step++;
            }
          }
        }
        
        content += `<p style="margin-top: 10px; text-align: center; color: #6b7280; font-size: 12px">(点击此通知关闭)</p>`;
        
        notification.html(content);
        
        // 点击通知框关闭
        notification.on('click', function() {
          notification.style('visibility', 'hidden');
        });
      });
    };
    
    setupInteractions();
    
    // 清理函数
    return () => {
      cells.on('mouseover', null);
      cells.on('mouseout', null);
      cells.on('click', null);
    };
  }, [cells, stepData]);

  return null;
} 