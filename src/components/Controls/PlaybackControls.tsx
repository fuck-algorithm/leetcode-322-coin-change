import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  nextStep, 
  prevStep, 
  goToStep, 
  setPlaybackState 
} from '../../store/coinChangeSlice';
import type { RootState } from '../../store';
import type { PlaybackState } from '../../types';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaFastForward, FaFastBackward } from 'react-icons/fa';
import { BiReset } from 'react-icons/bi';
import './PlaybackControls.css';

interface PlaybackControlsProps {
  className?: string;
  autoPlay?: boolean;
}

/**
 * 播放控制面板组件
 * 类似视频播放器的控制界面，支持播放、暂停、前进、后退等功能
 */
const PlaybackControls: React.FC<PlaybackControlsProps> = ({ className = '', autoPlay = false }) => {
  const dispatch = useDispatch();
  const { 
    currentStep, 
    steps, 
    playbackState 
  } = useSelector((state: RootState) => state.coinChange);
  
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const playbackInterval = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 控制自动播放
  useEffect(() => {
    if (playbackState === 'playing' && steps.length > 0) {
      // 启动自动播放
      playbackInterval.current = setInterval(() => {
        if (currentStep < steps.length - 1) {
          dispatch(nextStep());
        } else {
          // 到达最后一步，停止播放
          dispatch(setPlaybackState('paused'));
        }
      }, Math.max(100, 1000 / playbackSpeed)); // 根据播放速度调整间隔时间，最小100ms
    } else {
      // 停止自动播放
      if (playbackInterval.current) {
        clearInterval(playbackInterval.current);
        playbackInterval.current = null;
      }
    }

    return () => {
      if (playbackInterval.current) {
        clearInterval(playbackInterval.current);
        playbackInterval.current = null;
      }
    };
  }, [playbackState, currentStep, steps.length, playbackSpeed, dispatch]);

  // 处理播放/暂停
  const handlePlayPause = () => {
    if (steps.length === 0) {
      return; // 没有步骤数据时不执行任何操作
    }
    
    if (playbackState === 'playing') {
      dispatch(setPlaybackState('paused'));
    } else {
      if (currentStep >= steps.length - 1) {
        // 如果已经到最后一步，从头开始播放
        dispatch(goToStep(0));
      }
      dispatch(setPlaybackState('playing'));
    }
  };

  // 处理步骤导航
  const handleStepNav = (direction: 'prev' | 'next') => {
    if (steps.length === 0) {
      return; // 没有步骤数据时不执行任何操作
    }
    
    // 暂停自动播放
    if (playbackState === 'playing') {
      dispatch(setPlaybackState('paused'));
    }
    
    if (direction === 'prev') {
      dispatch(prevStep());
    } else {
      dispatch(nextStep());
    }
  };

  // 处理重置
  const handleReset = () => {
    dispatch(setPlaybackState('stopped'));
    dispatch(goToStep(0));
  };

  // 处理进度条拖动
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (steps.length === 0) {
      return; // 没有步骤数据时不执行任何操作
    }
    
    const step = parseInt(e.target.value, 10);
    if (!isNaN(step)) {
      dispatch(goToStep(step));
    }
  };

  // 处理拖动开始和结束
  const handleDragStart = () => {
    setIsDragging(true);
    if (playbackState === 'playing') {
      dispatch(setPlaybackState('paused'));
    }
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  // 处理播放速度变化
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
  };

  // 如果没有步骤数据，禁用控制
  const isControlDisabled = !steps || steps.length <= 1;
  
  // 格式化当前步骤和总步骤
  const formattedCurrentStep = (currentStep + 1).toString().padStart(2, '0');
  const formattedTotalSteps = steps ? steps.length.toString().padStart(2, '0') : '00';

  return (
    <div className={`playback-controls-container ${className}`}>
      <div className="playback-controls p-4">
        <div className="flex flex-col space-y-4">
          {/* 进度条 */}
          <div className="flex items-center space-x-3">
            <span className="text-sm font-semibold text-slate-700 min-w-[24px] text-center bg-slate-100 rounded-md px-2 py-1">
              {formattedCurrentStep}
            </span>
            <div className="flex-grow relative h-3 bg-gradient-to-r from-slate-200 to-slate-300 rounded-full overflow-hidden shadow-inner">
              <input
                type="range"
                min={0}
                max={steps ? steps.length - 1 : 0}
                value={currentStep}
                onChange={handleProgressChange}
                onMouseDown={handleDragStart}
                onMouseUp={handleDragEnd}
                onTouchStart={handleDragStart}
                onTouchEnd={handleDragEnd}
                disabled={isControlDisabled}
                className="absolute w-full h-full opacity-0 cursor-pointer z-20"
              />
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 rounded-full transition-all duration-300 ease-out shadow-sm"
                style={{ width: `${steps && steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full"></div>
              </div>
              {/* 进度条光效 */}
              <div 
                className="absolute top-0 h-full w-1 bg-white/60 rounded-full transition-all duration-300 ease-out"
                style={{ left: `${steps && steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="text-sm font-semibold text-slate-700 min-w-[24px] text-center bg-slate-100 rounded-md px-2 py-1">
              {formattedTotalSteps}
            </span>
          </div>
          
          {/* 控制按钮 */}
          <div className="flex justify-between items-center">
            <div className="control-button-group">
              {/* 跳到开始按钮 */}
              <button
                onClick={() => dispatch(goToStep(0))}
                disabled={isControlDisabled || currentStep <= 0}
                className="control-button group"
                title="跳到开始"
              >
                <FaFastBackward size={14} className="group-hover:scale-110 transition-transform" />
              </button>
              
              {/* 重置按钮 */}
              <button
                onClick={handleReset}
                disabled={isControlDisabled}
                className="control-button group"
                title="重置"
              >
                <BiReset size={14} className="group-hover:scale-110 transition-transform" />
              </button>
              
              {/* 上一步按钮 */}
              <button
                onClick={() => handleStepNav('prev')}
                disabled={isControlDisabled || currentStep <= 0}
                className="control-button group"
                title="上一步"
              >
                <FaStepBackward size={14} className="group-hover:scale-110 transition-transform" />
              </button>
              
              {/* 播放/暂停按钮 */}
              <button
                onClick={handlePlayPause}
                disabled={isControlDisabled}
                className="control-button-primary group"
                title={playbackState === 'playing' ? "暂停" : "播放"}
              >
                {playbackState === 'playing' ? (
                  <FaPause size={16} className="group-hover:scale-110 transition-transform" />
                ) : (
                  <FaPlay size={16} className="group-hover:scale-110 transition-transform ml-0.5" />
                )}
              </button>
              
              {/* 下一步按钮 */}
              <button
                onClick={() => handleStepNav('next')}
                disabled={isControlDisabled || currentStep >= steps.length - 1}
                className="control-button group"
                title="下一步"
              >
                <FaStepForward size={14} className="group-hover:scale-110 transition-transform" />
              </button>
              
              {/* 跳到结束按钮 */}
              <button
                onClick={() => dispatch(goToStep(steps.length - 1))}
                disabled={isControlDisabled || currentStep >= steps.length - 1}
                className="control-button group"
                title="跳到结束"
              >
                <FaFastForward size={14} className="group-hover:scale-110 transition-transform" />
              </button>
            </div>
            
            {/* 播放速度控制 */}
            <div className="speed-control-area">
              <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">播放速度:</span>
              <div className="flex space-x-1">
                {[0.5, 1, 2, 3].map(speed => (
                  <button
                    key={speed}
                    onClick={() => handleSpeedChange(speed)}
                    disabled={isControlDisabled}
                    className={`speed-button ${playbackSpeed === speed ? 'active' : ''}`}
                    title={`播放速度 ${speed}x`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaybackControls; 