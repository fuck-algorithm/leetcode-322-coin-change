import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { 
  AlgorithmStep, 
  AlgorithmTypeValue, 
  CoinChangeInput, 
  PlaybackState,
  AlgorithmResult,
  AlgorithmMetrics
} from '../../types';
import { AlgorithmType } from '../../types';
import { AlgorithmFactory } from '../../algorithms';

// 算法状态接口
interface AlgorithmState {
  currentAlgorithm: AlgorithmTypeValue;
  input: CoinChangeInput;
  playbackState: PlaybackState;
  steps: AlgorithmStep[];
  currentStepIndex: number;
  result: AlgorithmResult | null;
  metrics: AlgorithmMetrics | null;
  isInitialized: boolean;
  playbackSpeed: number; // 播放速度，1.0 表示正常速度
}

// 初始状态
const initialState: AlgorithmState = {
  currentAlgorithm: AlgorithmType.DP,
  input: {
    coins: [1, 2, 5],
    amount: 11
  },
  playbackState: 'stopped',
  steps: [],
  currentStepIndex: 0,
  result: null,
  metrics: null,
  isInitialized: false,
  playbackSpeed: 1.0
};

// 创建 Redux slice
const algorithmSlice = createSlice({
  name: 'algorithm',
  initialState,
  reducers: {
    // 设置当前算法
    setCurrentAlgorithm(state, action: PayloadAction<AlgorithmTypeValue>) {
      state.currentAlgorithm = action.payload;
      // 重置播放状态
      state.playbackState = 'stopped';
      state.currentStepIndex = 0;
      state.isInitialized = false;
    },
    
    // 设置输入参数
    setInput(state, action: PayloadAction<CoinChangeInput>) {
      state.input = action.payload;
      // 重置播放状态
      state.playbackState = 'stopped';
      state.currentStepIndex = 0;
      state.isInitialized = false;
    },
    
    // 初始化算法
    initializeAlgorithm(state, action: PayloadAction<{
      steps: AlgorithmStep[];
      result: AlgorithmResult;
      metrics: AlgorithmMetrics;
    }>) {
      state.steps = action.payload.steps;
      state.result = action.payload.result;
      state.metrics = action.payload.metrics;
      state.currentStepIndex = 0;
      state.isInitialized = true;
    },
    
    // 开始播放
    startPlayback(state) {
      state.playbackState = 'playing';
    },
    
    // 暂停播放
    pausePlayback(state) {
      state.playbackState = 'paused';
    },
    
    // 重置播放
    resetPlayback(state) {
      state.playbackState = 'stopped';
      state.currentStepIndex = 0;
    },
    
    // 下一步
    nextStep(state) {
      if (state.currentStepIndex < state.steps.length - 1) {
        state.currentStepIndex += 1;
      } else {
        // 播放结束
        state.playbackState = 'paused';
      }
    },
    
    // 上一步
    previousStep(state) {
      if (state.currentStepIndex > 0) {
        state.currentStepIndex -= 1;
      }
    },
    
    // 跳转到指定步骤
    jumpToStep(state, action: PayloadAction<number>) {
      const stepIndex = Math.max(0, Math.min(action.payload, state.steps.length - 1));
      state.currentStepIndex = stepIndex;
    },
    
    // 设置播放速度
    setPlaybackSpeed(state, action: PayloadAction<number>) {
      state.playbackSpeed = action.payload;
    }
  }
});

// 导出 actions
export const { 
  setCurrentAlgorithm,
  setInput,
  initializeAlgorithm,
  startPlayback,
  pausePlayback,
  resetPlayback,
  nextStep,
  previousStep,
  jumpToStep,
  setPlaybackSpeed
} = algorithmSlice.actions;

// 导出 reducer
export const algorithmReducer = algorithmSlice.reducer; 