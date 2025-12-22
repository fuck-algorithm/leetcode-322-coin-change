import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppSelector } from '../hooks';
import { AlgorithmType } from '../types';

interface StateMonitorProps {
  className?: string;
}

/**
 * 状态监视器组件，用于调试和开发阶段查看当前Redux状态
 * 仅在开发环境中显示
 */
const StateMonitor: React.FC<StateMonitorProps> = ({ className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const algorithmState = useAppSelector((state) => state.algorithm);
  
  // 格式化算法类型名称
  const getAlgorithmName = (type: string) => {
    switch (type) {
      case AlgorithmType.DP:
        return '动态规划';
      case AlgorithmType.MEMO:
        return '记忆化搜索';
      case AlgorithmType.GREEDY:
        return '贪心算法';
      case AlgorithmType.BRUTE:
        return '暴力搜索';
      default:
        return '未知算法';
    }
  };
  
  // 切换展开/折叠状态
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };
  
  // 仅在开发环境中显示
  if (import.meta.env.PROD) {
    return null;
  }
  
  return (
    <motion.div 
      className={`fixed bottom-4 right-4 bg-white rounded-lg shadow-lg z-50 max-w-md ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div 
        className="p-3 bg-gray-800 text-white rounded-t-lg cursor-pointer flex justify-between items-center"
        onClick={toggleExpanded}
      >
        <h3 className="text-sm font-medium">Redux 状态监视器</h3>
        <span className="text-xs">{isExpanded ? '收起' : '展开'}</span>
      </div>
      
      {isExpanded && (
        <div className="p-4 max-h-80 overflow-auto">
          <div className="space-y-3">
            <div>
              <span className="text-xs text-gray-500 block">当前算法:</span>
              <span className="font-medium">{getAlgorithmName(algorithmState.currentAlgorithm)}</span>
            </div>
            
            <div>
              <span className="text-xs text-gray-500 block">输入参数:</span>
              <div className="font-mono text-sm bg-gray-50 p-1 rounded">
                <div>硬币: [{algorithmState.input.coins.join(', ')}]</div>
                <div>金额: {algorithmState.input.amount}</div>
              </div>
            </div>
            
            <div>
              <span className="text-xs text-gray-500 block">播放状态:</span>
              <span className="font-medium">{algorithmState.playbackState}</span>
            </div>
            
            <div>
              <span className="text-xs text-gray-500 block">步骤:</span>
              <span className="font-medium">{algorithmState.currentStepIndex + 1} / {algorithmState.steps.length}</span>
            </div>
            
            <div>
              <span className="text-xs text-gray-500 block">是否已初始化:</span>
              <span className={`font-medium ${algorithmState.isInitialized ? 'text-green-600' : 'text-red-600'}`}>
                {algorithmState.isInitialized ? '是' : '否'}
              </span>
            </div>
            
            <div>
              <span className="text-xs text-gray-500 block">播放速度:</span>
              <span className="font-medium">{algorithmState.playbackSpeed}x</span>
            </div>
            
            {algorithmState.result && (
              <div>
                <span className="text-xs text-gray-500 block">计算结果:</span>
                <div className="font-mono text-sm bg-gray-50 p-1 rounded">
                  <div>最少硬币数: {algorithmState.result.minCoins}</div>
                  <div>硬币组合: [{algorithmState.result.coinCombination.join(', ')}]</div>
                  <div>是否最优解: {algorithmState.result.isOptimal ? '是' : '否'}</div>
                </div>
              </div>
            )}
            
            {algorithmState.metrics && (
              <div>
                <span className="text-xs text-gray-500 block">性能指标:</span>
                <div className="font-mono text-sm bg-gray-50 p-1 rounded">
                  <div>时间: {algorithmState.metrics.timeToSolution.toFixed(2)}ms</div>
                  <div>步骤数: {algorithmState.metrics.stepsCount}</div>
                  <div>内存: {algorithmState.metrics.memoryUsage}字节</div>
                  <div>探索状态: {algorithmState.metrics.exploredStates}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default StateMonitor; 