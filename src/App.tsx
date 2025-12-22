import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { startAlgorithm, setSteps, setOutput } from './store/coinChangeSlice';
import type { RootState } from './store';
import { AlgorithmType } from './types';
import type { AlgorithmTypeValue } from './types';

import MainLayout from './components/layout/MainLayout';
import VisualizationCanvas from './components/visualization/VisualizationCanvas';
import PlaybackControls from './components/Controls/PlaybackControls';
import AlgorithmSelector from './components/Controls/AlgorithmSelector';
import InputPanel from './components/Controls/InputPanel';
import AlgorithmDescription from './components/AlgorithmDescription';
import PerformanceComparison from './components/PerformanceComparison';
import AlgorithmExecutionDetails from './components/AlgorithmExecutionDetails';
import UserGuide from './components/UserGuide';
import StatusIndicator from './components/StatusIndicator';

// 算法执行器导入
import { coinChangeDP } from './algorithms/coinChangeDP';
import { coinChangeMemo } from './algorithms/coinChangeMemo';
import { coinChangeGreedy } from './algorithms/coinChangeGreedy';
import { coinChangeBrute } from './algorithms/coinChangeBrute';

import './App.css';

const App: React.FC = () => {
  const dispatch = useDispatch();
  const { 
    algorithmType, 
    currentStep, 
    steps, 
    currentInput, 
    output,
    playbackState
  } = useSelector((state: RootState) => state.coinChange);

  // 获取算法的友好显示名称
  const getAlgorithmDisplayName = (type: string) => {
    const names = {
      'dp': '动态规划 (最优解)',
      'memo': '记忆化搜索 (智能递归)',
      'greedy': '贪心算法 (快速但不一定最优)',
      'brute': '暴力搜索 (尝试所有可能)'
    };
    return names[type as keyof typeof names] || type;
  };

  // 运行算法
  const runAlgorithm = () => {
    dispatch(startAlgorithm());
    
    let result;
    switch (algorithmType) {
      case 'dp':
        result = coinChangeDP(currentInput.coins, currentInput.amount);
        break;
      case 'memo':
        result = coinChangeMemo(currentInput.coins, currentInput.amount);
        break;
      case 'greedy':
        result = coinChangeGreedy(currentInput.coins, currentInput.amount);
        break;
      case 'brute':
        result = coinChangeBrute(currentInput.coins, currentInput.amount);
        break;
      default:
        result = { steps: [], result: -1, coinCombination: [] };
    }
    
    dispatch(setSteps(result.steps));
    dispatch(setOutput({
      minCoins: result.result >= 0 ? result.result : null,
      possible: result.result >= 0
    }));
  };

  // 应用标题区域 - 简化为更紧凑的设计
  const headerContent = (
    <div className="py-2 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">
            💰 零钱兑换问题 - 看算法如何找零钱
          </h1>
          <p className="text-blue-100 text-sm">
            给你一些硬币，看看用最少的硬币数量凑出目标金额
          </p>
        </div>
        <div className="text-right text-sm text-blue-100">
          <div>正在使用: <span className="font-semibold text-white">{getAlgorithmDisplayName(algorithmType)}</span></div>
          <div>进度: {steps.length > 0 ? `${currentStep + 1} / ${steps.length}` : '等待开始'}</div>
        </div>
      </div>
    </div>
  );

  // 主内容区域 - 重新设计为单屏幕布局
  const visualizationContent = (
    <div className="flex h-full w-full">
      {/* 左侧控制面板 - 紧凑设计 */}
      <div className="w-80 flex flex-col bg-gray-50 border-r border-gray-200">
        {/* 算法选择和输入 */}
        <div className="p-4 border-b border-gray-200">
          <div className="mb-4">
            <AlgorithmSelector />
          </div>
          <div>
            <InputPanel onRunAlgorithm={runAlgorithm} />
          </div>
        </div>
        
        {/* 播放控制面板 */}
        <div className="p-3 border-b border-gray-200">
          <h3 className="text-sm font-semibold mb-2 text-gray-700">🎬 观看计算过程</h3>
          <p className="text-xs text-gray-500 mb-2">看看算法是怎么一步步找到答案的</p>
          <PlaybackControls />
        </div>
        
        {/* 算法信息面板 */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-3">
            <div className="bg-white rounded-md p-2 shadow-sm border">
              <h4 className="text-xs font-semibold mb-1 text-gray-700">📚 这个方法怎么工作？</h4>
              <AlgorithmDescription />
            </div>
            <div className="bg-white rounded-md p-2 shadow-sm border">
              <h4 className="text-xs font-semibold mb-1 text-gray-700">🔍 计算详情</h4>
              <AlgorithmExecutionDetails />
            </div>
            <div className="bg-white rounded-md p-2 shadow-sm border">
              <h4 className="text-xs font-semibold mb-1 text-gray-700">⚡ 速度比较</h4>
              <PerformanceComparison />
            </div>
          </div>
        </div>
      </div>
      
      {/* 右侧可视化区域 - 占据剩余空间 */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="p-4">
          <StatusIndicator
            hasSteps={steps.length > 0}
            isPlaying={playbackState === 'playing'}
            currentStep={currentStep}
            totalSteps={steps.length}
            algorithmType={algorithmType}
          />
        </div>
        <div className="flex-1 p-4 pt-0">
          <VisualizationCanvas 
            algorithmType={algorithmType as AlgorithmTypeValue}
            currentStep={currentStep}
            steps={steps}
            currentInput={currentInput}
            output={output}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <UserGuide />
      <MainLayout
        header={headerContent}
        visualizationArea={visualizationContent}
        controlPanel={null}
      />
    </>
  );
};

export default App;
