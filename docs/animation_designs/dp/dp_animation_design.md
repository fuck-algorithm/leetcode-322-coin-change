# 动态规划可视化分镜设计

## 分镜设计

1. **初始化场景**:
   - 显示一个表格，横轴为金额（0到amount），纵轴显示"最少硬币数"
   - 表格初始状态：dp[0]=0（绿色高亮），其他位置显示为∞（浅灰色）
   - 右侧显示状态转移方程：`dp[i] = min(dp[i], dp[i - coin] + 1)`，公式使用数学排版
   - 底部显示当前硬币数组：例如 `coins = [1, 2, 5]`
   - 动画效果：表格淡入，公式从右侧滑入

2. **第一轮迭代（金额=1）**:
   - 当前金额高亮显示，表格中的金额1列变为黄色背景
   - 动画效果：显示三个计算气泡，分别尝试使用不同面额的硬币
   - 计算过程动画：
     - 尝试coin=1：`dp[1] = min(∞, dp[1-1]+1) = min(∞, 0+1) = 1`
       - 箭头从dp[0]指向dp[1]，表示依赖关系
       - 显示+1的操作（表示使用了一枚coin=1的硬币）
     - 尝试coin=2：`无法使用，因为2>1`
     - 尝试coin=5：`无法使用，因为5>1`
   - 结果更新：dp[1]从∞变为1（绿色闪烁效果）
   - 右侧显示：已使用硬币组合 [1]，硬币总数：1

3. **第二轮迭代（金额=2）**:
   - 当前金额高亮，表格中的金额2列变为黄色背景
   - 计算过程动画：
     - 尝试coin=1：`dp[2] = min(∞, dp[2-1]+1) = min(∞, 1+1) = 2`
       - 箭头从dp[1]指向dp[2]
       - 硬币组合变为[1,1]的可视化
     - 尝试coin=2：`dp[2] = min(2, dp[2-2]+1) = min(2, 0+1) = 1`
       - 箭头从dp[0]指向dp[2]
       - 硬币组合变为[2]的可视化
     - 尝试coin=5：`无法使用，因为5>2`
   - 结果更新：dp[2]从2变为1（绿色闪烁效果）
   - 右侧更新：最优硬币组合变为[2]，硬币总数：1
   - 添加视觉提示：表示dp[2]已找到全局最优解

4. **关键示例动画（金额=11，完整流程）**:
   - 逐步展示所有中间状态的填充过程
   - 特别突出关键转折点：
     - dp[5] = 1（使用一枚5元硬币）
     - dp[10] = 2（使用两枚5元硬币）
     - dp[11] = 3（使用两枚5元硬币和一枚1元硬币）
   - 动态显示最优组合的变化过程
   - 在dp[11]处添加特殊标记，表示目标金额

5. **回溯构建最优解**:
   - 从dp[amount]开始向前回溯
   - 动画效果：金额逐步减少，同时显示选择的硬币
   - 例如amount=11时：
     - 11-5=6，选择一枚5元硬币，剩余金额6
     - 6-5=1，选择一枚5元硬币，剩余金额1
     - 1-1=0，选择一枚1元硬币，剩余金额0
   - 最终结果：展示最优组合[5,5,1]和最少硬币数3
   - 添加视觉效果：硬币堆叠动画，显示最终组合

6. **特殊情况处理**:
   - 展示无解情况：例如coins=[2]，amount=3
   - 动画显示填表过程，但dp[3]依然是∞
   - 结果展示：返回-1，并提示"无法找到有效组合"

7. **交互细节**:
   - 鼠标悬停在表格单元格上，显示详细计算过程
   - 点击某个单元格，展示其依赖的前序状态和计算过程
   - 在进度条上标记关键节点（如第一次找到有效解、最优解发生变化等）

## 当前实现状态

目前的动态规划可视化实现基于`src/components/VisualizationArea.tsx`中的`renderDPVisualization`函数，简单展示了动态规划表格，但缺乏上述分镜中描述的动画效果和交互功能。

### 现有实现：
```typescript
const renderDPVisualization = (svg: d3.Selection<SVGGElement, unknown, null, undefined>, step: any, input: any) => {
  try {
    const { dp, currentAmount } = step.state || {};
    
    if (!dp) {
      renderNoDataVisualization(svg);
      return;
    }
    
    const cellWidth = 60;
    const cellHeight = 60;
    const fontSize = 16;
    
    // 绘制表格标题
    svg.append('text')
      .attr('x', (dp.length * cellWidth) / 2)
      .attr('y', -20)
      .attr('text-anchor', 'middle')
      .attr('font-size', '20px')
      .attr('font-weight', 'bold')
      .text('动态规划表 (dp[i] = 凑成金额i所需的最少硬币数)');
    
    // 绘制表格
    const table = svg.append('g')
      .attr('transform', `translate(0, 10)`);
    
    // 绘制单元格
    const cells = table.selectAll('.dp-cell')
      .data(dp)
      .enter()
      .append('g')
      .attr('class', 'dp-cell')
      .attr('transform', (_, i) => `translate(${i * cellWidth}, 0)`);
    
    // 绘制单元格矩形
    cells.append('rect')
      .attr('width', cellWidth)
      .attr('height', cellHeight)
      .attr('fill', (_, i) => i === currentAmount ? '#f0f9ff' : 'white')
      .attr('stroke', (_, i) => i === currentAmount ? '#3b82f6' : '#e5e7eb')
      .attr('stroke-width', (_, i) => i === currentAmount ? 2 : 1);
    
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
      .attr('fill', (d: any) => d === Infinity ? '#ef4444' : (d > 0 ? '#000000' : '#10b981'))
      .text((d: any) => d === Infinity ? '∞' : d);
    
    // 绘制步骤描述
    svg.append('text')
      .attr('x', 0)
      .attr('y', cellHeight + 50)
      .attr('font-size', '16px')
      .text(step.description);
  } catch (error) {
    console.error('DP可视化错误:', error);
    renderErrorVisualization(svg, error);
  }
};
```

## 待优化项
1. 添加表格初始化的淡入动画
2. 实现公式的滑入效果
3. 添加单元格状态变化的动画效果
4. 添加依赖关系箭头和计算过程气泡
5. 实现硬币组合的可视化
6. 增加回溯过程的动画
7. 优化交互细节，如鼠标悬停和点击效果
8. 增强特殊情况的处理和可视化 