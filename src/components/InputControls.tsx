import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../hooks';
import { setInput } from '../store/slices/algorithmSlice';
import type { CoinChangeInput } from '../types';

interface InputControlsProps {
  className?: string;
}

/**
 * 输入控制组件，允许用户修改硬币面值和目标金额
 */
const InputControls: React.FC<InputControlsProps> = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const { input } = useAppSelector((state: any) => state.algorithm);
  
  // 本地状态，用于跟踪表单输入
  const [localCoins, setLocalCoins] = useState<string>(input.coins.join(', '));
  const [localAmount, setLocalAmount] = useState<string>(input.amount.toString());
  const [newCoin, setNewCoin] = useState<string>('');
  const [error, setError] = useState<string>('');
  
  // 当Redux状态改变时更新本地状态
  useEffect(() => {
    setLocalCoins(input.coins.join(', '));
    setLocalAmount(input.amount.toString());
  }, [input]);
  
  // 处理硬币输入变化
  const handleCoinsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalCoins(e.target.value);
  };
  
  // 处理金额输入变化
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalAmount(e.target.value);
  };
  
  // 处理新硬币输入变化
  const handleNewCoinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCoin(e.target.value);
  };
  
  // 添加新硬币
  const handleAddCoin = () => {
    if (!newCoin.trim()) {
      return;
    }
    
    const coinValue = parseInt(newCoin.trim(), 10);
    
    if (isNaN(coinValue) || coinValue <= 0) {
      setError('硬币面值必须是正整数');
      return;
    }
    
    // 解析当前硬币列表
    const currentCoins = localCoins.split(',')
      .map(coin => coin.trim())
      .filter(coin => coin)
      .map(coin => parseInt(coin, 10))
      .filter(coin => !isNaN(coin));
    
    // 检查是否已存在
    if (currentCoins.includes(coinValue)) {
      setError('该面值硬币已存在');
      return;
    }
    
    // 添加新硬币并排序
    const newCoins = [...currentCoins, coinValue].sort((a, b) => a - b);
    setLocalCoins(newCoins.join(', '));
    setNewCoin('');
    setError('');
  };
  
  // 移除硬币
  const handleRemoveCoin = (coinToRemove: number) => {
    const currentCoins = localCoins.split(',')
      .map(coin => coin.trim())
      .filter(coin => coin)
      .map(coin => parseInt(coin, 10))
      .filter(coin => !isNaN(coin));
    
    const newCoins = currentCoins.filter(coin => coin !== coinToRemove);
    setLocalCoins(newCoins.join(', '));
  };
  
  // 应用更改
  const handleApplyChanges = () => {
    // 解析硬币
    const coins = localCoins.split(',')
      .map(coin => coin.trim())
      .filter(coin => coin)
      .map(coin => parseInt(coin, 10))
      .filter(coin => !isNaN(coin) && coin > 0);
    
    // 解析金额
    const amount = parseInt(localAmount.trim(), 10);
    
    // 验证输入
    if (coins.length === 0) {
      setError('请至少输入一个硬币面值');
      return;
    }
    
    if (isNaN(amount) || amount < 0) {
      setError('目标金额必须是非负整数');
      return;
    }
    
    // 应用更改
    const newInput: CoinChangeInput = {
      coins: coins.sort((a, b) => a - b),
      amount
    };
    
    dispatch(setInput(newInput));
    setError('');
  };
  
  // 渲染当前硬币列表
  const renderCurrentCoins = () => {
    const coins = localCoins.split(',')
      .map(coin => coin.trim())
      .filter(coin => coin)
      .map(coin => parseInt(coin, 10))
      .filter(coin => !isNaN(coin));
    
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {coins.map((coin) => (
          <div 
            key={coin}
            className="flex items-center bg-gray-100 rounded-full px-3 py-1"
          >
            <span className="mr-2">{coin}</span>
            <button
              className="text-red-500 hover:text-red-700"
              onClick={() => handleRemoveCoin(coin)}
              title={`移除 ${coin} 面值硬币`}
            >
              <FaTrash size={12} />
            </button>
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <div className={`w-full ${className}`}>
      <h2 className="text-xl font-bold mb-4">输入参数</h2>
      
      <div className="space-y-4">
        {/* 硬币面值 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            硬币面值
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              value={newCoin}
              onChange={handleNewCoinChange}
              placeholder="添加新面值"
            />
            <motion.button
              className="bg-primary text-white p-2 rounded-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddCoin}
            >
              <FaPlus />
            </motion.button>
          </div>
          {renderCurrentCoins()}
        </div>
        
        {/* 目标金额 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            目标金额
          </label>
          <input
            type="number"
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            value={localAmount}
            onChange={handleAmountChange}
            min="0"
          />
        </div>
        
        {/* 错误信息 */}
        {error && (
          <div className="text-red-500 text-sm mt-2">
            {error}
          </div>
        )}
        
        {/* 应用按钮 */}
        <motion.button
          className="w-full bg-primary text-white p-3 rounded-lg mt-4"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleApplyChanges}
        >
          应用更改
        </motion.button>
      </div>
    </div>
  );
};

export default InputControls; 