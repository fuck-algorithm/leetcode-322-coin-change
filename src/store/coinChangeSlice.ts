import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AlgorithmStep, AlgorithmTypeValue, PlaybackState } from '../types';

interface CoinChangeState {
  algorithmType: AlgorithmTypeValue;
  currentInput: {
    coins: number[];
    amount: number;
  };
  steps: AlgorithmStep[];
  currentStep: number;
  output: {
    minCoins: number | null;
    possible: boolean;
  };
  isRunning: boolean;
  playbackState: PlaybackState;
}

const initialState: CoinChangeState = {
  algorithmType: 'dp',
  currentInput: {
    coins: [1, 2, 5],
    amount: 11
  },
  steps: [],
  currentStep: 0,
  output: {
    minCoins: null,
    possible: false
  },
  isRunning: false,
  playbackState: 'paused'
};

export const coinChangeSlice = createSlice({
  name: 'coinChange',
  initialState,
  reducers: {
    setAlgorithmType: (state, action: PayloadAction<AlgorithmTypeValue>) => {
      state.algorithmType = action.payload;
    },
    setInput: (state, action: PayloadAction<{ coins: number[], amount: number }>) => {
      state.currentInput = action.payload;
    },
    startAlgorithm: (state) => {
      state.isRunning = true;
      state.steps = [];
      state.currentStep = 0;
      state.output = {
        minCoins: null,
        possible: false
      };
      state.playbackState = 'paused';
    },
    addStep: (state, action: PayloadAction<AlgorithmStep>) => {
      state.steps.push(action.payload);
    },
    setSteps: (state, action: PayloadAction<AlgorithmStep[]>) => {
      state.steps = action.payload;
    },
    nextStep: (state) => {
      if (state.currentStep < state.steps.length - 1) {
        state.currentStep += 1;
      }
    },
    prevStep: (state) => {
      if (state.currentStep > 0) {
        state.currentStep -= 1;
      }
    },
    goToStep: (state, action: PayloadAction<number>) => {
      const targetStep = action.payload;
      if (state.steps.length > 0 && targetStep >= 0 && targetStep < state.steps.length) {
        state.currentStep = targetStep;
      } else if (state.steps.length === 0) {
        state.currentStep = 0;
      }
    },
    stopAlgorithm: (state) => {
      state.isRunning = false;
      state.playbackState = 'paused';
    },
    setOutput: (state, action: PayloadAction<{ minCoins: number | null; possible: boolean }>) => {
      state.output = action.payload;
    },
    setPlaybackState: (state, action: PayloadAction<PlaybackState>) => {
      state.playbackState = action.payload;
    },
    resetState: () => initialState
  }
});

export const {
  setAlgorithmType,
  setInput,
  startAlgorithm,
  addStep,
  setSteps,
  nextStep,
  prevStep,
  goToStep,
  stopAlgorithm,
  setOutput,
  setPlaybackState,
  resetState
} = coinChangeSlice.actions;

export default coinChangeSlice.reducer; 