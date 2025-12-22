# 动态规划可视化优化实现 - 第一阶段

这个文档详细描述动态规划可视化优化的第一阶段实现，包括DP表格视觉增强、算法步骤详细解释和基本交互功能。

## 1. 实现目标

第一阶段的实现重点是：

1. **DP表格视觉增强**：改进表格样式和单元格展示方式，增加视觉差异化
2. **算法步骤详细解释**：添加更详细的文字说明和状态变化提示
3. **基本交互功能**：实现单元格悬停效果和基本的信息展示

## 2. 重构渲染函数

第一阶段需要对`renderDPVisualization`函数进行重构，将其拆分为多个模块化函数：

```typescript
const renderDPVisualization = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, step: any, input: any) => {
  try {
    const { dp, currentAmount, currentCoin, previousValue, currentValue, bestCombinations } = step.state || {};
    
    if (!dp) {
      renderNoDataVisualization(svg);
      return;
    }
    
    // 清除现有内容
    svg.selectAll("*").remove();

    // 创建布局
    const layout = createDPLayout(svg, dp.length);
    
    // 渲染各部分内容
    renderDPHeader(layout.header, step, input);
    renderDPTable(layout.table, dp, currentAmount, currentCoin, previousValue, currentValue, bestCombinations);
    renderDPDescription(layout.description, step);
    
    // 添加基本交互
    addDPTableInteractions(svg, layout, step, input);
  } catch (error) {
    console.error('DP可视化错误:', error);
    renderErrorVisualization(svg, error);
  }
};
```

## 3. 布局创建

创建合理的布局区域，为后续阶段的功能扩展做好准备：

```typescript
const createDPLayout = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, tableLength: number) => {
  const svgWidth = parseInt(svg.attr('width') || '800', 10);
  const svgHeight = parseInt(svg.attr('height') || '600', 10);
  
  const headerHeight = 60;
  const descriptionHeight = 80;
  const tableHeight = 120;
  
  const header = svg.append('g')
    .attr('class', 'dp-header')
    .attr('transform', `translate(0, 0)`);
    
  const table = svg.append('g')
    .attr('class', 'dp-table')
    .attr('transform', `translate(0, ${headerHeight})`);
    
  const description = svg.append('g')
    .attr('class', 'dp-description')
    .attr('transform', `translate(0, ${headerHeight + tableHeight + 20})`);
    
  return {
    header,
    table,
    description,
    dimensions: {
      width: svgWidth,
      height: svgHeight,
      headerHeight,
      tableHeight,
      descriptionHeight
    }
  };
};
```

## 4. DP表格标题和信息区域

优化标题区域，添加更多算法信息和图例：

```typescript
const renderDPHeader = (header: d3.Selection<SVGGElement, unknown, null, undefined>, step: any, input: any) => {
  const { coins, amount } = input;
  const { currentAmount } = step.state || {};
  
  // 算法标题
  header.append('text')
    .attr('x', 0)
    .attr('y', 15)
    .attr('font-size', '18px')
    .attr('font-weight', 'bold')
    .text('动态规划算法 - 零钱兑换');
  
  // 当前输入信息
  header.append('text')
    .attr('x', 0)
    .attr('y', 40)
    .attr('font-size', '14px')
    .text(`目标金额: ${amount}, 可用硬币: [${coins.join(', ')}]`);
  
  // 步骤信息
  header.append('text')
    .attr('x', 400)
    .attr('y', 15)
    .attr('font-size', '14px')
    .text(`步骤: ${step.id + 1}`);
  
  // 简单图例
  const legend = header.append('g')
    .attr('transform', 'translate(400, 25)');
  
  // 当前处理单元格图例
  legend.append('rect')
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', '#f0f9ff')
    .attr('stroke', '#3b82f6')
    .attr('rx', 2);
  
  legend.append('text')
    .attr('x', 20)
    .attr('y', 12)
    .attr('font-size', '12px')
    .text('当前处理单元格');
  
  // 已计算单元格图例
  legend.append('rect')
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', 'white')
    .attr('stroke', '#e5e7eb')
    .attr('rx', 2)
    .attr('transform', 'translate(150, 0)');
  
  legend.append('text')
    .attr('x', 170)
    .attr('y', 12)
    .attr('font-size', '12px')
    .text('已计算单元格');
  
  // 未计算单元格图例
  legend.append('rect')
    .attr('width', 15)
    .attr('height', 15)
    .attr('fill', '#f3f4f6')
    .attr('stroke', '#e5e7eb')
    .attr('rx', 2)
    .attr('transform', 'translate(270, 0)');
  
  legend.append('text')
    .attr('x', 290)
    .attr('y', 12)
    .attr('font-size', '12px')
    .text('未计算单元格');
};
```

## 5. 增强的DP表格渲染

优化表格单元格渲染，增强视觉差异化：

```typescript
const renderDPTable = (tableArea: d3.Selection<SVGGElement, unknown, null, undefined>, dp: number[], currentAmount: number, currentCoin: number, previousValue: number, currentValue: number, bestCombinations: number[][]) => {
  const cellWidth = 60;
  const cellHeight = 60;
  const fontSize = 16;
  
  // 绘制表格标题
  tableArea.append('text')
    .attr('x', (dp.length * cellWidth) / 2)
    .attr('y', -20)
    .attr('text-anchor', 'middle')
    .attr('font-size', '16px')
    .attr('font-weight', 'bold')
    .text('动态规划表 (dp[i] = 凑成金额i所需的最少硬币数)');
  
  // 绘制表格
  const table = tableArea.append('g')
    .attr('transform', `translate(0, 10)`);
  
  // 绘制单元格
  const cells = table.selectAll('.dp-cell')
    .data(dp)
    .enter()
    .append('g')
    .attr('class', 'dp-cell')
    .attr('transform', (_, i) => `translate(${i * cellWidth}, 0)`);
  
  // 绘制单元格矩形 - 增强视觉效果
  cells.append('rect')
    .attr('width', cellWidth)
    .attr('height', cellHeight)
    .attr('fill', (d, i) => {
      // 根据单元格状态设置不同背景色
      if (i === currentAmount) return '#f0f9ff';  // 当前处理单元格
      if (d === Infinity) return '#f3f4f6';  // 未计算单元格
      return 'white';  // 已计算单元格
    })
    .attr('stroke', (d, i) => {
      if (i === currentAmount) return '#3b82f6';
      return '#e5e7eb';
    })
    .attr('stroke-width', (d, i) => i === currentAmount ? 2 : 1)
    .attr('rx', 4)  // 圆角矩形
    .attr('ry', 4);
  
  // 绘制单元格索引
  cells.append('text')
    .attr('x', cellWidth / 2)
    .attr('y', cellHeight / 4)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('font-size', `${fontSize - 4}px`)
    .attr('fill', '#6b7280')
    .text((_, i) => `dp[${i}]`);
  
  // 绘制单元格值
  cells.append('text')
    .attr('x', cellWidth / 2)
    .attr('y', cellHeight * 3 / 5)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .attr('font-size', `${fontSize}px`)
    .attr('font-weight', 'bold')
    .attr('fill', (d: number) => {
      if (d === Infinity) return '#ef4444';  // 无穷大为红色
      if (d === 0) return '#10b981';  // 0为绿色
      return '#000000';  // 其他为黑色
    })
    .text((d: number) => d === Infinity ? '∞' : d);
  
  // 如果有硬币组合信息，为单元格添加简单的硬币组合指示
  cells.each(function(d, i) {
    const cell = d3.select(this);
    if (d !== Infinity && d > 0 && bestCombinations && bestCombinations[i]) {
      const combination = bestCombinations[i];
      if (combination.length > 0) {
        cell.append('text')
          .attr('x', cellWidth / 2)
          .attr('y', cellHeight * 4 / 5)
          .attr('text-anchor', 'middle')
          .attr('font-size', '10px')
          .attr('fill', '#6b7280')
          .text(`[${combination.join(',')}]`);
      }
    }
  });
  
  // 如果当前单元格有状态变化，添加变化指示器
  if (currentAmount !== undefined && previousValue !== undefined && currentValue !== undefined && previousValue !== currentValue) {
    const currentCell = cells.filter((_, i) => i === currentAmount);
    
    currentCell.append('path')
      .attr('d', `M ${cellWidth - 15} ${cellHeight - 15} L ${cellWidth - 5} ${cellHeight - 15} L ${cellWidth - 10} ${cellHeight - 5} Z`)
      .attr('fill', previousValue > currentValue ? '#10b981' : '#ef4444')
      .attr('stroke', 'none');
  }
};
```

## 6. 详细的步骤描述区域

增强步骤描述，更详细地解释当前执行的步骤：

```typescript
const renderDPDescription = (descriptionArea: d3.Selection<SVGGElement, unknown, null, undefined>, step: any) => {
  const { currentAmount, currentCoin, previousValue, currentValue } = step.state || {};
  
  // 基本描述
  descriptionArea.append('text')
    .attr('x', 0)
    .attr('y', 20)
    .attr('font-size', '16px')
    .attr('font-weight', 'bold')
    .text('步骤解释:');
  
  // 详细步骤描述
  descriptionArea.append('text')
    .attr('x', 0)
    .attr('y', 45)
    .attr('font-size', '14px')
    .text(step.description);
  
  // 如果有状态变化，添加额外的变化解释
  if (currentAmount !== undefined && currentCoin !== undefined) {
    let changeText = '';
    
    if (previousValue !== undefined && currentValue !== undefined && previousValue !== currentValue) {
      const changeType = previousValue > currentValue ? '减少' : '增加';
      changeText = `将dp[${currentAmount}]从${previousValue === Infinity ? '∞' : previousValue}更新为${currentValue}，${changeType}了硬币使用数量。`;
    } else {
      changeText = `检查使用${currentCoin}元硬币是否能改善解，结果未改变。`;
    }
    
    descriptionArea.append('text')
      .attr('x', 0)
      .attr('y', 70)
      .attr('font-size', '14px')
      .attr('fill', '#3b82f6')
      .text(changeText);
  }
};
```

## 7. 基本交互功能

添加单元格悬停效果和信息提示：

```typescript
const addDPTableInteractions = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, layout: any, step: any, input: any) => {
  const { table } = layout;
  const { dp, bestCombinations } = step.state || {};
  
  // 创建悬停提示框
  const tooltip = d3.select('body')
    .append('div')
    .attr('class', 'dp-tooltip')
    .style('position', 'absolute')
    .style('padding', '10px')
    .style('background', 'white')
    .style('border', '1px solid #ddd')
    .style('border-radius', '4px')
    .style('box-shadow', '0 1px 3px rgba(0,0,0,0.1)')
    .style('font-size', '14px')
    .style('pointer-events', 'none')
    .style('opacity', 0);
  
  // 为单元格添加交互效果
  table.selectAll('.dp-cell')
    .on('mouseover', function(event, d, i) {
      const index = i ?? this.__data__?.["index"] ?? d3.select(this).datum();
      // 当鼠标悬停在单元格上时显示提示
      tooltip.transition()
        .duration(200)
        .style('opacity', 0.9);
      
      let tooltipContent = `<div><strong>金额: ${index}</strong></div>`;
      tooltipContent += `<div>最少硬币数: ${dp[index] === Infinity ? '无法凑成' : dp[index]}</div>`;
      
      if (bestCombinations && bestCombinations[index] && dp[index] !== Infinity) {
        tooltipContent += `<div>硬币组合: [${bestCombinations[index].join(', ')}]</div>`;
      }
      
      tooltip.html(tooltipContent)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 28) + 'px');
      
      // 高亮显示当前单元格
      d3.select(this).select('rect')
        .transition()
        .duration(300)
        .attr('stroke', '#3b82f6')
        .attr('stroke-width', 2);
    })
    .on('mouseout', function() {
      // 当鼠标移出时隐藏提示
      tooltip.transition()
        .duration(500)
        .style('opacity', 0);
      
      // 恢复单元格样式
      const index = this.__data__?.["index"] ?? d3.select(this).datum();
      const isCurrentCell = index === step.state?.currentAmount;
      
      d3.select(this).select('rect')
        .transition()
        .duration(300)
        .attr('stroke', isCurrentCell ? '#3b82f6' : '#e5e7eb')
        .attr('stroke-width', isCurrentCell ? 2 : 1);
    });
  
  // 清理函数 - 确保tooltip在组件卸载时被移除
  return () => {
    tooltip.remove();
  };
};
```

## 8. 添加CSS样式

在项目的CSS文件中添加必要的样式：

```css
/* 添加到src/styles/visualization.css中 */
.dp-tooltip {
  position: absolute;
  padding: 10px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  font-size: 14px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 1000;
}

.dp-cell:hover {
  cursor: pointer;
}
```

## 9. 关键技术点

1. **模块化设计**：
   - 将大函数拆分为多个小函数，每个函数专注于一个渲染任务
   - 创建清晰的布局结构，为后续功能扩展做准备

2. **视觉设计增强**：
   - 使用不同的颜色和样式区分单元格状态
   - 添加视觉指示器显示值的变化
   - 使用圆角和阴影增强美观性

3. **交互性**：
   - 添加鼠标悬停效果，显示详细信息
   - 提供视觉反馈，增强用户体验

4. **数据呈现**：
   - 添加更丰富的文字描述
   - 在合适的位置显示硬币组合信息

## 10. 测试计划

在实现完成后，需要进行以下测试：

1. **功能测试**：
   - 验证表格绘制是否正确
   - 检查单元格颜色和样式是否按预期变化
   - 验证悬停提示是否正常工作

2. **边界条件测试**：
   - 测试表格为空的情况
   - 测试表格非常长的情况
   - 测试无解的情况

3. **数据一致性测试**：
   - 确保显示的数据与算法计算结果一致
   - 验证硬币组合显示是否正确

## 11. 下一步工作

完成第一阶段后，将进入第二阶段的开发，重点关注：

1. 状态转移箭头的实现
2. 计算过程气泡的添加
3. 状态转移公式区域的创建

这些功能将进一步增强动态规划过程的可视化效果，使算法执行更加直观易懂。 