import { configureStore } from '@reduxjs/toolkit';
import coinChangeReducer from './coinChangeSlice';
import { algorithmReducer } from './slices/algorithmSlice';

// 创建Redux store
export const store = configureStore({
  reducer: {
    coinChange: coinChangeReducer,
    algorithm: algorithmReducer
  }
});

// 定义RootState和AppDispatch类型
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// 导出store
export default store; 