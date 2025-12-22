import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

/**
 * 新手引导组件
 * 帮助用户快速了解如何使用这个应用
 */
const UserGuide: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const { steps } = useSelector((state: RootState) => state.coinChange);

  // 如果用户已经开始使用，就隐藏引导
  if (!isVisible || steps.length > 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-xl">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            👋 欢迎使用零钱兑换可视化！
          </h2>
          
          <div className="text-left space-y-3 text-sm text-gray-600">
            <div className="flex items-start">
              <span className="text-blue-500 font-bold mr-2">1.</span>
              <span>在左侧选择一种算法（推荐先试试 🎯 动态规划）</span>
            </div>
            
            <div className="flex items-start">
              <span className="text-blue-500 font-bold mr-2">2.</span>
              <span>输入你有的硬币和想要凑出的金额，或者点击预设例子</span>
            </div>
            
            <div className="flex items-start">
              <span className="text-blue-500 font-bold mr-2">3.</span>
              <span>点击 "🚀 开始计算！" 按钮</span>
            </div>
            
            <div className="flex items-start">
              <span className="text-blue-500 font-bold mr-2">4.</span>
              <span>使用播放控制观看算法的计算过程</span>
            </div>
          </div>
          
          <div className="mt-6 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-700">
              💡 <strong>小提示：</strong>这个工具帮你理解不同算法是如何解决"用最少硬币凑出目标金额"这个问题的。
            </p>
          </div>
          
          <button
            onClick={() => setIsVisible(false)}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            我知道了，开始使用！
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserGuide;