# 记忆化搜索可视化分镜设计（自顶向下）

## 分镜设计

1. **初始化场景**:
   - 中央显示一个递归树的框架，根节点为F(amount)
   - 左侧显示备忘录数组memo，初始全部为空（未计算状态）
   - 右侧显示递归函数的伪代码，关键部分高亮
   - 底部显示硬币数组和递归调用栈的可视化
   - 动画效果：递归树框架从上而下展开

2. **递归开始动画**:
   - 根节点F(amount)被激活（光晕效果）
   - 右侧代码对应行高亮显示
   - 显示递归调用：F(amount) → 尝试各个硬币
   - 例如amount=11, coins=[1,2,5]时：
     - F(11)分裂为三个子问题：F(10), F(9), F(6)
     - 箭头指示调用关系，标注使用的硬币面额
     - 调用栈区域显示新增的函数调用

3. **深度优先搜索过程**:
   - 动画跟随DFS顺序展示递归过程
   - 例如，先完整展开F(10)的所有分支：
     - F(10) → F(9), F(8), F(5)
     - F(9) → F(8), F(7), F(4)
     - 直到达到基础情况F(0)或负值
   - 已访问的节点使用不同颜色标记
   - 递归树逐渐展开，节点状态变化有动画效果

4. **备忘录更新与剪枝**:
   - 当子问题F(i)计算完成时，备忘录memo[i]更新
   - 动画效果：
     - 递归树中的节点显示计算结果
     - 备忘录数组对应位置填充结果（颜色变化效果）
     - 从子节点到父节点的结果传递用动画箭头表示
   - 当再次遇到相同子问题时：
     - 高亮显示备忘录中已有的结果
     - 动画展示"剪枝"效果（跳过重复计算）
     - 显示节省的计算量（例如："节省了23次递归调用"）

5. **重复子问题的可视化**:
   - 特别标记递归树中的重复节点（例如多个地方都计算F(5)）
   - 使用虚线连接这些重复节点，表示它们是相同的子问题
   - 动画展示备忘录带来的优化：
     - 没有备忘录时的完整递归树（指数级大小）
     - 有备忘录时的优化递归树（线性大小）
   - 右侧显示计算量对比（调用次数、时间复杂度）

6. **结果回溯与路径构建**:
   - 从根节点到基础情况的最优路径高亮显示
   - 动画效果：沿最优路径回溯，收集使用的硬币
   - 例如amount=11时的最优路径：
     - F(11) → F(6) → F(1) → F(0)
     - 使用硬币：5, 5, 1
   - 最终结果：显示最少硬币数和组合方式
   - 添加视觉效果：路径上的硬币逐个放入结果区域

7. **交互细节**:
   - 点击递归树的任意节点，展示该子问题的完整计算过程
   - 拖动时间轴，可以观察递归树的构建过程
   - 提供"仅显示关键路径"选项，简化复杂递归树的显示
   - 允许用户手动展开/折叠递归树的分支

## 当前实现状态

目前的记忆化搜索可视化基于`src/components/VisualizationArea.tsx`中的`renderMemoVisualization`函数，实现了基本的调用栈展示，但缺少递归树的绘制和复杂的动画效果。

### 现有实现：
```typescript
const renderMemoVisualization = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, step: any, input: any) => {
  try {
    const { callStack, memo, currentAmount } = step;
    
    if (!callStack || !memo) {
      renderNoDataVisualization(svg);
      return;
    }
    
    // 绘制标题
    svg.append('text')
      .attr('x', width / 2 - 40)
      .attr('y', -10)
      .attr('text-anchor', 'middle')
      .attr('font-size', '20px')
      .attr('font-weight', 'bold')
      .text('记忆化搜索递归树');
    
    // 绘制调用栈
    const stackWidth = 200;
    const stackItemHeight = 40;
    const stackContainer = svg.append('g')
      .attr('transform', `translate(${width - stackWidth - 40}, 20)`);
    
    stackContainer.append('text')
      .attr('x', 0)
      .attr('y', -5)
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('调用栈');
    
    const stackItems = stackContainer.selectAll('.stack-item')
      .data(callStack)
      .enter()
      .append('g')
      .attr('class', 'stack-item')
      .attr('transform', (_, i) => `translate(0, ${i * (stackItemHeight + 5)})`);
    
    stackItems.append('rect')
      .attr('width', stackWidth)
      .attr('height', stackItemHeight)
      .attr('fill', (d: any) => d.isCompleted ? '#f0fdf4' : '#f0f9ff')
      .attr('stroke', (d: any) => d.isCompleted ? '#22c55e' : '#3b82f6')
      .attr('stroke-width', 1)
      .attr('rx', 4);
    
    stackItems.append('text')
      .attr('x', 10)
      .attr('y', stackItemHeight / 2)
      .attr('dominant-baseline', 'middle')
      .attr('font-size', '14px')
      .text((d: any) => `coinChange(${d.amount}) → ${d.result !== undefined ? d.result : '?'}`);
    
    // 绘制步骤描述
    svg.append('text')
      .attr('x', 20)
      .attr('y', height - 40)
      .attr('font-size', '16px')
      .text(step.description);
  } catch (error) {
    console.error('记忆化搜索可视化错误:', error);
    renderErrorVisualization(svg, error);
  }
};
```

## 待优化项
1. 实现完整的递归树可视化，展示调用关系
2. 添加备忘录数组的可视化展示
3. 添加节点状态变化的动画效果
4. 实现重复子问题的标记和剪枝效果
5. 添加计算量比较的可视化
6. 实现最优路径高亮和回溯动画
7. 增加交互功能，如节点点击和展开/折叠控制
8. 优化大规模递归树的显示方式 