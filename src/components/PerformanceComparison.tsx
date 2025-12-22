import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AlgorithmType } from '../types';
import { AlgorithmFactory } from '../algorithms';
import type { RootState } from '../store';
import type { CoinChangeInput, AlgorithmMetrics, AlgorithmTypeValue } from '../types';
import BarChart from './Charts/BarChart';
import RadarChart from './Charts/RadarChart';

// 引入样式
import '../styles/PerformanceComparison.css';

interface PerformanceComparisonProps {
  className?: string;
}

/**
 * 性能比较组件
 * 用于比较各个算法的执行效率和性能指标
 */
const PerformanceComparison: React.FC<PerformanceComparisonProps> = ({ className }) => {
  // 从Redux获取当前输入和算法类型
  const currentInput = useSelector((state: RootState) => state.coinChange.currentInput);
  
  // 性能指标数据结构
  const [metrics, setMetrics] = useState<Record<AlgorithmTypeValue, AlgorithmMetrics>>({} as Record<AlgorithmTypeValue, AlgorithmMetrics>);
  
  // 选中的指标类型
  const [selectedMetric, setSelectedMetric] = useState<keyof AlgorithmMetrics>('timeToSolution');
  
  // 排序选项
  const [sortDescending, setSortDescending] = useState(true);

  // 图表类型
  const [chartType, setChartType] = useState<'bar' | 'radar'>('bar');
  
  // 复杂度信息
  const complexityInfo = {
    [AlgorithmType.DP]: {
      time: 'O(amount * n)',
      space: 'O(amount)',
      description: '动态规划算法的时间复杂度取决于金额和硬币数量的乘积，空间复杂度取决于金额。'
    },
    [AlgorithmType.MEMO]: {
      time: 'O(amount * n)',
      space: 'O(amount)',
      description: '记忆化搜索的时间复杂度和空间复杂度与动态规划相同，但常数因子不同。'
    },
    [AlgorithmType.GREEDY]: {
      time: 'O(n log n + amount)',
      space: 'O(n)',
      description: '贪心算法时间复杂度包括排序硬币和选择硬币的过程，但不保证最优解。'
    },
    [AlgorithmType.BRUTE]: {
      time: 'O(n^amount)',
      space: 'O(amount)',
      description: '暴力搜索指数级时间复杂度，在输入较大时性能最差。'
    }
  };

  // 指标名称映射
  const metricNames = {
    timeToSolution: '执行时间 (ms)',
    memoryUsage: '内存使用 (bytes)',
    stepsCount: '步骤数量',
    exploredStates: '探索状态数'
  };
  
  // 当输入改变时，重新计算各算法的性能指标
  useEffect(() => {
    if (!currentInput) return;
    
    const calculateMetrics = async () => {
      const newMetrics: Record<AlgorithmTypeValue, AlgorithmMetrics> = {} as Record<AlgorithmTypeValue, AlgorithmMetrics>;
      
      // 对每种算法执行性能测试
      for (const algorithmType of Object.values(AlgorithmType)) {
        // 测量执行时间
        const startTime = performance.now();
        
        // 获取算法实例
        const algorithm = AlgorithmFactory.getAlgorithm(algorithmType);
        
        // 初始化算法
        algorithm.initialize(currentInput);
        
        // 获取所有步骤
        const steps = algorithm.getAllSteps();
        
        const endTime = performance.now();
        const executionTime = endTime - startTime;
        
        // 获取算法指标
        newMetrics[algorithmType] = {
          timeToSolution: parseFloat(executionTime.toFixed(2)),
          stepsCount: steps.length,
          memoryUsage: calculateMemoryUsage(steps, algorithmType),
          exploredStates: calculateExploredStates(steps, algorithmType)
        };
      }
      
      setMetrics(newMetrics);
    };
    
    calculateMetrics();
  }, [currentInput]);
  
  // 计算内存使用（近似值）
  const calculateMemoryUsage = (steps: any[], algorithmType: AlgorithmTypeValue): number => {
    if (steps.length === 0) return 0;
    
    const lastStep = steps[steps.length - 1];
    let memoryBytes = 0;
    
    // 根据算法类型估算内存使用
    switch (algorithmType) {
      case AlgorithmType.DP:
        // DP表大小
        memoryBytes = (lastStep.dpTable?.length || 0) * 4;
        break;
      case AlgorithmType.MEMO:
        // 记忆化表大小
        memoryBytes = Object.keys(lastStep.memo || {}).length * 8;
        break;
      case AlgorithmType.GREEDY:
        // 贪心算法使用的数组
        memoryBytes = (lastStep.coinsUsed?.length || 0) * 4;
        break;
      case AlgorithmType.BRUTE:
        // 暴力搜索探索的路径
        memoryBytes = (lastStep.exploredPaths?.flat().length || 0) * 4;
        break;
    }
    
    return memoryBytes;
  };
  
  // 计算探索的状态数
  const calculateExploredStates = (steps: any[], algorithmType: AlgorithmTypeValue): number => {
    switch (algorithmType) {
      case AlgorithmType.DP:
        // DP算法探索的状态数约等于步骤数
        return steps.length;
      case AlgorithmType.MEMO:
        // 记忆化搜索探索的状态数可以从调用栈和记忆表推算
        const lastStep = steps[steps.length - 1];
        return Object.keys(lastStep.memo || {}).length;
      case AlgorithmType.GREEDY:
        // 贪心算法探索的状态数根据选择的硬币数
        return steps.length;
      case AlgorithmType.BRUTE:
        // 暴力搜索探索的状态数
        const lastBruteStep = steps[steps.length - 1];
        return (lastBruteStep.exploredPaths?.length || 0);
      default:
        return 0;
    }
  };

  // 获取排序后的算法类型数组
  const getSortedAlgorithmTypes = (): AlgorithmTypeValue[] => {
    const types = Object.values(AlgorithmType);
    
    if (Object.keys(metrics).length === 0) {
      return types;
    }
    
    return [...types].sort((a, b) => {
      const valueA = metrics[a]?.[selectedMetric] || 0;
      const valueB = metrics[b]?.[selectedMetric] || 0;
      return sortDescending ? valueB - valueA : valueA - valueB;
    });
  };
  
  // 切换排序顺序
  const toggleSortOrder = () => {
    setSortDescending(!sortDescending);
  };
  
  // 切换选中的指标
  const handleMetricChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMetric(e.target.value as keyof AlgorithmMetrics);
  };

  // 切换图表类型
  const toggleChartType = () => {
    setChartType(chartType === 'bar' ? 'radar' : 'bar');
  };

  // 获取当前指标的最大值，用于图表比例
  const getMaxMetricValue = (): number => {
    if (Object.keys(metrics).length === 0) return 100;
    
    return Math.max(...Object.values(metrics).map(m => m[selectedMetric] || 0)) * 1.1;
  };
  
  // 生成图表数据
  const renderChart = () => {
    if (Object.keys(metrics).length === 0) {
      return <div className="metrics-loading">加载性能数据中...</div>;
    }
    
    const sortedTypes = getSortedAlgorithmTypes();
    const maxValue = getMaxMetricValue();
    
    if (chartType === 'bar') {
      const chartData = sortedTypes.map(type => ({
        label: AlgorithmFactory.getAlgorithmName(type),
        value: metrics[type]?.[selectedMetric] || 0,
        color: getColorForAlgorithm(type)
      }));
      
      return <BarChart data={chartData} height={300} maxValue={maxValue} />;
    } else {
      // 使用雷达图显示所有指标
      const radarSeries = sortedTypes.map(type => ({
        name: AlgorithmFactory.getAlgorithmName(type),
        color: getColorForAlgorithm(type),
        data: Object.entries(metricNames).map(([key, name]) => ({
          category: name,
          value: metrics[type]?.[key as keyof AlgorithmMetrics] || 0
        }))
      }));
      
      // 根据容器宽度调整雷达图大小
      const containerWidth = document.querySelector('.chart-container')?.clientWidth || 600;
      
      return (
        <div className="radar-container">
          <RadarChart 
            series={radarSeries} 
            height={300}
            width={Math.min(600, containerWidth - 40)}
          />
        </div>
      );
    }
  };
  
  // 获取算法对应的颜色
  const getColorForAlgorithm = (type: AlgorithmTypeValue): string => {
    const colors = {
      [AlgorithmType.DP]: '#4e79a7',
      [AlgorithmType.MEMO]: '#f28e2c',
      [AlgorithmType.GREEDY]: '#e15759',
      [AlgorithmType.BRUTE]: '#76b7b2'
    };
    return colors[type] || '#000000';
  };
  
  // 获取性能差异比例
  const getPerformanceDifference = (algorithmType: AlgorithmTypeValue): string => {
    if (Object.keys(metrics).length === 0) return '暂无数据';
    
    // 获取所有算法中该指标的最佳值
    const allValues = Object.values(metrics).map(m => m[selectedMetric] || 0);
    const bestValue = selectedMetric === 'timeToSolution' || 
                     selectedMetric === 'memoryUsage' || 
                     selectedMetric === 'stepsCount' || 
                     selectedMetric === 'exploredStates' 
                     ? Math.min(...allValues) : Math.max(...allValues);
    
    if (bestValue === 0) return '基准';
    
    const currentValue = metrics[algorithmType]?.[selectedMetric] || 0;
    if (currentValue === bestValue) return '最佳';
    
    const difference = ((currentValue - bestValue) / bestValue * 100).toFixed(1);
    
    return `+${difference}%`;
  };
  
  // 算法性能排名
  const renderAlgorithmRanking = () => {
    if (Object.keys(metrics).length === 0) return null;
    
    const sortedTypes = getSortedAlgorithmTypes();
    const isBestMetricLowest = selectedMetric === 'timeToSolution' || 
                              selectedMetric === 'memoryUsage' || 
                              selectedMetric === 'stepsCount' || 
                              selectedMetric === 'exploredStates';
    
    return (
      <div className="algorithm-ranking">
        <h3 className="ranking-title">算法排名 ({metricNames[selectedMetric]})</h3>
        <div className="ranking-list">
          {sortedTypes.map((type, index) => {
            const value = metrics[type]?.[selectedMetric] || 0;
            const difference = getPerformanceDifference(type);
            
            return (
              <div 
                key={type} 
                className={`ranking-item ${index === 0 ? 'best' : ''}`}
              >
                <div className="ranking-position">{index + 1}</div>
                <div className="ranking-color" style={{ backgroundColor: getColorForAlgorithm(type) }}></div>
                <div className="ranking-name">{AlgorithmFactory.getAlgorithmName(type)}</div>
                <div className="ranking-value">{value}</div>
                <div className={`ranking-diff ${difference === '最佳' ? 'best' : ''}`}>{difference}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  
  // 获取最适合当前数据的算法推荐
  const getRecommendedAlgorithm = (): AlgorithmTypeValue | null => {
    if (Object.keys(metrics).length === 0) return null;
    
    const weights = {
      timeToSolution: 0.4,
      stepsCount: 0.2,
      memoryUsage: 0.2,
      exploredStates: 0.2
    };
    
    let bestScore = -Infinity;
    let bestAlgorithm: AlgorithmTypeValue | null = null;
    
    Object.values(AlgorithmType).forEach(type => {
      if (!metrics[type]) return;
      
      // 找出各指标在所有算法中的最大值和最小值
      const maxValues: Record<keyof typeof weights, number> = {
        timeToSolution: Math.max(...Object.values(metrics).map(m => m.timeToSolution || 0)),
        stepsCount: Math.max(...Object.values(metrics).map(m => m.stepsCount || 0)),
        memoryUsage: Math.max(...Object.values(metrics).map(m => m.memoryUsage || 0)),
        exploredStates: Math.max(...Object.values(metrics).map(m => m.exploredStates || 0))
      };
      
      // 计算归一化得分 (对于这些指标，越小越好)
      const normalizedScores = {
        timeToSolution: maxValues.timeToSolution > 0 ? 1 - (metrics[type].timeToSolution || 0) / maxValues.timeToSolution : 0,
        stepsCount: maxValues.stepsCount > 0 ? 1 - (metrics[type].stepsCount || 0) / maxValues.stepsCount : 0,
        memoryUsage: maxValues.memoryUsage > 0 ? 1 - (metrics[type].memoryUsage || 0) / maxValues.memoryUsage : 0,
        exploredStates: maxValues.exploredStates > 0 ? 1 - (metrics[type].exploredStates || 0) / maxValues.exploredStates : 0
      };
      
      // 计算加权得分
      const score = Object.entries(normalizedScores).reduce((acc, [key, value]) => {
        return acc + value * weights[key as keyof typeof weights];
      }, 0);
      
      if (score > bestScore) {
        bestScore = score;
        bestAlgorithm = type;
      }
    });
    
    return bestAlgorithm;
  };
  
  const recommendedAlgorithm = getRecommendedAlgorithm();

  return (
    <div className={`performance-comparison ${className || ''}`}>
      <h2 className="section-title">算法性能比较</h2>
      
      <div className="controls">
        <div className="control-item">
          <label htmlFor="metric-select">选择比较指标：</label>
          <select 
            id="metric-select" 
            value={selectedMetric} 
            onChange={handleMetricChange}
            className="metric-select"
          >
            {Object.entries(metricNames).map(([key, name]) => (
              <option key={key} value={key}>{name}</option>
            ))}
          </select>
        </div>
        
        <div className="control-item">
          <button 
            onClick={toggleSortOrder} 
            className="sort-button"
          >
            {sortDescending ? '降序 ↓' : '升序 ↑'}
          </button>
        </div>
        
        <div className="control-item">
          <button 
            onClick={toggleChartType} 
            className="chart-type-button"
          >
            切换到{chartType === 'bar' ? '雷达图' : '条形图'}
          </button>
        </div>
      </div>
      
      <div className="chart-container">
        {renderChart()}
      </div>
      
      {renderAlgorithmRanking()}
      
      {recommendedAlgorithm && (
        <div className="algorithm-recommendation">
          <h3>推荐算法</h3>
          <div className="recommendation-content">
            <div className="recommendation-icon">👑</div>
            <div className="recommendation-info">
              <div className="recommended-name">
                {AlgorithmFactory.getAlgorithmName(recommendedAlgorithm)}
              </div>
              <div className="recommendation-reason">
                基于当前输入规模和性能指标的综合评分，推荐使用此算法
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="complexity-info">
        <h3>算法复杂度分析</h3>
        <div className="complexity-grid">
          {Object.entries(complexityInfo).map(([type, info]) => (
            <div key={type} className="complexity-card">
              <h4>{AlgorithmFactory.getAlgorithmName(type as AlgorithmTypeValue)}</h4>
              <div className="complexity-detail">
                <div><strong>时间复杂度:</strong> {info.time}</div>
                <div><strong>空间复杂度:</strong> {info.space}</div>
                <div className="complexity-description">{info.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceComparison; 