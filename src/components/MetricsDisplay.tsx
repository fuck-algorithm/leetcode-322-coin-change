import React from 'react';
import { motion } from 'framer-motion';
import { useAppSelector } from '../hooks';
import { AlgorithmType } from '../types';

interface MetricsDisplayProps {
  className?: string;
}

/**
 * 指标显示组件，展示算法的性能指标
 */
const MetricsDisplay: React.FC<MetricsDisplayProps> = ({ className = '' }) => {
  const { metrics, currentAlgorithm, isInitialized, result } = useAppSelector((state) => state.algorithm);
  
  // 获取算法名称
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
  
  // 格式化时间（毫秒）
  const formatTime = (ms: number) => {
    if (ms < 1) return '< 1ms';
    if (ms < 1000) return `${ms.toFixed(2)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };
  
  // 格式化内存（字节）
  const formatMemory = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
  };
  
  if (!isInitialized || !metrics) {
    return (
      <div className={`w-full ${className}`}>
        <h2 className="text-xl font-bold mb-4">算法性能指标</h2>
        <div className="bg-gray-50 p-4 rounded-lg text-gray-500 text-center border border-gray-200">
          请先选择算法并设置参数
        </div>
      </div>
    );
  }
  
  return (
    <div className={`w-full ${className}`}>
      <h2 className="text-xl font-bold mb-4">算法性能指标</h2>
      
      <div className="space-y-3">
        {/* 算法名称 */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-sm text-gray-500">算法类型</div>
          <div className="font-medium">{getAlgorithmName(currentAlgorithm)}</div>
        </div>
        
        {/* 执行时间 */}
        <motion.div 
          className="bg-gray-50 p-3 rounded-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="text-sm text-gray-500">执行时间</div>
          <div className="font-medium">{formatTime(metrics.timeToSolution)}</div>
        </motion.div>
        
        {/* 步骤数 */}
        <motion.div 
          className="bg-gray-50 p-3 rounded-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="text-sm text-gray-500">算法步骤数</div>
          <div className="font-medium">{metrics.stepsCount}</div>
        </motion.div>
        
        {/* 内存使用 */}
        <motion.div 
          className="bg-gray-50 p-3 rounded-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="text-sm text-gray-500">内存占用</div>
          <div className="font-medium">{formatMemory(metrics.memoryUsage)}</div>
        </motion.div>
        
        {/* 探索状态数 */}
        <motion.div 
          className="bg-gray-50 p-3 rounded-lg"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="text-sm text-gray-500">探索状态数</div>
          <div className="font-medium">{metrics.exploredStates}</div>
        </motion.div>
        
        {/* 最优解 */}
        {result && (
          <motion.div 
            className={`p-3 rounded-lg ${result.isOptimal ? 'bg-green-50' : 'bg-yellow-50'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-sm text-gray-500">解的质量</div>
            <div className="font-medium">
              {result.isOptimal ? '✓ 全局最优解' : '⚠️ 局部最优解'}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MetricsDisplay; 