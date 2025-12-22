import React from 'react';
import { motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../hooks';
import { setCurrentAlgorithm } from '../store/slices/algorithmSlice';
import { AlgorithmType } from '../types';
import type { AlgorithmTypeValue } from '../types';

// 算法信息定义
interface AlgorithmInfo {
  id: AlgorithmTypeValue;
  name: string;
  description: string;
}

// 算法列表
const algorithms: AlgorithmInfo[] = [
  {
    id: AlgorithmType.DP,
    name: '动态规划',
    description: '自底向上的迭代方法，使用表格存储子问题的解'
  },
  {
    id: AlgorithmType.MEMO,
    name: '记忆化搜索',
    description: '自顶向下的递归方法，使用缓存避免重复计算'
  },
  {
    id: AlgorithmType.GREEDY,
    name: '贪心算法',
    description: '每次选择当前最优解，可能不会达到全局最优'
  },
  {
    id: AlgorithmType.BRUTE,
    name: '暴力搜索',
    description: '尝试所有可能的硬币组合，找出最优解'
  }
];

interface AlgorithmSelectorProps {
  className?: string;
}

/**
 * 算法选择组件，用于切换不同的算法
 */
const AlgorithmSelector: React.FC<AlgorithmSelectorProps> = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const { currentAlgorithm } = useAppSelector((state: any) => state.algorithm);
  
  // 处理算法切换
  const handleAlgorithmChange = (algorithmId: AlgorithmTypeValue) => {
    dispatch(setCurrentAlgorithm(algorithmId));
  };
  
  return (
    <div className={`w-full ${className}`}>
      <h2 className="text-xl font-bold mb-4">算法选择</h2>
      <div className="flex flex-col space-y-2">
        {algorithms.map((algorithm) => (
          <motion.button
            key={algorithm.id}
            className={`p-4 rounded-lg text-left transition-colors ${
              currentAlgorithm === algorithm.id 
                ? 'bg-primary text-white shadow-md' 
                : 'bg-white border border-gray-200 hover:bg-gray-50'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleAlgorithmChange(algorithm.id)}
          >
            <h3 className="font-bold text-lg">{algorithm.name}</h3>
            <p className={`text-sm mt-1 ${
              currentAlgorithm === algorithm.id ? 'text-gray-100' : 'text-gray-600'
            }`}>
              {algorithm.description}
            </p>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default AlgorithmSelector; 