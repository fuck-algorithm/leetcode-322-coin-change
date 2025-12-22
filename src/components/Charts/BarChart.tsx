import React from 'react';

interface DataItem {
  label: string;
  value: number;
  color: string;
}

interface BarChartProps {
  data: DataItem[];
  height?: number;
  maxValue?: number;
  className?: string;
}

/**
 * 条形图组件
 * 用于可视化性能指标的比较
 */
const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 300,
  maxValue,
  className = '',
}) => {
  // 计算最大值，用于确定图表比例
  const calculatedMaxValue = maxValue || Math.max(...data.map(item => item.value)) * 1.1;
  
  return (
    <div className={`bar-chart ${className}`} style={{ height: `${height}px` }}>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          暂无数据
        </div>
      ) : (
        data.map((item, index) => (
          <div 
            key={index}
            className="bar-chart-item"
          >
            <div className="bar-label">{item.label}</div>
            <div className="bar-container">
              <div 
                className="bar" 
                style={{ 
                  width: `${(item.value / calculatedMaxValue) * 100}%`,
                  backgroundColor: item.color
                }}
              ></div>
              <span className="bar-value">{item.value}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default BarChart; 