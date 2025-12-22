import React, { useEffect, useRef } from 'react';

interface DataPoint {
  category: string;
  value: number;
}

interface DataSeries {
  name: string;
  color: string;
  data: DataPoint[];
}

interface RadarChartProps {
  series: DataSeries[];
  height?: number;
  width?: number;
  className?: string;
  maxValue?: number;
}

/**
 * 雷达图组件
 * 用于多维度比较各算法的性能指标
 */
const RadarChart: React.FC<RadarChartProps> = ({
  series,
  height = 300,
  width = 400,
  className = '',
  maxValue: propMaxValue,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  useEffect(() => {
    if (!svgRef.current || series.length === 0 || series[0].data.length === 0) {
      return;
    }
    
    const svg = svgRef.current;
    
    // 清除之前的内容
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
    
    // 计算中心点和半径
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) * 0.8;
    
    // 计算每个类别的角度
    const categories = series[0].data.map(d => d.category);
    const angleStep = (Math.PI * 2) / categories.length;
    
    // 找出所有值的最大值
    const maxValue = propMaxValue || Math.max(
      ...series.flatMap(s => s.data.map(d => d.value))
    ) * 1.1;
    
    // 创建背景网格
    const createGrid = () => {
      // 5个层级的网格
      const gridLevels = 5;
      
      for (let level = 1; level <= gridLevels; level++) {
        const pathPoints: string[] = [];
        const ratio = level / gridLevels;
        
        // 绘制多边形网格
        for (let i = 0; i < categories.length; i++) {
          const angle = i * angleStep - Math.PI / 2; // 从顶部开始
          const x = centerX + radius * ratio * Math.cos(angle);
          const y = centerY + radius * ratio * Math.sin(angle);
          
          if (i === 0) {
            pathPoints.push(`M ${x} ${y}`);
          } else {
            pathPoints.push(`L ${x} ${y}`);
          }
        }
        pathPoints.push('Z'); // 闭合路径
        
        const gridPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        gridPath.setAttribute('d', pathPoints.join(' '));
        gridPath.setAttribute('fill', 'none');
        gridPath.setAttribute('stroke', '#e5e5e5');
        gridPath.setAttribute('stroke-width', '1');
        svg.appendChild(gridPath);
      }
      
      // 绘制从中心到各顶点的轴线
      for (let i = 0; i < categories.length; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        const axisLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        axisLine.setAttribute('x1', String(centerX));
        axisLine.setAttribute('y1', String(centerY));
        axisLine.setAttribute('x2', String(x));
        axisLine.setAttribute('y2', String(y));
        axisLine.setAttribute('stroke', '#e5e5e5');
        axisLine.setAttribute('stroke-width', '1');
        svg.appendChild(axisLine);
        
        // 添加类别标签
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        const labelX = centerX + (radius + 15) * Math.cos(angle);
        const labelY = centerY + (radius + 15) * Math.sin(angle);
        label.setAttribute('x', String(labelX));
        label.setAttribute('y', String(labelY));
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('dominant-baseline', 'middle');
        label.setAttribute('font-size', '12px');
        label.setAttribute('fill', '#666');
        label.textContent = categories[i];
        svg.appendChild(label);
      }
    };
    
    // 创建数据系列图形
    const createSeries = () => {
      series.forEach((s, seriesIndex) => {
        const pathPoints: string[] = [];
        
        // 绘制数据多边形
        for (let i = 0; i < categories.length; i++) {
          const dataPoint = s.data.find(d => d.category === categories[i]);
          const value = dataPoint ? dataPoint.value : 0;
          const ratio = value / maxValue;
          const angle = i * angleStep - Math.PI / 2;
          const x = centerX + radius * ratio * Math.cos(angle);
          const y = centerY + radius * ratio * Math.sin(angle);
          
          if (i === 0) {
            pathPoints.push(`M ${x} ${y}`);
          } else {
            pathPoints.push(`L ${x} ${y}`);
          }
        }
        pathPoints.push('Z'); // 闭合路径
        
        const seriesPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        seriesPath.setAttribute('d', pathPoints.join(' '));
        seriesPath.setAttribute('fill', `${s.color}33`); // 添加透明度
        seriesPath.setAttribute('stroke', s.color);
        seriesPath.setAttribute('stroke-width', '2');
        svg.appendChild(seriesPath);
        
        // 在每个数据点添加小圆点
        for (let i = 0; i < categories.length; i++) {
          const dataPoint = s.data.find(d => d.category === categories[i]);
          const value = dataPoint ? dataPoint.value : 0;
          const ratio = value / maxValue;
          const angle = i * angleStep - Math.PI / 2;
          const x = centerX + radius * ratio * Math.cos(angle);
          const y = centerY + radius * ratio * Math.sin(angle);
          
          const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          dot.setAttribute('cx', String(x));
          dot.setAttribute('cy', String(y));
          dot.setAttribute('r', '4');
          dot.setAttribute('fill', s.color);
          svg.appendChild(dot);
        }
      });
    };
    
    // 创建图例
    const createLegend = () => {
      const legendGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      legendGroup.setAttribute('transform', `translate(${centerX - series.length * 50}, ${height - 20})`);
      
      series.forEach((s, i) => {
        const legendItem = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        legendItem.setAttribute('transform', `translate(${i * 100}, 0)`);
        
        const legendColor = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        legendColor.setAttribute('width', '12');
        legendColor.setAttribute('height', '12');
        legendColor.setAttribute('fill', s.color);
        legendItem.appendChild(legendColor);
        
        const legendText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        legendText.setAttribute('x', '20');
        legendText.setAttribute('y', '10');
        legendText.setAttribute('font-size', '12px');
        legendText.textContent = s.name;
        legendItem.appendChild(legendText);
        
        legendGroup.appendChild(legendItem);
      });
      
      svg.appendChild(legendGroup);
    };
    
    // 绘制图表
    createGrid();
    createSeries();
    createLegend();
  }, [series, width, height, propMaxValue]);
  
  // 如果没有数据，显示提示
  if (!series.length || !series[0].data.length) {
    return (
      <div className={`radar-chart-placeholder ${className}`} style={{ height: `${height}px`, width: `${width}px` }}>
        <div className="flex items-center justify-center h-full text-gray-500">
          暂无数据
        </div>
      </div>
    );
  }
  
  return (
    <div className={`radar-chart ${className}`}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      />
    </div>
  );
};

export default RadarChart; 