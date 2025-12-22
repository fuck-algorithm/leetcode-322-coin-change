import type { AlgorithmExecutor, AlgorithmTypeValue } from '../types';
import { AlgorithmType } from '../types';
import { DPAlgorithm } from './dp';
import { MemoAlgorithm } from './memo';
import { GreedyAlgorithm } from './greedy';
import { BruteAlgorithm } from './brute';

/**
 * 算法工厂，根据算法类型创建对应的算法执行器
 */
export class AlgorithmFactory {
  private static algorithms: Record<AlgorithmTypeValue, AlgorithmExecutor> = {
    [AlgorithmType.DP]: new DPAlgorithm(),
    [AlgorithmType.MEMO]: new MemoAlgorithm(),
    [AlgorithmType.GREEDY]: new GreedyAlgorithm(),
    [AlgorithmType.BRUTE]: new BruteAlgorithm()
  };

  /**
   * 获取指定类型的算法执行器
   * @param type 算法类型
   * @returns 算法执行器
   */
  public static getAlgorithm(type: AlgorithmTypeValue): AlgorithmExecutor {
    return this.algorithms[type];
  }

  /**
   * 获取所有算法的类型
   * @returns 算法类型数组
   */
  public static getAlgorithmTypes(): AlgorithmTypeValue[] {
    return Object.values(AlgorithmType);
  }

  /**
   * 获取算法的显示名称
   * @param type 算法类型
   * @returns 算法显示名称
   */
  public static getAlgorithmName(type: AlgorithmTypeValue): string {
    const names: Record<AlgorithmTypeValue, string> = {
      [AlgorithmType.DP]: '动态规划',
      [AlgorithmType.MEMO]: '记忆化搜索',
      [AlgorithmType.GREEDY]: '贪心算法',
      [AlgorithmType.BRUTE]: '暴力搜索'
    };
    return names[type];
  }

  /**
   * 获取算法的描述
   * @param type 算法类型
   * @returns 算法描述
   */
  public static getAlgorithmDescription(type: AlgorithmTypeValue): string {
    const descriptions: Record<AlgorithmTypeValue, string> = {
      [AlgorithmType.DP]: '自底向上填表，利用状态转移方程求解最优硬币组合',
      [AlgorithmType.MEMO]: '自顶向下递归，使用记忆化避免重复计算',
      [AlgorithmType.GREEDY]: '每次选择最大面额硬币，不保证最优解',
      [AlgorithmType.BRUTE]: '穷举所有可能的硬币组合，保证最优解但效率低'
    };
    return descriptions[type];
  }
} 