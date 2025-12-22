import React, { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

interface MainLayoutProps {
  header?: ReactNode;
  visualizationArea: ReactNode;
  controlPanel?: ReactNode;
  className?: string;
}

/**
 * 主布局组件
 * 实现单屏布局，确保所有内容在一个屏幕内完整展示
 */
const MainLayout: React.FC<MainLayoutProps> = ({
  header,
  visualizationArea,
  controlPanel,
  className = '',
}) => {
  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // 监听窗口大小变化，调整布局
  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 计算主内容区域的最大高度（减去头部高度）
  const headerHeight = header ? 60 : 0; // 紧凑头部高度
  const mainContentMaxHeight = dimensions.height - headerHeight;

  return (
    <div 
      className={`main-layout flex flex-col w-full h-screen bg-gray-100 overflow-hidden ${className}`}
      style={{ 
        height: `${dimensions.height}px`,
        width: `${dimensions.width}px`
      }}
    >
      {/* 顶部区域 - 紧凑设计 */}
      {header && (
        <header className="flex-shrink-0 shadow-sm z-10">
          {header}
        </header>
      )}

      {/* 主内容区域 - 占据剩余空间，无滚动 */}
      <div 
        className="flex-grow overflow-hidden"
        style={{ height: `${mainContentMaxHeight}px` }}
      >
        {visualizationArea}
      </div>

      {/* 底部控制面板 - 仅在存在时显示 */}
      {controlPanel && (
        <div className="flex-shrink-0 border-t border-gray-200 bg-gray-50 shadow-inner z-10 py-2">
          <div className="w-full px-2">
            {controlPanel}
          </div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;