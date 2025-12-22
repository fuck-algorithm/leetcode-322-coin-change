import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { startAlgorithm, setSteps, setOutput } from './store/coinChangeSlice';
import type { RootState } from './store';
import type { AlgorithmTypeValue } from './types';

import Header from './components/Header';
import WeChatFloat from './components/WeChatFloat';
import CodeViewer from './components/CodeViewer';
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

  // 获取当前步骤的高亮行和变量
  const getCurrentStepInfo = () => {
    if (steps.length === 0 || currentStep < 0 || currentStep >= steps.length) {
      return { highlightLine: -1, variables: {} };
    }
    const step = steps[currentStep];
    return {
      highlightLine: step?.codeLineNumber || -1,
      variables: step?.variables || {}
    };
  };

  const { highlightLine, variables } = getCurrentStepInfo();

  return (
    <div className="app-container">
      {/* 顶部导航栏 */}
      <Header 
        algorithmType={algorithmType}
        currentStep={currentStep}
        totalSteps={steps.length}
      />

      {/* 主内容区域 */}
      <div className="main-content">
        {/* 左侧控制面板 */}
        <div className="left-panel">
          {/* 算法选择 */}
          <div className="panel-section">
            <AlgorithmSelector />
          </div>
          
          {/* 输入面板 */}
          <div className="panel-section">
            <InputPanel onRunAlgorithm={runAlgorithm} />
          </div>
          
          {/* 播放控制 */}
          <div className="panel-section">
            <h3 className="section-title">🎬 播放控制</h3>
            <PlaybackControls />
          </div>
          
          {/* 算法说明 */}
          <div className="panel-section scrollable">
            <h3 className="section-title">📚 算法说明</h3>
            <AlgorithmDescription />
          </div>
        </div>

        {/* 中间可视化区域 */}
        <div className="center-panel">
          <div className="visualization-header">
            <StatusIndicator
              hasSteps={steps.length > 0}
              isPlaying={playbackState === 'playing'}
              currentStep={currentStep}
              totalSteps={steps.length}
              algorithmType={algorithmType}
            />
          </div>
          <div className="visualization-area">
            <VisualizationCanvas 
              algorithmType={algorithmType as AlgorithmTypeValue}
              currentStep={currentStep}
              steps={steps}
              currentInput={currentInput}
              output={output}
            />
          </div>
        </div>

        {/* 右侧代码和详情面板 */}
        <div className="right-panel">
          {/* 代码展示 */}
          <div className="code-section">
            <CodeViewer 
              algorithmType={algorithmType}
              highlightLine={highlightLine}
              variables={variables}
            />
          </div>
          
          {/* 执行详情 */}
          <div className="details-section">
            <h3 className="section-title">🔍 执行详情</h3>
            <AlgorithmExecutionDetails />
          </div>
          
          {/* 性能比较 */}
          <div className="performance-section">
            <h3 className="section-title">⚡ 性能比较</h3>
            <PerformanceComparison />
          </div>
        </div>
      </div>

      {/* 用户引导 */}
      <UserGuide />
      
      {/* 微信交流群悬浮球 */}
      <WeChatFloat />
    </div>
  );
};

export default App;
