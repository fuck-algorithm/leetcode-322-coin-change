import React from 'react';

/**
 * 状态指示器组件
 * 显示当前应用的状态和提示信息
 */
interface StatusIndicatorProps {
  hasSteps: boolean;
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  algorithmType: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  hasSteps,
  isPlaying,
  currentStep,
  totalSteps,
  algorithmType
}) => {
  const getStatusMessage = () => {
    if (!hasSteps) {
      return {
        icon: '⏳',
        message: '请设置参数并点击"开始计算"',
        color: 'text-gray-500'
      };
    }
    
    if (isPlaying) {
      return {
        icon: '▶️',
        message: '正在播放算法执行过程...',
        color: 'text-green-600'
      };
    }
    
    if (currentStep >= totalSteps - 1) {
      return {
        icon: '✅',
        message: '算法执行完成！',
        color: 'text-blue-600'
      };
    }
    
    return {
      icon: '⏸️',
      message: '已暂停，可以手动控制步骤',
      color: 'text-orange-600'
    };
  };

  const status = getStatusMessage();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3 mb-4">
      <div className="flex items-center">
        <span className="text-lg mr-2">{status.icon}</span>
        <div>
          <p className={`text-sm font-medium ${status.color}`}>
            {status.message}
          </p>
          {hasSteps && (
            <p className="text-xs text-gray-500 mt-1">
              当前步骤: {currentStep + 1} / {totalSteps}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusIndicator;