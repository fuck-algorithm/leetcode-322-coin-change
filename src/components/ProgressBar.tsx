import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppSelector, useAppDispatch } from '../hooks/index';
import { jumpToStep } from '../store/slices/algorithmSlice';
import type { AlgorithmStep } from '../types';

interface ProgressBarProps {
  className?: string;
}

/**
 * 进度条组件，显示算法执行的进度，并允许用户点击跳转到特定步骤
 */
const ProgressBar: React.FC<ProgressBarProps> = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const { steps, currentStepIndex, isInitialized } = useAppSelector((state) => state.algorithm);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [hoverStep, setHoverStep] = useState<number | null>(null);
  const [showStepInfo, setShowStepInfo] = useState(false);
  
  // 计算进度百分比
  useEffect(() => {
    if (steps.length > 0) {
      setProgressPercentage((currentStepIndex / (steps.length - 1)) * 100);
    } else {
      setProgressPercentage(0);
    }
  }, [currentStepIndex, steps]);
  
  // 处理进度条点击，跳转到指定步骤
  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (steps.length === 0) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const clickPercentage = x / width;
    const stepIndex = Math.round(clickPercentage * (steps.length - 1));
    
    dispatch(jumpToStep(stepIndex));
  };
  
  // 处理进度条悬停，显示当前步骤信息
  const handleProgressBarHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (steps.length === 0) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const hoverPercentage = x / width;
    const stepIndex = Math.round(hoverPercentage * (steps.length - 1));
    
    setHoverStep(stepIndex);
    setShowStepInfo(true);
  };
  
  // 处理鼠标离开进度条
  const handleProgressBarLeave = () => {
    setShowStepInfo(false);
  };
  
  // 如果没有步骤，显示占位符
  if (!isInitialized || steps.length === 0) {
    return (
      <div className={`w-full ${className}`}>
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>算法进度</span>
          <span>0 / 0</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden relative">
          <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-400">
            请先初始化算法
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`w-full ${className}`}>
      <div className="flex justify-between text-sm text-gray-500 mb-2">
        <span>算法进度</span>
        <span>步骤 {currentStepIndex + 1} / {steps.length}</span>
      </div>
      
      {/* 进度条 */}
      <div 
        className="h-5 bg-gray-200 rounded-full overflow-hidden relative cursor-pointer"
        onClick={handleProgressBarClick}
        onMouseMove={handleProgressBarHover}
        onMouseLeave={handleProgressBarLeave}
      >
        {/* 进度填充 */}
        <motion.div 
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
        
        {/* 步骤标记 */}
        <div className="absolute inset-0 flex items-center">
          {steps.map((step: AlgorithmStep, index: number) => {
            const position = `${(index / (steps.length - 1)) * 100}%`;
            const isActive = index <= currentStepIndex;
            const isHovered = index === hoverStep;
            
            return (
              <div 
                key={index}
                className={`absolute top-0 transform -translate-x-1/2 -translate-y-1/2`}
                style={{ left: position, top: '50%' }}
              >
                <motion.div 
                  className={`w-2 h-2 rounded-full border-2 ${
                    isActive 
                      ? 'bg-primary border-white' 
                      : 'bg-white border-gray-300'
                  } ${
                    isHovered ? 'scale-150' : ''
                  }`}
                  whileHover={{ scale: 1.5 }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            );
          })}
        </div>
      </div>
      
      {/* 步骤信息提示框 */}
      <AnimatePresence>
        {showStepInfo && hoverStep !== null && steps[hoverStep] && (
          <motion.div
            className="mt-2 p-2 bg-white rounded-md shadow-md border border-gray-200 text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="font-medium">步骤 {hoverStep + 1}</div>
            <div className="text-gray-600">{steps[hoverStep].description}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProgressBar; 