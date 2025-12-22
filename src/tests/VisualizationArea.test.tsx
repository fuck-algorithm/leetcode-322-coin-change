import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import VisualizationArea from '../components/VisualizationArea';
import { AlgorithmType } from '../types';

// 创建mock store
const mockStore = configureStore([]);

describe('VisualizationArea Component', () => {
  let store: any;

  beforeEach(() => {
    // 设置测试用的初始状态
    const initialState = {
      algorithm: {
        type: AlgorithmType.DP,
        steps: [
          {
            id: 0,
            description: '初始化DP表',
            state: {
              dp: [0, Infinity, Infinity, Infinity, Infinity, Infinity],
              currentAmount: 0,
              bestCombinations: [[]]
            }
          }
        ],
        currentStep: 0,
        input: {
          coins: [1, 2, 5],
          amount: 5
        },
        output: {
          result: 1,
          solution: [5]
        },
        isInitialized: true,
        isExecuting: false
      }
    };
    store = mockStore(initialState);
  });

  test('渲染DP可视化区域', () => {
    // 组件渲染
    render(
      <Provider store={store}>
        <VisualizationArea />
      </Provider>
    );

    // 检查SVG元素是否存在
    const svgElement = document.querySelector('svg');
    expect(svgElement).toBeInTheDocument();
  });

  test('显示正确的算法类型', () => {
    // 组件渲染
    const { container } = render(
      <Provider store={store}>
        <VisualizationArea />
      </Provider>
    );

    // 检查是否包含动态规划算法的标题
    expect(container.textContent).toContain('动态规划算法');
  });

  test('使用空状态时显示提示信息', () => {
    // 设置空状态
    const emptyState = {
      algorithm: {
        type: AlgorithmType.DP,
        steps: [],
        currentStep: 0,
        input: {
          coins: [],
          amount: 0
        },
        output: null,
        isInitialized: false,
        isExecuting: false
      }
    };
    const emptyStore = mockStore(emptyState);

    // 组件渲染
    const { container } = render(
      <Provider store={emptyStore}>
        <VisualizationArea />
      </Provider>
    );

    // 检查是否显示暂无可视化数据的提示
    expect(container.textContent).toContain('暂无可视化数据');
  });

  // 更多测试可以在这里添加，例如测试不同算法类型的渲染、交互功能等
}); 