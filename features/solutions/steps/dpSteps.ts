import type { AlgorithmStep, CanvasArrow, CanvasFrame } from '../../../types';
import { bilingual } from '../frameKit';
import { dpFrame, dependencyArrow, commitArrow } from '../dpFrame';
import type { CardValue, DpViewState } from '../dpFrame';
import type { CoinInput } from '../input';
import { appendStep, frame, validateSteps } from '../stepKit';

const READ_DETAIL = {
  notes: [
    bilingual('上排是可用面额；中间是 dp 表，一格一个金额。', 'Top row: coin values. Middle row: one dp cell per amount.'),
    bilingual('卡片区分“候选值”与“已写回值”：写回前目标格仍是旧值。', 'Cards separate a candidate from the committed value; the target keeps its old value until commit.')
  ],
  notesEn: [
    'Top row: coin values. Middle row: one dp cell per amount.',
    'Cards separate a candidate from the committed value; the target keeps its old value until commit.'
  ]
};

/**
 * 动态规划（自底向上，完全背包变体）。
 * 事件顺序来自 codes/dpCodes.ts：外层金额边界 → 取面额 → 面额过大拒绝
 * → 依赖不可达拒绝 → 读取依赖 → 计算候选 → 严格小于判断 → 写回 → 记录 choice。
 */
export function buildDpSteps(input: CoinInput): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const { coins, amount } = input;
  const dp = new Array<number>(amount + 1).fill(Infinity);
  const choice = new Array<number>(amount + 1).fill(-1);
  const done: number[] = [];
  const rejected: number[] = [];

  const base: DpViewState = {
    dp,
    choice,
    focus: null,
    dependency: null,
    written: null,
    done,
    activeCoin: null,
    acceptedCoins: [],
    rejectedCoins: rejected
  };
  const view = (patch: Partial<DpViewState>): DpViewState => ({
    ...base,
    ...patch,
    dp: [...dp],
    choice: [...choice],
    done: [...done],
    acceptedCoins: [],
    rejectedCoins: [...rejected]
  });
  /** 帧 + 本步附加解释元素。 */
  const scene = (
    patch: Partial<DpViewState>,
    extra: { labels?: CanvasFrame['labels']; arrows?: CanvasArrow[] } = {}
  ): CanvasFrame => {
    const state = view(patch);
    const built = dpFrame(input, state);
    return frame(built.nodes, built.notes, READ_DETAIL.notesEn, {
      labels: [...built.labels, ...(extra.labels ?? [])],
      arrows: [...built.arrows, ...(extra.arrows ?? [])],
      containers: built.containers
    });
  };
  const push = (spec: Parameters<typeof appendStep>[1]) => appendStep(steps, spec);
  /** 写回帧的两条箭头：依赖读取 + 候选卡片写回目标格。 */
  const writeArrows = (i: number, dependency: number, coin: number, slot: 'candidate', cards: CardValue[]) => {
    const nodes = dpFrame(input, view({ focus: i, dependency, cards, written: i })).nodes;
    const read = dependencyArrow(nodes, i, dependency, coin);
    const commit = commitArrow(nodes, slot, i);
    return [...(read ? [read] : []), ...(commit ? [commit] : [])];
  };
  /** 依赖读取箭头：来源 dp[i-coin] → 目标 dp[i]，只读，目标仍为旧值。 */
  const dependencyArrows = (i: number, dependency: number, coin: number) => {
    const arrow = dependencyArrow(dpFrame(input, view({ focus: i, dependency })).nodes, i, dependency, coin);
    return arrow ? [{ ...arrow, text: bilingual(`dp[${dependency}]=${displayOf(dp[dependency])}`, `dp[${dependency}]=${displayOf(dp[dependency])}`) }] : [];
  };

  // 0. 初始化：tables 全部未计算，面额来自输入
  push({
    operation: 'init',
    anchor: 'init',
    variables: { amount, coins: [...coins] },
    title: '准备 dp 表',
    titleEn: 'Prepare the dp table',
    narration: `目标金额 ${amount}，可用面额 ${coins.join('、')}；dp 表一格代表一个金额，初始全部不可达。`,
    narrationEn: `Target ${amount} with coins ${coins.join(', ')}; one cell per amount, all unreachable at first.`,
    frame: scene({})
  });

  // 1. dp[0]=0
  dp[0] = 0;
  done.push(0);
  push({
    operation: 'update',
    anchor: 'base',
    variables: { 'dp[0]': 0 },
    title: '置 dp[0]=0',
    titleEn: 'Set dp[0]=0',
    narration: '凑出金额 0 不需要任何硬币，所以 dp[0]=0；它是唯一不依赖其他格子的边界值。',
    narrationEn: 'Amount 0 needs no coins, so dp[0]=0; it is the only boundary value that depends on nothing else.',
    frame: scene({ written: 0 })
  });

  const evaluate = (i: number, coinIndex: number, coin: number): void => {
    const focus: Partial<DpViewState> = { focus: i, activeCoin: coinIndex };

    // 2. 面额过大：先判断，再拒绝
    if (coin > i) {
      push({
        operation: 'compare',
        anchor: 'guard',
        variables: { i, coin, result: 'true' },
        title: `coin=${coin} > i=${i}`,
        titleEn: `coin=${coin} > i=${i}`,
        narration: `coin=${coin} 大于 ${i} 为 true：这枚硬币放不进 dp[${i}]；此刻还没有跳过。`,
        narrationEn: `coin=${coin} > ${i} is true: the coin cannot fit dp[${i}]; the skip has not happened yet.`,
        frame: scene(focus)
      });
      push({
        operation: 'skip',
        anchor: 'guard_skip',
        variables: { i, coin, reason: 'coin > i' },
        title: `跳过面额 ${coin}`,
        titleEn: `Skip coin ${coin}`,
        narration: `continue：不读取 dp[${i - coin}]，dp[${i}] 保持 ${displayOf(dp[i])}。`,
        narrationEn: `continue: do not read dp[${i - coin}]; dp[${i}] stays ${displayOf(dp[i])}.`,
        frame: scene({ ...focus, rejectedCoins: [...rejected, coinIndex] })
      });
      rejected.push(coinIndex);
      return;
    }

    // 3. 依赖不可达：先判断，再拒绝，不把 ∞+1 当枚数
    if (dp[i - coin] === Infinity) {
      const dependency = i - coin;
      push({
        operation: 'compare',
        anchor: 'dep_guard',
        variables: { i, coin, dependency, dependencyValue: '∞', result: 'true' },
        title: `dp[${dependency}] 不可达`,
        titleEn: `dp[${dependency}] is unreachable`,
        narration: `dp[${dependency}] 仍是 ∞：没有合法组合，所以本轮不产生候选，也不会把 ∞+1 当成普通枚数。`,
        narrationEn: `dp[${dependency}] is still ∞: no legal combination, so no candidate is produced and ∞+1 is not treated as a count.`,
        frame: scene({ ...focus, dependency })
      });
      push({
        operation: 'skip',
        anchor: 'dep_skip',
        variables: { i, coin, reason: 'dependency unreachable' },
        title: `跳过面额 ${coin}：依赖不可达`,
        titleEn: `Skip coin ${coin}: unreachable dependency`,
        narration: `continue：dp[${i}] 保持 ${displayOf(dp[i])}；不是候选更差，而是候选根本不存在。`,
        narrationEn: `continue: dp[${i}] stays ${displayOf(dp[i])}; the candidate does not exist instead of merely being worse.`,
        frame: scene({ ...focus, dependency })
      });
      return;
    }

    const dependency = i - coin;
    const dependencyValue = dp[dependency];
    const old = dp[i];
    const candidate = dependencyValue + 1;
    const cards: CardValue[] = [
      { slot: 'i', label: bilingual('i', 'i'), value: String(i) },
      { slot: 'coin', label: bilingual('coin', 'coin'), value: String(coin) },
      { slot: 'old', label: bilingual('dp[i] 旧值', 'dp[i] old'), value: displayOf(old) },
      { slot: 'candidate', label: bilingual('candidate', 'candidate'), value: String(candidate) }
    ];

    // 4. 读取依赖：只读，目标仍为旧值
    push({
      operation: 'read',
      anchor: 'dep_read',
      variables: { i, coin, dependency, dependencyValue: displayOf(dependencyValue), old: displayOf(old) },
      title: `读取 dp[${dependency}]=${dependencyValue}`,
      titleEn: `Read dp[${dependency}]=${dependencyValue}`,
      narration: `读取 dp[${dependency}]=${dependencyValue}；dp[${i}] 仍是 ${displayOf(old)}，候选还没出现。`,
      narrationEn: `Read dp[${dependency}]=${dependencyValue}; dp[${i}] is still ${displayOf(old)} and no candidate exists yet.`,
      frame: scene(
        { ...focus, dependency, cards: cards.slice(0, 3) },
        { arrows: dependencyArrows(i, dependency, coin) }
      )
    });

    // 5. 计算候选：公式可见，尚未写回
    push({
      operation: 'calculate',
      anchor: 'calculate',
      variables: { i, coin, dependency, candidate: String(candidate), old: displayOf(old) },
      title: `候选 = ${dependencyValue} + 1 = ${candidate}`,
      titleEn: `Candidate = ${dependencyValue} + 1 = ${candidate}`,
      narration: `candidate = dp[${dependency}] + 1 = ${dependencyValue} + 1 = ${candidate}；这是候选，不是已提交的 dp[${i}]。`,
      narrationEn: `candidate = dp[${dependency}] + 1 = ${dependencyValue} + 1 = ${candidate}; it is a candidate, not the committed dp[${i}].`,
      frame: scene({ ...focus, dependency, cards })
    });

    // 6. 严格小于判断：相等也为 false
    const improves = candidate < old;
    push({
      operation: 'compare',
      anchor: 'compare',
      variables: { candidate: String(candidate), old: displayOf(old), result: improves ? 'true' : 'false' },
      title: `判断 ${candidate} < ${displayOf(old)}`,
      titleEn: `Compare ${candidate} < ${displayOf(old)}`,
      narration: improves
        ? `${candidate} < ${displayOf(old)} 为 true：候选更少，下一步才写回 dp[${i}]。`
        : `${candidate} < ${displayOf(old)} 为 false：不改善，保留旧值与 choice，不写回。`,
      narrationEn: improves
        ? `${candidate} < ${displayOf(old)} is true: the candidate is smaller, so the next step writes dp[${i}].`
        : `${candidate} < ${displayOf(old)} is false: no improvement, so the old value and choice stay and nothing is written.`,
      frame: scene({ ...focus, dependency, cards })
    });

    if (!improves) {
      // 7. 未更新也成帧：说明 dp[i] 为什么不改
      push({
        operation: 'skip',
        anchor: 'compare',
        variables: { i, coin, candidate, kept: displayOf(old) },
        title: `dp[${i}] 保持 ${displayOf(old)}`,
        titleEn: `dp[${i}] stays ${displayOf(old)}`,
        narration: `候选 ${candidate} 没有严格小于 ${displayOf(old)}，所以 dp[${i}] 不变，choice[${i}] 也不改写成 ${coin}。`,
        narrationEn: `Candidate ${candidate} is not strictly smaller than ${displayOf(old)}, so dp[${i}] stays and choice[${i}] is not changed to ${coin}.`,
        frame: scene({ ...focus, dependency, cards })
      });
      return;
    }

    // 8. 写回 dp[i]
    dp[i] = candidate;
    push({
      operation: 'update',
      anchor: 'commit',
      variables: { i, coin, from: displayOf(old), to: String(candidate) },
      title: `写回 dp[${i}]: ${displayOf(old)} → ${candidate}`,
      titleEn: `Write dp[${i}]: ${displayOf(old)} → ${candidate}`,
      narration: `dp[${i}]: ${displayOf(old)} → ${candidate}；旧值保留在卡片上，来源是 dp[${dependency}]+1。`,
      narrationEn: `dp[${i}]: ${displayOf(old)} → ${candidate}; the old value stays on a card and the source is dp[${dependency}]+1.`,
      frame: scene({ ...focus, dependency, cards, written: i }, {
        labels: [
          {
            id: `write-${i}`,
            targetId: `dp-${i}`,
            text: bilingual(`dp[${i}]: ${displayOf(old)} → ${candidate}`, `dp[${i}]: ${displayOf(old)} → ${candidate}`),
            detail: bilingual(`来自 dp[${dependency}]=${dependencyValue} 再加 1`, `from dp[${dependency}]=${dependencyValue} plus one`),
            position: 'bottom',
            variant: 'callout',
            tone: 'accent'
          }
        ],
        arrows: writeArrows(i, dependency, coin, 'candidate', cards)
      })
    });

    // 9. 记录 choice[i]
    choice[i] = coin;
    done.push(i);
    push({
      operation: 'update',
      anchor: 'choice',
      variables: { i, 'choice[i]': coin },
      title: `记录 choice[${i}]=${coin}`,
      titleEn: `Record choice[${i}]=${coin}`,
      narration: `选择记录与最优值分开：choice[${i}]=${coin}；只有真实的 choice 才能用于后续重建组合。`,
      narrationEn: `The choice record is separate from the optimal value: choice[${i}]=${coin}; only this real record can drive reconstruction later.`,
      frame: scene({ ...focus, dependency, cards, written: i })
    });
  };

  for (let i = 1; i <= amount; i += 1) {
    push({
      operation: 'compare',
      anchor: 'loop_i',
      variables: { i, amount },
      title: `检查金额 ${i}`,
      titleEn: `Check amount ${i}`,
      narration: `i=${i} ≤ ${amount} 为 true：进入本轮，处理 dp[${i}]（当前 ${displayOf(dp[i])}）。`,
      narrationEn: `i=${i} <= ${amount} is true: start this round for dp[${i}] (currently ${displayOf(dp[i])}).`,
      frame: scene({ focus: i })
    });
    for (let coinIndex = 0; coinIndex < coins.length; coinIndex += 1) {
      const coin = coins[coinIndex];
      push({
        operation: 'read',
        anchor: 'loop_coin',
        variables: { i, coin, coinIndex },
        title: `取出面额 ${coin}`,
        titleEn: `Take coin ${coin}`,
        narration: `本轮尝试第 ${coinIndex + 1} 枚硬币，面额 ${coin}；先判断它是否放得进 ${i}。`,
        narrationEn: `Try coin #${coinIndex + 1}, value ${coin}; first check whether it fits amount ${i}.`,
        frame: scene({ focus: i, activeCoin: coinIndex })
      });
      evaluate(i, coinIndex, coin);
    }
    push({
      operation: 'move',
      anchor: 'loop_i',
      variables: { i, next: i + 1 },
      title: `金额 ${i} 处理完毕`,
      titleEn: `Amount ${i} finished`,
      narration: `本金额的所有面额已尝试；下一步 i: ${i} → ${i + 1}，再检查循环边界。`,
      narrationEn: `All coins were tried for this amount; next i: ${i} → ${i + 1}, then check the loop boundary again.`,
      frame: scene({ focus: i })
    });
  }

  push({
    operation: 'compare',
    anchor: 'loop_i',
    variables: { i: amount + 1, amount },
    title: '循环结束',
    titleEn: 'Loop ends',
    narration: `i=${amount + 1} ≤ ${amount} 为 false：全部金额已计算，不再读取新格。`,
    narrationEn: `i=${amount + 1} <= ${amount} is false: every amount is computed and no new cell is read.`,
    frame: scene({ focus: null })
  });

  const result = dp[amount];
  const feasible = result !== Infinity;
  push({
    operation: 'return',
    anchor: 'return',
    variables: { 'dp[amount]': displayOf(result), returned: feasible ? result : -1 },
    title: feasible ? `返回 dp[${amount}]=${result}` : `dp[${amount}] 不可达，返回 -1`,
    titleEn: feasible ? `Return dp[${amount}]=${result}` : `dp[${amount}] unreachable, return -1`,
    narration: feasible
      ? `dp[${amount}]=${result} 是凑出 ${amount} 的最少硬币数，函数返回 ${result}。`
      : `dp[${amount}] 仍是 ∞：没有任何组合能凑出 ${amount}，按题意返回 -1。`,
    narrationEn: feasible
      ? `dp[${amount}]=${result} is the fewest coins for ${amount}, so the function returns ${result}.`
      : `dp[${amount}] is still ∞: no combination makes ${amount}, so the function returns -1 as the problem requires.`,
    frame: scene({
      focus: null,
      done: [...done],
      answer: feasible
        ? { value: String(result), detail: bilingual(`凑出 ${amount} 的最少硬币数`, `fewest coins for ${amount}`), status: 'done' }
        : { value: '-1', detail: bilingual(`金额 ${amount} 不可达`, `amount ${amount} is unreachable`), status: 'error' }
    })
  });

  validateSteps('dp', steps);
  return steps;
}

function displayOf(value: number): string {
  return value === Infinity ? '∞' : String(value);
}
