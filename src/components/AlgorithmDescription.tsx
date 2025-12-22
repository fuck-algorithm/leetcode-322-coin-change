import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

interface AlgorithmDescriptionProps {
  className?: string;
}

/**
 * 算法描述组件
 * 展示当前选中算法的详情信息
 */
const AlgorithmDescription: React.FC<AlgorithmDescriptionProps> = ({ className = '' }) => {
  const { algorithmType, output } = useSelector((state: RootState) => state.coinChange);
  
  // 算法描述信息 - 用更通俗的语言
  const descriptions = {
    dp: {
      title: '🎯 动态规划 - 最聪明的方法',
      complexity: '速度: 中等 | 内存: 中等',
      description: '就像填表格一样，从小金额开始，一步步算出每个金额需要的最少硬币数。比如先算1元需要几个硬币，再算2元，3元...最后算出目标金额。这样不会重复计算，效率很高！',
      characteristics: [
        '📊 像填表格一样，从小到大逐步计算',
        '🎯 保证找到最少的硬币数量',
        '⚡ 每个金额只算一次，不重复',
        '🏆 这是解决这类问题的经典方法'
      ]
    },
    memo: {
      title: '🧠 记忆化搜索 - 聪明的递归',
      complexity: '速度: 中等 | 内存: 中等',
      description: '就像问朋友借钱一样，如果要凑11元，就问"凑10元需要几个硬币？"然后加上1个1元硬币。为了不重复问同样的问题，把答案记在小本本上。',
      characteristics: [
        '🤔 从大问题开始，分解成小问题',
        '📝 把算过的结果记下来，不重复计算',
        '🎯 同样保证找到最少硬币数',
        '🔄 思路更接近人的思考方式'
      ]
    },
    greedy: {
      title: '⚡ 贪心算法 - 总选最大的',
      complexity: '速度: 很快 | 内存: 很少',
      description: '就像平时找零钱一样，总是先用最大的硬币。要凑11元，先用一个5元，剩6元再用一个5元，剩1元用一个1元。简单直接，但不是所有情况都能找到最少硬币数。',
      characteristics: [
        '💰 总是优先选择面值最大的硬币',
        '⚡ 计算速度最快，方法最简单',
        '⚠️ 不是所有情况都能找到最优解',
        '🏪 就像商店收银员找零的方法'
      ]
    },
    brute: {
      title: '🔍 暴力搜索 - 试遍所有可能',
      complexity: '速度: 很慢 | 内存: 中等',
      description: '就像一个很认真但不太聪明的人，会尝试所有可能的硬币组合。1个1元+1个1元+...，或者1个2元+1个1元+...，直到试完所有组合，找出最少的那个。',
      characteristics: [
        '🔍 尝试每一种可能的硬币组合',
        '🎯 保证找到最少硬币数（如果有解的话）',
        '🐌 速度最慢，金额大了就算不动了',
        '📚 最容易理解的方法，但效率最低'
      ]
    }
  };
  
  const currentDescription = descriptions[algorithmType as keyof typeof descriptions];
  
  return (
    <div className={`algorithm-description ${className}`}>
      <h4 className="text-sm font-medium text-gray-800 mb-2">
        {currentDescription.title}
      </h4>
      
      {output.minCoins !== null && (
        <div className={`mb-2 py-1 px-2 rounded text-xs ${output.possible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <span className="font-medium">
            {output.possible 
              ? `🎉 答案：最少需要 ${output.minCoins} 个硬币` 
              : '❌ 无法凑出这个金额'}
          </span>
        </div>
      )}
      
      <div className="mb-2 text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded">
        {currentDescription.complexity}
      </div>
      
      <p className="text-xs text-gray-600 mb-2 leading-relaxed">
        {currentDescription.description}
      </p>
      
      <div className="mt-2">
        <h5 className="text-xs font-medium text-gray-700 mb-1">特点：</h5>
        <ul className="text-xs text-gray-600 space-y-1">
          {currentDescription.characteristics.map((point, index) => (
            <li key={index} className="flex items-start">
              <span className="mr-1">•</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AlgorithmDescription; 