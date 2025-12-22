import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { initializeAlgorithm } from '../store/slices/algorithmSlice';
import { AlgorithmFactory } from '../algorithms';

/**
 * 算法初始化组件，当算法类型或输入参数变化时自动初始化算法
 * 该组件不渲染任何UI，仅处理逻辑
 */
const AlgorithmInitializer: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentAlgorithm, input, isInitialized } = useAppSelector((state) => state.algorithm);
  const [initializationAttempted, setInitializationAttempted] = useState<boolean>(false);
  const [autoInitDone, setAutoInitDone] = useState<boolean>(false);
  
  // 组件挂载时自动初始化，确保页面加载后立即显示可视化效果
  useEffect(() => {
    if (!autoInitDone && !isInitialized && input.coins.length > 0) {
      console.log('[AlgorithmInitializer] 自动初始化启动');
      setAutoInitDone(true);
      
      try {
        // 获取对应的算法执行器
        const algorithmExecutor = AlgorithmFactory.getAlgorithm(currentAlgorithm);
        console.log('[AlgorithmInitializer] 自动获取算法执行器成功:', algorithmExecutor);
        
        // 初始化算法
        algorithmExecutor.initialize(input);
        console.log('[AlgorithmInitializer] 自动算法初始化完成');
        
        // 将初始化结果提交到Redux
        const steps = algorithmExecutor.getAllSteps();
        const result = algorithmExecutor.getResult();
        const metrics = algorithmExecutor.getMetrics();
        
        console.log('[AlgorithmInitializer] 自动初始化步骤数量:', steps.length);
        
        dispatch(initializeAlgorithm({
          steps,
          result,
          metrics
        }));
        
        console.log('[AlgorithmInitializer] 自动初始化算法状态已更新到Redux');
      } catch (error) {
        console.error('[AlgorithmInitializer] 自动初始化算法失败:', error);
      }
    }
  }, [dispatch, isInitialized, currentAlgorithm, input, autoInitDone]);
  
  useEffect(() => {
    console.log('[AlgorithmInitializer] 状态变化:', { 
      currentAlgorithm, 
      input, 
      isInitialized, 
      initializationAttempted 
    });
    
    // 当算法类型或输入参数变化时，重置初始化尝试状态
    if (initializationAttempted) {
      setInitializationAttempted(false);
    }
  }, [currentAlgorithm, input]);
  
  useEffect(() => {
    // 当算法类型或输入参数变化且尚未初始化，且尚未尝试初始化时，初始化算法
    if (!isInitialized && !initializationAttempted) {
      console.log('[AlgorithmInitializer] 开始初始化算法:', currentAlgorithm, input);
      setInitializationAttempted(true);
      
      // 使用setTimeout确保状态更新后再执行初始化
      setTimeout(() => {
        try {
          // 获取对应的算法执行器
          const algorithmExecutor = AlgorithmFactory.getAlgorithm(currentAlgorithm);
          console.log('[AlgorithmInitializer] 获取算法执行器成功:', algorithmExecutor);
          
          // 初始化算法
          algorithmExecutor.initialize(input);
          console.log('[AlgorithmInitializer] 算法初始化完成');
          
          // 将初始化结果提交到Redux
          const steps = algorithmExecutor.getAllSteps();
          const result = algorithmExecutor.getResult();
          const metrics = algorithmExecutor.getMetrics();
          
          console.log('[AlgorithmInitializer] 步骤数量:', steps.length);
          console.log('[AlgorithmInitializer] 第一步:', steps[0]);
          console.log('[AlgorithmInitializer] 最后一步:', steps[steps.length - 1]);
          console.log('[AlgorithmInitializer] 结果:', result);
          console.log('[AlgorithmInitializer] 指标:', metrics);
          
          dispatch(initializeAlgorithm({
            steps,
            result,
            metrics
          }));
          
          console.log('[AlgorithmInitializer] 算法状态已更新到Redux');
        } catch (error) {
          console.error('[AlgorithmInitializer] 初始化算法失败:', error);
          console.error('[AlgorithmInitializer] 错误详情:', JSON.stringify(error, null, 2));
        }
      }, 0);
    }
  }, [currentAlgorithm, input, isInitialized, dispatch, initializationAttempted]);
  
  // 不渲染任何内容
  return null;
};

export default AlgorithmInitializer; 