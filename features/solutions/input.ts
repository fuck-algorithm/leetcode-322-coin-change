import type { InputValidationResult } from '../../types';

/** 输入是 LeetCode 322 的 coins 与 amount，用 JSON 对象表达。 */
export interface CoinInput {
  coins: number[];
  amount: number;
}

/** 每题允许的演示规模：按真实算法在页面上的可读性设定，不静默截断。 */
export interface DemoLimits {
  maxCoins: number;
  maxCoinValue: number;
  maxAmount: number;
}

export const DP_LIMITS: DemoLimits = { maxCoins: 4, maxCoinValue: 20, maxAmount: 12 };
export const MEMO_LIMITS: DemoLimits = { maxCoins: 3, maxCoinValue: 12, maxAmount: 8 };
export const GREEDY_LIMITS: DemoLimits = { maxCoins: 4, maxCoinValue: 20, maxAmount: 15 };
export const BRUTE_LIMITS: DemoLimits = { maxCoins: 3, maxCoinValue: 8, maxAmount: 5 };

export const DEFAULT_INPUT: CoinInput = { coins: [1, 2, 5], amount: 4 };

export function formatCoinInput(input: CoinInput): string {
  return JSON.stringify({ coins: input.coins, amount: input.amount });
}

function invalid(zh: string, en: string): InputValidationResult {
  return { valid: false, error: { 'zh-CN': zh, en } };
}

export function validateCoinInput(raw: string, limits: DemoLimits): InputValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return invalid(
      '输入格式错误：请写成 {"coins":[1,2,5],"amount":4}',
      'Invalid format. Use {"coins":[1,2,5],"amount":4}'
    );
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return invalid('输入必须是包含 coins 和 amount 的 JSON 对象', 'Input must be a JSON object with coins and amount');
  }
  const coins = (parsed as { coins?: unknown }).coins;
  const amount = (parsed as { amount?: unknown }).amount;

  if (!Array.isArray(coins) || coins.length === 0) {
    return invalid('coins 必须是非空整数数组', 'coins must be a non-empty integer array');
  }
  if (coins.length > limits.maxCoins) {
    return invalid(
      `当前解法最多演示 ${limits.maxCoins} 种硬币；可切换到其他解法演示更大输入`,
      `This solution demonstrates at most ${limits.maxCoins} coin values; switch solutions for a larger input`
    );
  }
  if (!coins.every((coin) => Number.isInteger(coin) && coin >= 1 && coin <= limits.maxCoinValue)) {
    return invalid(
      `每种硬币面值必须是 1 到 ${limits.maxCoinValue} 的整数`,
      `Each coin value must be an integer from 1 to ${limits.maxCoinValue}`
    );
  }
  if (new Set(coins).size !== coins.length) {
    return invalid('硬币面值必须互不相同（题面要求不同面额）', 'Coin values must be distinct');
  }
  if (!Number.isInteger(amount) || (amount as number) < 0 || (amount as number) > limits.maxAmount) {
    return invalid(
      `目标金额必须是 0 到 ${limits.maxAmount} 的整数；更大金额会超出本动画的演示规模`,
      `The target amount must be an integer from 0 to ${limits.maxAmount}; larger amounts exceed this animation's demo scale`
    );
  }

  return { valid: true, parsed: { coins: [...(coins as number[])], amount: amount as number } };
}

/** 随机输入只生成通过同一 validator 的合法数据。 */
export function generateRandomCoinInput(limits: DemoLimits): string {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12].filter((value) => value <= limits.maxCoinValue);
  const coinCount = Math.min(pool.length, 1 + Math.floor(Math.random() * Math.min(3, limits.maxCoins)));
  const coins: number[] = [];
  while (coins.length < coinCount) {
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (!coins.includes(candidate)) {
      coins.push(candidate);
    }
  }
  coins.sort((a, b) => a - b);
  const amount = 2 + Math.floor(Math.random() * Math.min(limits.maxAmount - 1, 9));
  return formatCoinInput({ coins, amount });
}

/**
 * 独立参照实现（纯 DP），只用于对照动画末帧，不参与任何步骤生成。
 * 这是 B11-C012 要求的“最终状态有算法对照”。
 */
export function referenceOptimalCoins(input: CoinInput): number {
  const dp = new Array<number>(input.amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= input.amount; i += 1) {
    for (const coin of input.coins) {
      if (coin <= i && dp[i - coin] + 1 < dp[i]) {
        dp[i] = dp[i - coin] + 1;
      }
    }
  }
  return dp[input.amount] === Infinity ? -1 : dp[input.amount];
}

/** 贪心结果只在“最优”与“贪心结果”对照时使用；它不保证最优。 */
export function referenceGreedyCoins(input: CoinInput): number {
  const sorted = [...input.coins].sort((a, b) => b - a);
  let remaining = input.amount;
  let count = 0;
  for (const coin of sorted) {
    while (remaining >= coin) {
      remaining -= coin;
      count += 1;
    }
  }
  return remaining === 0 ? count : -1;
}
