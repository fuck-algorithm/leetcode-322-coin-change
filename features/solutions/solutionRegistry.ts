import type { InputSample, SolutionDefinition } from '../../types';
import {
  BRUTE_LIMITS,
  DP_LIMITS,
  GREEDY_LIMITS,
  MEMO_LIMITS,
  DEFAULT_INPUT,
  formatCoinInput,
  generateRandomCoinInput,
  validateCoinInput
} from './input';
import { buildDpSteps } from './steps/dpSteps';
import { buildMemoSteps } from './steps/memoSteps';
import { buildGreedySteps } from './steps/greedySteps';
import { buildBruteSteps } from './steps/bruteSteps';
import { buildDpCodes } from './codes/dpCodes';
import { buildMemoCodes } from './codes/memoCodes';
import { buildGreedyCodes } from './codes/greedyCodes';
import { buildBruteCodes } from './codes/bruteCodes';
import type { CoinInput } from './input';

type Builder = (input: CoinInput) => SolutionDefinition['steps'];

/** 小输入样例：四种解法都能逐步演示同一组数据。 */
const SMALL = { coins: [1, 2, 5], amount: 4 };
const SMALL_SAMPLE = formatCoinInput(SMALL);

function samplesFor(limits: typeof DP_LIMITS): InputSample[] {
  const candidates: InputSample[] = [
    { id: 's1', label: '样例 1：1,2,5 凑 4', labelEn: 'Sample 1: 1,2,5 → 4', value: SMALL_SAMPLE },
    { id: 's2', label: '样例 2：官方示例 1,2,5 凑 11', labelEn: 'Sample 2: official 1,2,5 → 11', value: formatCoinInput({ coins: [1, 2, 5], amount: 11 }) },
    { id: 's3', label: '样例 3：贪心陷阱 1,3,4 凑 6', labelEn: 'Sample 3: greedy trap 1,3,4 → 6', value: formatCoinInput({ coins: [1, 3, 4], amount: 6 }) },
    { id: 's4', label: '样例 4：无解 2 凑 3', labelEn: 'Sample 4: impossible 2 → 3', value: formatCoinInput({ coins: [2], amount: 3 }) }
  ];
  // 超出该解法演示规模的样例不出现，避免静默替换成别的数据。
  return candidates.filter((sample) => validateCoinInput(sample.value, limits).valid);
}

const DP_CHOICES =
  'dp[i] 表示凑出金额 i 的最少硬币数；dp[i] = min(dp[i − coin] + 1)。先读依赖、再算候选、严格小于才写回；∞ 表示暂不可达，' +
  '最后 dp[amount] 为 ∞ 时返回 -1。时间 O(amount·n)，空间 O(amount)，额外保存 choice 用于重建组合。';
const DP_CHOICES_EN =
  'dp[i] is the fewest coins for amount i, dp[i] = min(dp[i - coin] + 1). Read the dependency, form the candidate, and write back only ' +
  'when it is strictly smaller; infinity means unreachable, and dp[amount] = infinity returns -1. O(amount·n) time and O(amount) space, plus choice for reconstruction.';

const MEMO_CHOICES =
  '自顶向下 dfs(remaining) + memo：先判 remaining<0 / ==0，再查缓存；命中直接返回，未命中才尝试每种面额。' +
  'memo 的 -1 表示“算过且不可达”，与“未计算”严格区分。时间 O(amount·n)，空间 O(amount)；递归深度可能到达 amount。';
const MEMO_CHOICES_EN =
  'Top-down dfs(remaining) with memo: handle remaining < 0 and == 0 first, then check the cache. A hit returns immediately; only a miss ' +
  'tries each coin. A memo value of -1 means computed-but-unreachable, which differs from not computed. O(amount·n) time, O(amount) space, with recursion up to amount.';

const GREEDY_CHOICES =
  '每次尽量多用最大的硬币。它只在“面额体系规范”等前提下才与最优一致；本题不保证最优，也不保证能判断无解，' +
  '例如 [1,3,4] 凑 6 会得到 4+1+1=3 枚，而最优是 3+3=2 枚。这里如实展示该缺陷，仅作对照，不作为答案。';
const GREEDY_CHOICES_EN =
  'Always use as many of the largest coins as possible. It matches the optimum only under special coin systems; here it does not guarantee ' +
  'optimality or even detecting infeasibility — [1,3,4] with 6 gives 4+1+1=3 coins while the optimum is 3+3=2. This demo shows that gap honestly.';

const BRUTE_CHOICES =
  '回溯枚举所有组合：终止判断 → 选面额 → 加入 path → 递归 → 子调用返回 → 撤销选择。' +
  '撤销与递归返回分成两步；找到解时把 path 复制成 bestPath，之后的撤销不影响副本。不剪枝，指数级时间，只适合演示小输入。';
const BRUTE_CHOICES_EN =
  'Backtracking over every combination: test the base case, pick a coin, append to path, recurse, accept the child return, then undo. ' +
  'Undo and return are separate events; when a solution is found path is copied into bestPath so later undos cannot change it. No pruning, exponential time, small inputs only.';

function definition(spec: {
  id: string;
  name: string;
  nameEn: string;
  thought: string;
  thoughtEn: string;
  limits: typeof DP_LIMITS;
  buildSteps: Builder;
  codes: ReturnType<typeof buildDpCodes>;
}): SolutionDefinition {
  const trimmedSamples = samplesFor(spec.limits);
  return {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    thought: spec.thought,
    thoughtEn: spec.thoughtEn,
    samples: trimmedSamples,
    samplesEn: trimmedSamples.map((sample) => ({ id: sample.id, label: sample.labelEn ?? sample.label, value: sample.value })),
    codes: spec.codes,
    steps: spec.buildSteps(parseSample(trimmedSamples[0].value)),
    buildSteps: (parsed) => spec.buildSteps(parsed as CoinInput),
    validateInput: (raw) => validateCoinInput(raw, spec.limits),
    generateRandom: () => {
      for (let attempt = 0; attempt < 50; attempt += 1) {
        const raw = generateRandomCoinInput(spec.limits);
        if (validateCoinInput(raw, spec.limits).valid) {
          return raw;
        }
      }
      return trimmedSamples[0].value;
    }
  };
}

function parseSample(raw: string): CoinInput {
  const parsed = JSON.parse(raw) as CoinInput;
  return { coins: [...parsed.coins], amount: parsed.amount };
}

/**
 * 四种解法共享题意与不可变输入，各自有独立步骤、代码与画布。
 * 演示规模由各解法的 limits 决定：切换解法时不会执行另一种解法的输入。
 */
export function createSolutionRegistry(): SolutionDefinition[] {
  return [
    definition({
      id: 'dp',
      name: '动态规划（推荐）',
      nameEn: 'Dynamic programming (recommended)',
      thought: DP_CHOICES,
      thoughtEn: DP_CHOICES_EN,
      limits: DP_LIMITS,
      buildSteps: buildDpSteps,
      codes: buildDpCodes()
    }),
    definition({
      id: 'memo',
      name: '记忆化搜索',
      nameEn: 'Memoized search',
      thought: MEMO_CHOICES,
      thoughtEn: MEMO_CHOICES_EN,
      limits: MEMO_LIMITS,
      buildSteps: buildMemoSteps,
      codes: buildMemoCodes()
    }),
    definition({
      id: 'greedy',
      name: '贪心（不保证最优）',
      nameEn: 'Greedy (not always optimal)',
      thought: GREEDY_CHOICES,
      thoughtEn: GREEDY_CHOICES_EN,
      limits: GREEDY_LIMITS,
      buildSteps: buildGreedySteps,
      codes: buildGreedyCodes()
    }),
    definition({
      id: 'brute',
      name: '回溯枚举（最直观）',
      nameEn: 'Backtracking enumeration',
      thought: BRUTE_CHOICES,
      thoughtEn: BRUTE_CHOICES_EN,
      limits: BRUTE_LIMITS,
      buildSteps: buildBruteSteps,
      codes: buildBruteCodes()
    })
  ];
}


export const DEFAULT_SOLUTION_INPUT = DEFAULT_INPUT;
