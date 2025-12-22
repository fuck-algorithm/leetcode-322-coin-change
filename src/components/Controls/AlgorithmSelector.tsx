import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setAlgorithmType } from '../../store/coinChangeSlice';
import type { RootState } from '../../store';
import type { AlgorithmTypeValue } from '../../types';

interface AlgorithmSelectorProps {
  className?: string;
}

/**
 * 算法选择器组件
 * 用于切换不同的算法实现
 */
const AlgorithmSelector: React.FC<AlgorithmSelectorProps> = ({ className = '' }) => {
  const dispatch = useDispatch();
  const { algorithmType } = useSelector((state: RootState) => state.coinChange);
  
  // 算法类型列表
  const algorithms = [
    { value: 'dp', label: '🎯 动态规划', description: '最聪明的方法，保证找到最少硬币数' },
    { value: 'memo', label: '🧠 记忆化搜索', description: '递归思考，记住已算过的结果' },
    { value: 'greedy', label: '⚡ 贪心算法', description: '总是选最大的硬币，速度快但不一定最优' },
    { value: 'brute', label: '🔍 暴力搜索', description: '尝试所有可能的组合，最慢但最直观' }
  ];
  
  // 处理算法类型变更
  const handleAlgorithmChange = (value: AlgorithmTypeValue) => {
    dispatch(setAlgorithmType(value));
  };
  
  return (
    <div className={`algorithm-selector ${className}`}>
      <h3 className="text-sm font-semibold mb-2 text-gray-700">🤖 选择解题方法</h3>
      <p className="text-xs text-gray-500 mb-3">每种方法都有不同的思路，选一个试试看！</p>
      
      <div className="grid grid-cols-1 gap-2">
        {algorithms.map((algorithm) => (
          <div 
            key={algorithm.value}
            className={`
              p-2 border rounded-md cursor-pointer transition text-sm
              ${algorithmType === algorithm.value 
                ? 'border-blue-500 bg-blue-50 shadow-sm' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
              }
            `}
            onClick={() => handleAlgorithmChange(algorithm.value as AlgorithmTypeValue)}
          >
            <div className="flex items-center">
              <div 
                className={`
                  w-3 h-3 rounded-full mr-2 
                  ${algorithmType === algorithm.value ? 'bg-blue-500' : 'bg-gray-300'}
                `}
              ></div>
              <span className="font-medium">{algorithm.label}</span>
            </div>
            <p className="text-xs text-gray-500 mt-1 ml-5">{algorithm.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlgorithmSelector; 