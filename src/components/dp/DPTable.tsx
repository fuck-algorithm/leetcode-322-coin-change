import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { DPTableProps } from '../../types/dpTypes';
import { useTableInteractions } from './hooks/useTableInteractions';
import { 
  getCellFillColor, 
  getCellStrokeColor, 
  getCellTextColor, 
  formatCellValue 
} from './utils/dpHelpers';

/**
 * 动态规划可视化表格组件
 * 显示DP表格和交互功能
 */
const DPTable: React.FC<DPTableProps> = ({
  stepData,
  onCellClick,
  onCellHover
}) => {
  const tableRef = useRef<SVGGElement>(null);
  const [cells, setCells] = useState<d3.Selection<any, any, any, any> | null>(null);

  useEffect(() => {
    if (!tableRef.current || !stepData || !stepData.dp) return;

    // 清除先前的内容
    const tableSelection = d3.select(tableRef.current);
    tableSelection.selectAll('*').remove();

    const { dp, amount, currentIndex } = stepData;
    
    // 调整单元格大小，使其更合适
    const cellSize = 45;
    const cellPadding = 4;
    
    // 为表格添加标题
    tableSelection.append('text')
      .attr('x', 0)
      .attr('y', -10)
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .text('动态规划表格 - 每个格子代表组成该金额需要的最少硬币数');
    
    // 创建金额标签(纵轴标签)
    tableSelection.append('text')
      .attr('x', -30)
      .attr('y', cellSize / 2 + 5)
      .attr('font-size', '14px')
      .attr('text-anchor', 'end')
      .text('金额');
    
    // 添加单元格，限制最大显示数量为15个
    const maxCells = Math.min(dp.length, 15);
    const cellsSelection = tableSelection.selectAll('.dp-cell')
      .data(dp.slice(0, maxCells))
      .enter()
      .append('g')
      .attr('class', 'dp-cell')
      .attr('transform', (_d: any, i: number) => `translate(${i * (cellSize + cellPadding)}, 0)`);
    
    // 添加金额标签(横轴标签)
    cellsSelection.append('text')
      .attr('x', cellSize / 2)
      .attr('y', -5)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .text((_d: any, i: number) => `${i}元`);
    
    // 添加单元格背景
    cellsSelection.append('rect')
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('rx', 6)  // 圆角
      .attr('ry', 6)  // 圆角
      .style('fill', (d: any, i: number) => getCellFillColor(d, i, currentIndex))
      .style('stroke', (_d: any, i: number) => getCellStrokeColor(i, currentIndex))
      .style('stroke-width', (_d: any, i: number) => i === currentIndex ? 2 : 1)
      .style('filter', (_d: any, i: number) => i === currentIndex ? 'drop-shadow(0 0 3px rgba(37, 99, 235, 0.5))' : 'none');
    
    // 添加单元格数值
    cellsSelection.append('text')
      .attr('x', cellSize / 2)
      .attr('y', cellSize / 2 + 5)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .attr('fill', (d: any, i: number) => getCellTextColor(d, i, currentIndex))
      .text((d: any) => formatCellValue(d));

    // 保存cells引用，用于交互
    setCells(cellsSelection);
  }, [stepData]);

  // 使用自定义Hook处理表格交互
  useTableInteractions(cells, stepData);

  return <g ref={tableRef} className="dp-table"></g>;
};

export default DPTable; 