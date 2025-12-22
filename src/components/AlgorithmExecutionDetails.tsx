import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AlgorithmType } from '../types';
import type { AlgorithmStep, AlgorithmTypeValue } from '../types';
import type { RootState } from '../store';
import './AlgorithmExecutionDetails.css';

interface AlgorithmExecutionDetailsProps {
  className?: string;
}

/**
 * 算法执行详情组件
 * 分析算法执行过程中的关键步骤和性能指标
 */
const AlgorithmExecutionDetails: React.FC<AlgorithmExecutionDetailsProps> = ({ className }) => {
  const { steps, algorithmType } = useSelector((state: RootState) => state.coinChange);
  const [executionPhases, setExecutionPhases] = useState<{phase: string; steps: number; percentage: number}[]>([]);
  const [keyMetrics, setKeyMetrics] = useState<{[key: string]: string | number}>({});
  
  // 分析算法执行阶段和性能指标
  useEffect(() => {
    if (!steps || steps.length === 0) return;
    
    // 识别算法执行的不同阶段
    const phases: {phase: string; steps: number; percentage: number}[] = [];
    let totalSteps = steps.length;
    
    // 根据算法类型分析执行阶段
    if (algorithmType === AlgorithmType.DP) {
      // 动态规划的阶段分析
      const initPhaseEnd = steps.findIndex(step => step.description?.includes('初始化') || step.description?.includes('开始')) + 1;
      const tableFillingEnd = steps.findIndex(step => step.description?.includes('动态规划完成')) || totalSteps - 1;
      
      const initPhase = Math.max(0, initPhaseEnd);
      const fillingPhase = Math.max(0, tableFillingEnd - initPhase);
      const backtrackPhase = Math.max(0, totalSteps - tableFillingEnd - 1);
      
      phases.push(
        { phase: '初始化', steps: initPhase, percentage: (initPhase / totalSteps) * 100 },
        { phase: 'DP表填充', steps: fillingPhase, percentage: (fillingPhase / totalSteps) * 100 },
        { phase: '结果回溯', steps: backtrackPhase, percentage: (backtrackPhase / totalSteps) * 100 }
      );
      
      // 获取关键指标
      setKeyMetrics({
        totalSteps: totalSteps,
        dpTableSize: steps[totalSteps - 1]?.dpTable?.length || 0,
        averageStepsPerAmount: (fillingPhase / (steps[totalSteps - 1]?.dpTable?.length || 1)).toFixed(2)
      });
      
    } else if (algorithmType === AlgorithmType.MEMO) {
      // 记忆化搜索的阶段分析
      const callStackSizes = steps.map(step => step.callStack?.length || 0);
      const maxCallStackDepth = Math.max(...callStackSizes);
      const memoUsage = Object.keys(steps[totalSteps - 1]?.memo || {}).length;
      
      const initPhaseEnd = steps.findIndex(step => step.callStack && step.callStack.length > 0) || 1;
      const recursionPhaseEnd = steps.findIndex(step => step.description?.includes('完成')) || totalSteps - 1;
      
      const initPhase = Math.max(0, initPhaseEnd);
      const recursionPhase = Math.max(0, recursionPhaseEnd - initPhase);
      const finalPhase = Math.max(0, totalSteps - recursionPhaseEnd - 1);
      
      phases.push(
        { phase: '初始化', steps: initPhase, percentage: (initPhase / totalSteps) * 100 },
        { phase: '递归求解', steps: recursionPhase, percentage: (recursionPhase / totalSteps) * 100 },
        { phase: '结果处理', steps: finalPhase, percentage: (finalPhase / totalSteps) * 100 }
      );
      
      // 获取关键指标
      setKeyMetrics({
        totalSteps: totalSteps,
        maxCallStackDepth: maxCallStackDepth,
        memoizationEntries: memoUsage,
        redundancyReduction: ((1 - (memoUsage / totalSteps)) * 100).toFixed(1) + '%'
      });
      
    } else if (algorithmType === AlgorithmType.GREEDY) {
      // 贪心算法的阶段分析
      const initPhaseEnd = steps.findIndex(step => step.coinsUsed && step.coinsUsed.length > 0) || 1;
      const selectionPhaseEnd = steps.findIndex(step => step.description?.includes('完成') || step.description?.includes('贪心选择结束')) || totalSteps - 1;
      
      const initPhase = Math.max(0, initPhaseEnd);
      const selectionPhase = Math.max(0, selectionPhaseEnd - initPhase);
      const finalPhase = Math.max(0, totalSteps - selectionPhaseEnd - 1);
      
      phases.push(
        { phase: '初始化', steps: initPhase, percentage: (initPhase / totalSteps) * 100 },
        { phase: '贪心选择', steps: selectionPhase, percentage: (selectionPhase / totalSteps) * 100 },
        { phase: '结果验证', steps: finalPhase, percentage: (finalPhase / totalSteps) * 100 }
      );
      
      // 获取关键指标
      setKeyMetrics({
        totalSteps: totalSteps,
        coinsUsed: steps[totalSteps - 1]?.coinsUsed?.length || 0,
        isOptimal: steps[totalSteps - 1]?.isOptimal ? '是' : '否'
      });
      
    } else if (algorithmType === AlgorithmType.BRUTE) {
      // 暴力搜索的阶段分析
      const pathCount = steps[totalSteps - 1]?.exploredPaths?.length || 0;
      const initPhaseEnd = steps.findIndex(step => step.exploredPaths && step.exploredPaths.length > 0) || 1;
      const explorationPhaseEnd = steps.findIndex(step => step.description?.includes('完成') || step.description?.includes('找到最优解')) || totalSteps - 1;
      
      const initPhase = Math.max(0, initPhaseEnd);
      const explorationPhase = Math.max(0, explorationPhaseEnd - initPhase);
      const finalPhase = Math.max(0, totalSteps - explorationPhaseEnd - 1);
      
      phases.push(
        { phase: '初始化', steps: initPhase, percentage: (initPhase / totalSteps) * 100 },
        { phase: '路径探索', steps: explorationPhase, percentage: (explorationPhase / totalSteps) * 100 },
        { phase: '最优解确定', steps: finalPhase, percentage: (finalPhase / totalSteps) * 100 }
      );
      
      // 获取关键指标
      setKeyMetrics({
        totalSteps: totalSteps,
        exploredPaths: pathCount,
        maxPathLength: Math.max(...(steps[totalSteps - 1]?.exploredPaths?.map(path => path.length) || [0]))
      });
    }
    
    setExecutionPhases(phases);
  }, [steps, algorithmType]);

  // 如果没有步骤信息，显示提示
  if (!steps || steps.length === 0) {
    return (
      <div className={`algorithm-execution-details empty ${className || ''}`}>
        <p>请运行算法以查看执行详情</p>
      </div>
    );
  }
  
  // 绘制执行阶段时间轴
  const renderTimeline = () => {
    return (
      <div className="execution-timeline">
        <h4>执行阶段分析</h4>
        <div className="timeline-bar">
          {executionPhases.map((phase, index) => (
            <div 
              key={index}
              className={`timeline-segment phase-${index}`} 
              style={{ width: `${phase.percentage}%` }}
              title={`${phase.phase}: ${phase.steps}步 (${phase.percentage.toFixed(1)}%)`}
            >
              <span className="phase-label">{phase.phase}</span>
            </div>
          ))}
        </div>
        <div className="timeline-labels">
          {executionPhases.map((phase, index) => (
            <div key={index} className="timeline-label">
              <span className={`color-marker phase-${index}`}></span>
              <span>{phase.phase}</span>
              <span className="step-count">{phase.steps}步</span>
              <span className="percentage">({phase.percentage.toFixed(1)}%)</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 绘制关键指标
  const renderKeyMetrics = () => {
    return (
      <div className="key-metrics">
        <h4>关键性能指标</h4>
        <div className="metrics-grid">
          {Object.entries(keyMetrics).map(([key, value]) => (
            <div key={key} className="metric-item">
              <div className="metric-label">{getMetricLabel(key)}</div>
              <div className="metric-value">{value}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  // 获取指标的友好名称
  const getMetricLabel = (key: string): string => {
    const labels: {[key: string]: string} = {
      totalSteps: '总步骤数',
      dpTableSize: 'DP表大小',
      averageStepsPerAmount: '每金额平均步骤',
      maxCallStackDepth: '最大调用栈深度',
      memoizationEntries: '记忆化存储项数',
      redundancyReduction: '重复计算减少率',
      coinsUsed: '使用硬币数量',
      isOptimal: '是否最优解',
      exploredPaths: '探索的路径数',
      maxPathLength: '最长路径长度'
    };
    
    return labels[key] || key;
  };
  
  // 绘制步骤分布
  const renderStepDistribution = () => {
    // 分析步骤分布
    let stepDistribution: Record<string, number> = {};
    
    if (algorithmType === AlgorithmType.DP) {
      // 按照金额范围分组
      const dpTableSize = steps[steps.length - 1]?.dpTable?.length || 0;
      const interval = Math.max(1, Math.floor(dpTableSize / 5));
      
      steps.forEach(step => {
        if (typeof step.currentAmount === 'number') {
          const group = Math.floor(step.currentAmount / interval) * interval;
          const groupName = `${group}-${Math.min(dpTableSize, group + interval - 1)}`;
          stepDistribution[groupName] = (stepDistribution[groupName] || 0) + 1;
        }
      });
    } else if (algorithmType === AlgorithmType.MEMO) {
      // 按照递归深度分组
      steps.forEach(step => {
        const depth = step.callStack?.length || 0;
        if (depth > 0) {
          const depthName = `深度${depth}`;
          stepDistribution[depthName] = (stepDistribution[depthName] || 0) + 1;
        }
      });
    } else if (algorithmType === AlgorithmType.GREEDY || algorithmType === AlgorithmType.BRUTE) {
      // 按照描述类型分组
      steps.forEach(step => {
        const desc = step.description || '';
        let type = '其他';
        
        if (desc.includes('初始化')) type = '初始化';
        else if (desc.includes('选择') || desc.includes('使用')) type = '选择硬币';
        else if (desc.includes('完成') || desc.includes('结束')) type = '完成';
        else if (algorithmType === AlgorithmType.BRUTE && desc.includes('探索')) type = '路径探索';
        
        stepDistribution[type] = (stepDistribution[type] || 0) + 1;
      });
    }
    
    return (
      <div className="step-distribution">
        <h4>步骤分布</h4>
        <div className="distribution-bar">
          {Object.entries(stepDistribution).map(([name, count], index) => {
            const percentage = (count / steps.length) * 100;
            return (
              <div 
                key={name}
                className={`distribution-segment dist-${index}`} 
                style={{ width: `${percentage}%` }}
                title={`${name}: ${count}步 (${percentage.toFixed(1)}%)`}
              >
                {percentage > 10 && <span>{name}</span>}
              </div>
            );
          })}
        </div>
        <div className="distribution-labels">
          {Object.entries(stepDistribution).map(([name, count], index) => {
            const percentage = (count / steps.length) * 100;
            return (
              <div key={name} className="distribution-label">
                <span className={`color-marker dist-${index}`}></span>
                <span>{name}</span>
                <span className="step-count">{count}步</span>
                <span className="percentage">({percentage.toFixed(1)}%)</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  
  return (
    <div className={`algorithm-execution-details ${className || ''}`}>
      <h3 className="section-title">算法执行详情</h3>
      
      {renderTimeline()}
      {renderKeyMetrics()}
      {renderStepDistribution()}
      
      <div className="execution-summary">
        <h4>执行总结</h4>
        <p>
          {algorithmType === AlgorithmType.DP && '动态规划算法通过自底向上填表，以较低的时间复杂度解决问题。有效避免了重复计算，适合解决有重叠子问题的优化问题。'}
          {algorithmType === AlgorithmType.MEMO && '记忆化搜索通过自顶向下的递归和缓存机制，结合了动态规划的效率和递归的直观性，适合解决有状态转移的问题。'}
          {algorithmType === AlgorithmType.GREEDY && '贪心算法每次选择当前最优，算法简单高效，但不保证全局最优解，适合解决某些特定问题或作为启发式算法。'}
          {algorithmType === AlgorithmType.BRUTE && '暴力搜索通过系统地枚举所有可能的解，保证找到最优解，但时间复杂度较高，适合问题规模较小的情况。'}
        </p>
      </div>
    </div>
  );
};

export default AlgorithmExecutionDetails; 