import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  setAlgorithmType, 
  setInput, 
  startAlgorithm, 
  nextStep, 
  prevStep, 
  goToStep, 
  stopAlgorithm, 
  setSteps, 
  setOutput 
} from '../store/coinChangeSlice';
import type { RootState } from '../store';
import { coinChangeDP } from '../algorithms/coinChangeDP';

const ControlPanel: React.FC = () => {
  const dispatch = useDispatch();
  const { 
    algorithmType, 
    currentInput, 
    steps, 
    currentStep, 
    isRunning,
    output
  } = useSelector((state: RootState) => state.coinChange);
  
  const [coinsInput, setCoinsInput] = useState(currentInput.coins.join(', '));
  const [amountInput, setAmountInput] = useState(currentInput.amount.toString());
  
  // 运行算法
  const runAlgorithm = () => {
    const coins = coinsInput
      .split(',')
      .map(c => parseInt(c.trim()))
      .filter(c => !isNaN(c) && c > 0);
    
    const amount = parseInt(amountInput);
    
    if (coins.length === 0 || isNaN(amount) || amount < 0) {
      alert('请输入有效的硬币值和金额');
      return;
    }
    
    dispatch(setInput({ coins, amount }));
    dispatch(startAlgorithm());
    
    let result;
    if (algorithmType === 'dp') {
      result = coinChangeDP(coins, amount);
    } else {
      // 其他算法实现
      result = { steps: [], result: -1 };
    }
    
    dispatch(setSteps(result.steps));
    dispatch(setOutput({
      minCoins: result.result >= 0 ? result.result : null,
      possible: result.result >= 0
    }));
  };
  
  return (
    <div className="control-panel p-4 bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-4">控制面板</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          算法类型
        </label>
        <select
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          value={algorithmType}
          onChange={(e) => dispatch(setAlgorithmType(e.target.value as any))}
        >
          <option value="dp">动态规划</option>
          <option value="greedy">贪心算法</option>
          <option value="backtracking">回溯算法</option>
        </select>
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          硬币面值 (用逗号分隔)
        </label>
        <input
          type="text"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          value={coinsInput}
          onChange={(e) => setCoinsInput(e.target.value)}
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          目标金额
        </label>
        <input
          type="number"
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          value={amountInput}
          onChange={(e) => setAmountInput(e.target.value)}
          min="0"
        />
      </div>
      
      <div className="mb-4">
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 mr-2"
          onClick={runAlgorithm}
          disabled={isRunning}
        >
          运行算法
        </button>
      </div>
      
      <div className="mb-4">
        <h3 className="text-lg font-medium mb-2">步骤控制</h3>
        <div className="flex items-center space-x-2">
          <button
            className="bg-gray-200 px-3 py-1 rounded-md hover:bg-gray-300"
            onClick={() => dispatch(prevStep())}
            disabled={currentStep <= 0}
          >
            上一步
          </button>
          <span className="px-2">{currentStep + 1} / {steps.length}</span>
          <button
            className="bg-gray-200 px-3 py-1 rounded-md hover:bg-gray-300"
            onClick={() => dispatch(nextStep())}
            disabled={currentStep >= steps.length - 1}
          >
            下一步
          </button>
        </div>
        
        <div className="mt-2">
          <input
            type="range"
            min="0"
            max={steps.length > 0 ? steps.length - 1 : 0}
            value={currentStep}
            onChange={(e) => dispatch(goToStep(parseInt(e.target.value)))}
            className="w-full"
            disabled={steps.length <= 1}
          />
        </div>
      </div>
      
      {output !== null && (
        <div className="mt-4 p-3 bg-gray-100 rounded-md">
          <h3 className="text-lg font-medium mb-1">计算结果:</h3>
          <p className="text-lg">
            {output.minCoins === null ? 
              '无法使用给定硬币组成目标金额' : 
              `最少需要 ${output.minCoins} 个硬币`}
          </p>
        </div>
      )}
    </div>
  );
};

export default ControlPanel; 