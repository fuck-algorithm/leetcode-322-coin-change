# 动态规划可视化优化实现 - 第二阶段

本文档详细描述动态规划可视化优化的第二阶段实现，重点关注状态转移箭头、计算过程气泡和状态转移公式区域的实现。

## 1. 实现目标

第二阶段的实现重点是：

1. **依赖箭头可视化**：通过箭头展示DP状态转移的依赖关系
2. **计算过程气泡**：以气泡形式清晰展示计算公式和过程
3. **状态转移公式区域**：展示并高亮当前应用的状态转移方程

这三个功能将直观呈现动态规划的核心机制——状态转移过程，帮助用户理解算法执行的内在逻辑。

## 2. 布局扩展

在第一阶段的基础上，我们需要扩展布局，增加状态转移区域：

```typescript
const createDPLayout = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, tableLength: number) => {
  const svgWidth = parseInt(svg.attr('width') || '800', 10);
  const svgHeight = parseInt(svg.attr('height') || '600', 10);
  
  const headerHeight = 60;
  const tableHeight = 120;
  const transitionHeight = 150;
  const descriptionHeight = 80;
  
  const header = svg.append('g')
    .attr('class', 'dp-header')
    .attr('transform', `translate(0, 0)`);
    
  const table = svg.append('g')
    .attr('class', 'dp-table')
    .attr('transform', `translate(0, ${headerHeight})`);
  
  // 新增状态转移区域
  const transition = svg.append('g')
    .attr('class', 'dp-transition')
    .attr('transform', `translate(0, ${headerHeight + tableHeight + 20})`);
    
  const description = svg.append('g')
    .attr('class', 'dp-description')
    .attr('transform', `translate(0, ${headerHeight + tableHeight + transitionHeight + 40})`);
    
  return {
    header,
    table,
    transition, // 新增状态转移区域
    description,
    dimensions: {
      width: svgWidth,
      height: svgHeight,
      headerHeight,
      tableHeight,
      transitionHeight,
      descriptionHeight
    }
  };
};
```

## 3. 更新主渲染函数

更新主渲染函数，增加对状态转移区域的渲染：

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

    // 创建扩展布局
    const layout = createDPLayout(svg, dp.length);
    
    // 渲染各部分内容
    renderDPHeader(layout.header, step, input);
    renderDPTable(layout.table, dp, currentAmount, currentCoin, previousValue, currentValue, bestCombinations);
    
    // 新增：渲染状态转移区域
    renderDPTransition(layout.transition, step, input);
    
    // 如果有依赖关系，绘制箭头
    if (currentAmount !== undefined && currentCoin !== undefined) {
      renderDependencyArrows(layout.table, currentAmount, currentCoin, dp);
    }
    
    renderDPDescription(layout.description, step);
    
    // 添加基本交互
    addDPTableInteractions(svg, layout, step, input);
  } catch (error) {
    console.error('DP可视化错误:', error);
    renderErrorVisualization(svg, error);
  }
};
```

## 4. 状态转移公式区域

实现状态转移公式区域，清晰展示DP方程：

```typescript
const renderDPTransition = (transitionArea: d3.Selection<SVGGElement, unknown, null, undefined>, step: any, input: any) => {
  const { currentAmount, currentCoin, previousValue, currentValue } = step.state || {};
  const { coins } = input || {};
  
  // 标题
  transitionArea.append('text')
    .attr('x', 0)
    .attr('y', 20)
    .attr('font-size', '16px')
    .attr('font-weight', 'bold')
    .text('状态转移过程:');
  
  // 状态转移方程
  const formula = transitionArea.append('g')
    .attr('class', 'formula-area')
    .attr('transform', 'translate(0, 40)');
  
  formula.append('text')
    .attr('x', 0)
    .attr('y', 10)
    .attr('font-size', '14px')
    .attr('font-weight', 'bold')
    .text('状态转移方程:');
  
  const equationText = formula.append('text')
    .attr('x', 120)
    .attr('y', 10)
    .attr('font-size', '14px');
  
  // 分段显示方程，便于高亮特定部分
  equationText.append('tspan')
    .text('dp[i] = min(');
  
  equationText.append('tspan')
    .text('dp[i]')
    .attr('fill', currentAmount !== undefined ? '#3b82f6' : '#000000');
  
  equationText.append('tspan')
    .text(', ');
  
  equationText.append('tspan')
    .text('dp[i - coin] + 1')
    .attr('fill', currentAmount !== undefined && currentCoin !== undefined ? '#3b82f6' : '#000000');
  
  equationText.append('tspan')
    .text(')');
  
  // 如果当前步骤有状态转移计算，显示具体计算过程
  if (currentAmount !== undefined && currentCoin !== undefined && previousValue !== undefined) {
    const calculation = transitionArea.append('g')
      .attr('class', 'calculation-area')
      .attr('transform', 'translate(0, 70)');
    
    // 具体计算过程标题
    calculation.append('text')
      .attr('x', 0)
      .attr('y', 10)
      .attr('font-size', '14px')
      .attr('font-weight', 'bold')
      .text('当前计算:');
    
    // 具体计算公式
    const dependentIndex = currentAmount - currentCoin;
    const dependentValue = dependentIndex >= 0 ? step.state.dp[dependentIndex] : Infinity;
    
    const calcText = calculation.append('text')
      .attr('x', 80)
      .attr('y', 10)
      .attr('font-size', '14px');
    
    calcText.append('tspan')
      .text(`dp[${currentAmount}] = min(`);
    
    calcText.append('tspan')
      .text(`${previousValue === Infinity ? '∞' : previousValue}`)
      .attr('fill', '#ef4444');
    
    calcText.append('tspan')
      .text(', ');
    
    calcText.append('tspan')
      .text(`dp[${currentAmount - currentCoin}]`)
      .attr('fill', '#3b82f6');
    
    calcText.append('tspan')
      .text(' + 1) = min(');
    
    calcText.append('tspan')
      .text(`${previousValue === Infinity ? '∞' : previousValue}`)
      .attr('fill', '#ef4444');
    
    calcText.append('tspan')
      .text(', ');
    
    calcText.append('tspan')
      .text(`${dependentValue === Infinity ? '∞' : dependentValue} + 1`)
      .attr('fill', '#3b82f6');
    
    calcText.append('tspan')
      .text(') = ');
    
    calcText.append('tspan')
      .text(`${currentValue === Infinity ? '∞' : currentValue}`)
      .attr('font-weight', 'bold')
      .attr('fill', previousValue !== currentValue ? '#10b981' : '#000000');
    
    // 结论解释
    const explanation = transitionArea.append('g')
      .attr('class', 'explanation-area')
      .attr('transform', 'translate(0, 100)');
    
    let explanationText = '';
    if (previousValue === currentValue) {
      explanationText = `使用${currentCoin}元硬币没有改善解，保持dp[${currentAmount}] = ${currentValue === Infinity ? '∞' : currentValue}`;
    } else if (dependentValue === Infinity) {
      explanationText = `无法计算，因为dp[${dependentIndex}]为∞`;
    } else {
      explanationText = `使用${currentCoin}元硬币后，找到更优解：dp[${currentAmount}] = ${currentValue}`;
    }
    
    explanation.append('text')
      .attr('x', 0)
      .attr('y', 10)
      .attr('font-size', '14px')
      .attr('fill', '#6b7280')
      .text(explanationText);
  }
  
  // 绘制计算气泡（如果有状态转移）
  if (currentAmount !== undefined && currentCoin !== undefined && previousValue !== undefined) {
    renderCalculationBubble(transitionArea, step);
  }
};
```

## 5. 依赖箭头绘制

实现依赖箭头，直观展示状态之间的依赖关系：

```typescript
const renderDependencyArrows = (tableArea: d3.Selection<SVGGElement, unknown, null, undefined>, currentAmount: number, currentCoin: number, dp: number[]) => {
  const dependentIndex = currentAmount - currentCoin;
  
  // 只有当依赖的索引有效时才绘制箭头
  if (dependentIndex >= 0 && dependentIndex < dp.length) {
    const cellWidth = 60;
    const cellHeight = 60;
    
    // 计算箭头起点和终点
    const startX = dependentIndex * cellWidth + cellWidth / 2;
    const startY = cellHeight + 5;
    
    const endX = currentAmount * cellWidth + cellWidth / 2;
    const endY = cellHeight - 5;
    
    // 控制点，使箭头有一定弧度
    const controlX = (startX + endX) / 2;
    const controlY = startY + 30;
    
    // 绘制箭头路径
    const arrowPath = `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
    
    // 绘制箭头
    const arrow = tableArea.append('g')
      .attr('class', 'dependency-arrow')
      .attr('transform', 'translate(0, 10)'); // 偏移量与表格相同
    
    // 箭头路径
    arrow.append('path')
      .attr('d', arrowPath)
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4 2')
      .attr('marker-end', 'url(#arrowhead)');
    
    // 添加箭头标记
    const defs = tableArea.append('defs');
    
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 8)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', '#3b82f6');
    
    // 添加标签，显示依赖关系
    arrow.append('text')
      .attr('x', controlX + 10)
      .attr('y', controlY - 5)
      .attr('font-size', '12px')
      .attr('fill', '#3b82f6')
      .attr('text-anchor', 'middle')
      .text(`+1 (${currentCoin}元)`);
    
    // 添加动画效果
    arrow.style('opacity', 0)
      .transition()
      .duration(300)
      .style('opacity', 1);
  }
};
```

## 6. 计算过程气泡

实现计算过程气泡，形象展示计算结果：

```typescript
const renderCalculationBubble = (transitionArea: d3.Selection<SVGGElement, unknown, null, undefined>, step: any) => {
  const { currentAmount, currentCoin, previousValue, currentValue } = step.state || {};
  
  // 定义气泡尺寸和位置
  const bubbleX = 400;
  const bubbleY = 60;
  const bubbleWidth = 150;
  const bubbleHeight = 80;
  const bubbleRadius = 10;
  
  // 创建气泡容器
  const bubble = transitionArea.append('g')
    .attr('class', 'calculation-bubble')
    .attr('transform', `translate(${bubbleX}, ${bubbleY})`);
  
  // 绘制气泡背景
  bubble.append('rect')
    .attr('width', bubbleWidth)
    .attr('height', bubbleHeight)
    .attr('rx', bubbleRadius)
    .attr('ry', bubbleRadius)
    .attr('fill', '#f8fafc')
    .attr('stroke', '#e2e8f0')
    .attr('stroke-width', 1);
  
  // 绘制气泡尾部
  bubble.append('path')
    .attr('d', 'M 20 0 L 10 -15 L 30 -5 Z')
    .attr('fill', '#f8fafc')
    .attr('stroke', '#e2e8f0')
    .attr('stroke-width', 1);
  
  // 气泡标题
  bubble.append('text')
    .attr('x', 10)
    .attr('y', 20)
    .attr('font-size', '12px')
    .attr('font-weight', 'bold')
    .text('计算结果:');
  
  // 计算公式
  const dependentIndex = currentAmount - currentCoin;
  const dependentValue = dependentIndex >= 0 ? step.state.dp[dependentIndex] : Infinity;
  let resultText = '';
  
  if (dependentValue === Infinity) {
    resultText = '无法计算 (∞ + 1 = ∞)';
  } else {
    resultText = `${dependentValue} + 1 = ${dependentValue + 1}`;
  }
  
  bubble.append('text')
    .attr('x', 10)
    .attr('y', 40)
    .attr('font-size', '12px')
    .text(resultText);
  
  // 结论文本
  let conclusionText = '';
  if (previousValue === currentValue) {
    conclusionText = '不更新 (当前已是最优解)';
  } else {
    conclusionText = `更新为 ${currentValue}`;
  }
  
  bubble.append('text')
    .attr('x', 10)
    .attr('y', 60)
    .attr('font-size', '12px')
    .attr('font-weight', 'bold')
    .attr('fill', previousValue !== currentValue ? '#10b981' : '#6b7280')
    .text(conclusionText);
  
  // 添加动画效果
  bubble.style('opacity', 0)
    .transition()
    .duration(500)
    .style('opacity', 1);
};
```

## 7. 表格交互功能增强

增强表格单元格的交互功能，在鼠标悬停时显示依赖关系：

```typescript
const addDPTableInteractions = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, layout: any, step: any, input: any) => {
  const { table } = layout;
  const { dp, bestCombinations } = step.state || {};
  const { coins } = input || {};
  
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
      
      // 增加依赖关系信息
      if (dp[index] !== Infinity && dp[index] > 0) {
        tooltipContent += `<div class="tooltip-dependencies"><strong>可能的状态转移:</strong></div>`;
        let hasDependencies = false;
        
        coins.forEach((coin: number) => {
          const prevIndex = index - coin;
          if (prevIndex >= 0) {
            hasDependencies = true;
            tooltipContent += `<div>dp[${index}] ← dp[${prevIndex}] + 1 (使用${coin}元硬币)</div>`;
          }
        });
        
        if (!hasDependencies) {
          tooltipContent += `<div>无法通过状态转移得到</div>`;
        }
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
      
      // 高亮显示依赖关系
      highlightDependencies(table, index, coins, dp);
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
      
      // 移除临时绘制的依赖箭头
      table.selectAll('.temp-dependency-arrow').remove();
    });
  
  // 清理函数 - 确保tooltip在组件卸载时被移除
  return () => {
    tooltip.remove();
  };
};

const highlightDependencies = (tableArea: d3.Selection<SVGGElement, unknown, null, undefined>, index: number, coins: number[], dp: number[]) => {
  // 移除之前的临时箭头
  tableArea.selectAll('.temp-dependency-arrow').remove();
  
  // 对于每一个可能的硬币面额，检查是否有依赖关系
  coins.forEach(coin => {
    const dependentIndex = index - coin;
    
    // 只有当依赖的索引有效时才绘制临时箭头
    if (dependentIndex >= 0 && dependentIndex < dp.length) {
      const cellWidth = 60;
      const cellHeight = 60;
      
      // 计算箭头起点和终点
      const startX = dependentIndex * cellWidth + cellWidth / 2;
      const startY = cellHeight + 5;
      
      const endX = index * cellWidth + cellWidth / 2;
      const endY = cellHeight - 5;
      
      // 控制点，使箭头有一定弧度
      const controlX = (startX + endX) / 2;
      const controlY = startY + 30;
      
      // 绘制箭头路径
      const arrowPath = `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
      
      // 绘制临时箭头
      const tempArrow = tableArea.append('g')
        .attr('class', 'temp-dependency-arrow')
        .attr('transform', 'translate(0, 10)'); // 偏移量与表格相同
      
      // 箭头路径
      tempArrow.append('path')
        .attr('d', arrowPath)
        .attr('fill', 'none')
        .attr('stroke', '#9ca3af')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '3 3')
        .attr('marker-end', 'url(#temp-arrowhead)');
      
      // 添加临时箭头标记
      if (!tableArea.select('#temp-arrowhead').node()) {
        const defs = tableArea.append('defs');
        
        defs.append('marker')
          .attr('id', 'temp-arrowhead')
          .attr('viewBox', '0 0 10 10')
          .attr('refX', 8)
          .attr('refY', 5)
          .attr('markerWidth', 6)
          .attr('markerHeight', 6)
          .attr('orient', 'auto')
          .append('path')
          .attr('d', 'M 0 0 L 10 5 L 0 10 z')
          .attr('fill', '#9ca3af');
      }
      
      // 淡入动画
      tempArrow.style('opacity', 0)
        .transition()
        .duration(200)
        .style('opacity', 0.6);
    }
  });
};
```

## 8. CSS样式增强

在项目的CSS文件中增加新的样式：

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
  max-width: 250px;
}

.dp-tooltip .tooltip-dependencies {
  margin-top: 5px;
  padding-top: 5px;
  border-top: 1px solid #eee;
}

.dp-cell:hover {
  cursor: pointer;
}

.dependency-arrow path {
  transition: stroke-width 0.3s ease;
}

.dependency-arrow path:hover {
  stroke-width: 3;
}

.calculation-bubble {
  pointer-events: none;
}
```

## 9. 关键技术点

1. **可视化状态转移**：
   - 使用箭头清晰展示单元格之间的依赖关系
   - 通过颜色和动画突出显示当前计算步骤
   - 增加临时箭头效果，在悬停时显示潜在依赖

2. **公式区域设计**：
   - 清晰展示状态转移方程
   - 高亮显示当前使用的方程部分
   - 提供详细的计算过程和结果解释

3. **计算气泡**：
   - 使用气泡图形直观展示计算过程
   - 添加动画效果增强视觉吸引力
   - 使用颜色编码表示计算结果的变化

4. **交互扩展**：
   - 在悬停提示中增加依赖关系信息
   - 通过临时箭头直观展示单元格依赖
   - 提供更丰富的视觉反馈

## 10. 测试计划

在实现完成后，需要进行以下测试：

1. **功能测试**：
   - 验证箭头连接是否正确
   - 检查计算公式显示是否准确
   - 验证气泡内容是否与计算步骤一致

2. **边界条件测试**：
   - 测试无依赖关系时的显示
   - 测试依赖单元格超出范围的情况
   - 测试计算结果为无穷大的情况

3. **交互测试**：
   - 测试鼠标悬停显示临时依赖箭头
   - 测试气泡动画效果是否流畅
   - 验证高亮效果是否正常工作

## 11. 下一步工作

完成第二阶段后，将进入第三阶段的开发，重点关注：

1. 硬币图形表示
2. 硬币组合动画
3. 组合更新效果

这些功能将进一步完善动态规划可视化，使算法的执行过程和结果更加直观易懂。 