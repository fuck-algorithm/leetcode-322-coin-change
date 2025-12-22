import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaPlay, 
  FaPause, 
  FaStepForward, 
  FaStepBackward, 
  FaRedo, 
  FaRegClock
} from 'react-icons/fa';
import { useAppDispatch, useAppSelector } from '../hooks';
import { 
  startPlayback, 
  pausePlayback, 
  resetPlayback, 
  nextStep, 
  previousStep,
  setPlaybackSpeed
} from '../store/slices/algorithmSlice';

interface ControlBarProps {
  className?: string;
}

/**
 * 控制栏组件，包含播放、暂停、重置、上一步、下一步按钮
 */
const ControlBar: React.FC<ControlBarProps> = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const { playbackState, currentStepIndex, steps, playbackSpeed } = useAppSelector((state: any) => state.algorithm);
  
  // 是否是第一步
  const isFirstStep = currentStepIndex === 0;
  
  // 是否是最后一步
  const isLastStep = steps.length > 0 && currentStepIndex === steps.length - 1;
  
  // 是否正在播放
  const isPlaying = playbackState === 'playing';
  
  // 处理播放/暂停按钮点击
  const handlePlayPauseClick = () => {
    if (isPlaying) {
      dispatch(pausePlayback());
    } else {
      dispatch(startPlayback());
    }
  };
  
  // 处理重置按钮点击
  const handleResetClick = () => {
    dispatch(resetPlayback());
  };
  
  // 处理上一步按钮点击
  const handlePreviousClick = () => {
    dispatch(previousStep());
  };
  
  // 处理下一步按钮点击
  const handleNextClick = () => {
    dispatch(nextStep());
  };
  
  // 处理速度调整
  const handleSpeedChange = (newSpeed: number) => {
    dispatch(setPlaybackSpeed(newSpeed));
  };
  
  // 可用的速度选项
  const speedOptions = [0.5, 1, 1.5, 2];
  
  return (
    <div className={`flex items-center justify-center space-x-4 ${className}`}>
      {/* 上一步按钮 */}
      <motion.button
        className={`p-2 rounded-full ${
          isFirstStep ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-200'
        }`}
        whileHover={!isFirstStep ? { scale: 1.1 } : {}}
        whileTap={!isFirstStep ? { scale: 0.95 } : {}}
        onClick={handlePreviousClick}
        disabled={isFirstStep}
        title="上一步"
      >
        <FaStepBackward size={20} />
      </motion.button>
      
      {/* 播放/暂停按钮 */}
      <motion.button
        className="p-3 bg-primary text-white rounded-full hover:bg-primary-dark"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handlePlayPauseClick}
        title={isPlaying ? "暂停" : "播放"}
      >
        {isPlaying ? <FaPause size={20} /> : <FaPlay size={20} />}
      </motion.button>
      
      {/* 下一步按钮 */}
      <motion.button
        className={`p-2 rounded-full ${
          isLastStep ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-200'
        }`}
        whileHover={!isLastStep ? { scale: 1.1 } : {}}
        whileTap={!isLastStep ? { scale: 0.95 } : {}}
        onClick={handleNextClick}
        disabled={isLastStep}
        title="下一步"
      >
        <FaStepForward size={20} />
      </motion.button>
      
      {/* 重置按钮 */}
      <motion.button
        className="p-2 text-gray-700 rounded-full hover:bg-gray-200"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleResetClick}
        title="重置"
      >
        <FaRedo size={20} />
      </motion.button>
      
      {/* 速度控制 */}
      <div className="flex items-center ml-4">
        <FaRegClock className="text-gray-700 mr-2" />
        <div className="flex border rounded-lg overflow-hidden">
          {speedOptions.map((speed) => (
            <button
              key={speed}
              className={`px-2 py-1 text-sm ${
                playbackSpeed === speed ? 'bg-primary text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
              onClick={() => handleSpeedChange(speed)}
              title={`${speed}x 速度`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ControlBar; 