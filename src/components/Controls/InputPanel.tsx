import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setInput } from '../../store/coinChangeSlice';
import type { RootState } from '../../store';

interface InputPanelProps {
  className?: string;
  onRunAlgorithm: () => void;
}

/**
 * 参数输入面板组件
 * 用于配置硬币面值和目标金额
 */
const InputPanel: React.FC<InputPanelProps> = ({ 
  className = '',
  onRunAlgorithm
}) => {
  const dispatch = useDispatch();
  const { currentInput } = useSelector((state: RootState) => state.coinChange);
  
  const [coinsInput, setCoinsInput] = useState(currentInput.coins.join(', '));
  const [amountInput, setAmountInput] = useState(currentInput.amount.toString());
  const [error, setError] = useState<string | null>(null);
  
  // 同步Redux状态的变化
  useEffect(() => {
    setCoinsInput(currentInput.coins.join(', '));
    setAmountInput(currentInput.amount.toString());
  }, [currentInput]);
  
  // 处理硬币输入变化
  const handleCoinsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCoinsInput(e.target.value);
    setError(null);
  };
  
  // 处理金额输入变化
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmountInput(e.target.value);
    setError(null);
  };
  
  // 验证并提交输入
  const handleSubmit = () => {
    try {
      // 解析硬币面值
      const coins = coinsInput
        .split(',')
        .map(c => parseInt(c.trim()))
        .filter(c => !isNaN(c) && c > 0);
      
      // 解析目标金额
      const amount = parseInt(amountInput);
      
      // 验证输入
      if (coins.length === 0) {
        setError('请输入至少一个有效的硬币面值');
        return;
      }
      
      if (isNaN(amount) || amount < 1) {
        setError('请输入大于0的有效金额');
        return;
      }
      
      // 更新状态
      dispatch(setInput({ coins, amount }));
      onRunAlgorithm();
    } catch (err) {
      setError('输入格式不正确，请检查后重试');
    }
  };
  
  // 预设案例
  const presets = [
    { name: '经典案例', coins: [1, 2, 5], amount: 11 },
    { name: '美元硬币', coins: [1, 5, 10, 25], amount: 63 },
    { name: '简单案例', coins: [1, 3, 4], amount: 6 },
    { name: '无解案例', coins: [2, 5, 10], amount: 3 },
  ];
  
  // 应用预设案例
  const applyPreset = (coins: number[], amount: number) => {
    setCoinsInput(coins.join(', '));
    setAmountInput(amount.toString());
    setError(null);
    dispatch(setInput({ coins, amount }));
  };
  
  return (
    <div className={`input-panel ${className}`}>
      <h3 className="text-sm font-semibold mb-2 text-gray-700">💰 设置问题</h3>
      <p className="text-xs text-gray-500 mb-3">告诉我你有哪些硬币，想凑出多少钱</p>
      
      <div className="mb-3">
        <label htmlFor="coins-input" className="block text-xs font-medium text-gray-600 mb-1">
          🪙 你有哪些硬币？
        </label>
        <input
          id="coins-input"
          type="text"
          value={coinsInput}
          onChange={handleCoinsChange}
          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
          placeholder="例如: 1, 2, 5 (用逗号分开)"
        />
        <p className="text-xs text-gray-400 mt-1">输入硬币的面值，比如 1元、2元、5元</p>
      </div>
      
      <div className="mb-3">
        <label htmlFor="amount-input" className="block text-xs font-medium text-gray-600 mb-1">
          🎯 想凑出多少钱？
        </label>
        <input
          id="amount-input"
          type="number"
          value={amountInput}
          onChange={handleAmountChange}
          min="1"
          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
          placeholder="例如: 11"
        />
        <p className="text-xs text-gray-400 mt-1">输入你想要凑出的金额</p>
      </div>
      
      {error && (
        <div className="mb-3 p-2 bg-red-50 text-red-600 border border-red-200 rounded text-xs">
          {error}
        </div>
      )}
      
      <div className="mb-4">
        <button
          onClick={handleSubmit}
          className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition"
        >
          运行算法
        </button>
      </div>
      
      <div>
        <h4 className="text-xs font-medium text-gray-600 mb-2">📝 试试这些例子</h4>
        <p className="text-xs text-gray-400 mb-2">点击下面的例子快速开始</p>
        <div className="grid grid-cols-1 gap-1">
          {presets.map((preset, index) => (
            <button
              key={index}
              onClick={() => applyPreset(preset.coins, preset.amount)}
              className="text-xs px-2 py-1.5 border border-gray-200 rounded hover:bg-blue-50 hover:border-blue-300 transition text-left"
            >
              <div className="font-medium text-gray-700">💡 {preset.name}</div>
              <div className="text-gray-500 text-xs">
                硬币: [{preset.coins.join(', ')}] 目标: {preset.amount}元
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InputPanel; 