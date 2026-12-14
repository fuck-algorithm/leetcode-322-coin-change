import type { AlgorithmStep, CanvasFrame } from '../../../types';
import { bilingual } from '../frameKit';
import { greedyFrame } from '../greedyFrame';
import type { GreedyState } from '../greedyFrame';
import type { CoinInput } from '../input';
import { appendStep, frame, validateSteps } from '../stepKit';

/**
 * 贪心解法：先降序排序，再对每个面额尽量多用。
 * 它不保证最优，分镜必须让“贪心结果”与“DP 最优值”的差异可自解释，
 * 不能把贪心结果当作正确答案展示。
 */
export function buildGreedySteps(input: CoinInput): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const { coins, amount } = input;
  const sorted = [...coins].sort((a, b) => b - a);
  const picked: { id: string; coin: number }[] = [];
  let remaining = amount;
  let used = 0;

  /** 取值卡片：remaining 与 used 的真实值，read/compare/take 帧都要能直接读。 */
  const valueCards = (
    extra: { slot: 'remaining' | 'coin'; label: string; value: string; detail?: string }[] = []
  ): NonNullable<GreedyState['cards']> => {
    const base: NonNullable<GreedyState['cards']> = [
      { slot: 'i', label: 'sorted[i]', value: '—', detail: '按面额顺序前进' },
      { slot: 'coin', label: 'coin', value: '—', detail: '当前面额' },
      { slot: 'old', label: 'used', value: String(used), detail: '已用硬币数' },
      { slot: 'candidate', label: 'picked', value: String(picked.length), detail: '已加入组合' },
      { slot: 'remaining', label: 'remaining', value: String(remaining), detail: '还需凑出' }
    ];
    // 同一 slot 只保留一份：extra 提供本帧的当前值，覆盖占位值。
    return base.map((card) => extra.find((item) => item.slot === card.slot) ?? card);
  };
  const state = (patch: Partial<GreedyState> = {}): GreedyState => ({
    sortedCoins: sorted,
    remaining,
    used,
    activeCoin: null,
    picked: [...picked],
    cards: valueCards(),
    ...patch
  });
  const push = (spec: Parameters<typeof appendStep>[1]) => appendStep(steps, spec);
  const scene = (patch: Partial<GreedyState> = {}, extra: Partial<CanvasFrame> = {}): CanvasFrame => {
    const built = greedyFrame(input, state(patch));
    return frame(built.nodes, built.notes, built.notesEn ?? [], {
      labels: [...built.labels, ...(extra.labels ?? [])],
      arrows: [...built.arrows, ...(extra.arrows ?? [])],
      containers: [...(built.containers ?? [])],
      layoutBounds: built.layoutBounds
    });
  };

  push({
    operation: 'init',
    anchor: 'entry',
    variables: { amount, coins: [...coins] },
    title: '准备贪心输入',
    titleEn: 'Prepare the greedy input',
    narration: `目标金额 ${amount}；贪心会先排序，之后只会按面额顺序向前，不会回头改选。`,
    narrationEn: `Target ${amount}; greedy sorts first, then only moves forward by coin order and never revisits a choice.`,
    frame: scene()
  });

  push({
    operation: 'update',
    anchor: 'sort',
    variables: { sorted: [...sorted] },
    title: '面额降序排序',
    titleEn: 'Sort coins descending',
    narration: `排序后为 [${sorted.join(', ')}]：贪心的前提是“先用最大面额”，这一步不是最优性证明。`,
    narrationEn: `Sorted as [${sorted.join(', ')}]: greedy starts with the largest value, which is not a proof of optimality.`,
    frame: scene()
  });

  push({
    operation: 'update',
    anchor: 'remaining',
    variables: { remaining, used },
    title: `初始化 remaining=${remaining}、used=0`,
    titleEn: `Initialize remaining=${remaining}, used=0`,
    narration: `剩余金额从 ${amount} 开始，已用硬币为 0；后续每次只有在 remaining ≥ coin 时才会取用。`,
    narrationEn: `Remaining starts at ${amount} with 0 coins used; a coin is taken only while remaining >= coin.`,
    frame: scene()
  });

  for (let coinIndex = 0; coinIndex < sorted.length; coinIndex += 1) {
    const coin = sorted[coinIndex];
    push({
      operation: 'read',
      anchor: 'loop_coin',
      variables: { coin, coinIndex, remaining },
      title: `考虑面额 ${coin}`,
      titleEn: `Consider coin ${coin}`,
      narration: `当前最大可用面额 ${coin}；remaining=${remaining}，先检查它是否还能再用一枚。`,
      narrationEn: `Current largest coin ${coin}; remaining=${remaining}. Check whether one more fits.`,
      frame: scene({ activeCoin: coinIndex, cards: valueCards([{ slot: 'coin', label: 'coin', value: String(coin), detail: '当前面额' }]) })
    });

    while (remaining >= coin) {
      // 判断帧：条件为真，尚未取用
      push({
        operation: 'compare',
        anchor: 'guard',
        variables: { coin, remaining, result: 'true' },
        title: `remaining=${remaining} ≥ ${coin}`,
        titleEn: `remaining=${remaining} >= ${coin}`,
        narration: `${remaining} ≥ ${coin} 为 true：可以再取 1 枚 ${coin}；已用硬币数尚未增加。`,
        narrationEn: `${remaining} >= ${coin} is true: one more ${coin} fits; the used count has not increased yet.`,
        frame: scene({ activeCoin: coinIndex, cards: valueCards([{ slot: 'coin', label: 'coin', value: String(coin), detail: '当前面额' }]) })
      });
      remaining -= coin;
      const id = `pick-${picked.length}`;
      picked.push({ id, coin });
      used += 1;
      push({
        operation: 'update',
        anchor: 'take',
        variables: { coin, remaining, used },
        title: `取 1 枚 ${coin}`,
        titleEn: `Take one ${coin}`,
        narration: `remaining: ${remaining + coin} → ${remaining}；这是已经提交的扣减，不是候选。`,
        narrationEn: `remaining: ${remaining + coin} → ${remaining}; this deduction is committed, not a candidate.`,
        frame: scene({ activeCoin: coinIndex, focusPick: id }, {
          labels: [
            {
              id: `take-${id}`,
              targetId: id,
              text: bilingual(`remaining: ${remaining + coin} → ${remaining}`, `remaining: ${remaining + coin} → ${remaining}`),
              detail: bilingual(`扣掉 1 枚 ${coin}`, `deduct one ${coin}`),
              position: 'bottom',
              variant: 'callout',
              tone: 'accent'
            }
          ]
        })
      });
      push({
        operation: 'update',
        anchor: 'count',
        variables: { coin, used },
        title: `已用硬币 +1`,
        titleEn: `Used coins +1`,
        narration: `used: ${used - 1} → ${used}；贪心的计数在扣减之后单独提交，便于核对总数。`,
        narrationEn: `used: ${used - 1} → ${used}; greedy counts after the deduction so the total stays checkable.`,
        frame: scene({ activeCoin: coinIndex, focusPick: id })
      });
    }

    // 条件为假（或面额已耗尽）也必须成帧
    push({
      operation: 'compare',
      anchor: 'guard',
      variables: { coin, remaining, result: 'false' },
      title: `remaining=${remaining} < ${coin}`,
      titleEn: `remaining=${remaining} < ${coin}`,
      narration: `remaining=${remaining} < ${coin} 为 false：再也放不下一枚 ${coin}，改用下一档面额。`,
      narrationEn: `remaining=${remaining} < ${coin} is false: another ${coin} does not fit, so move to the next smaller coin.`,
      frame: scene({ activeCoin: coinIndex, cards: valueCards([{ slot: 'coin', label: 'coin', value: String(coin), detail: '当前面额' }]) })
    });
  }

  const success = remaining === 0;
  push({
    operation: 'return',
    anchor: 'return',
    variables: { remaining, used, returned: success ? used : -1 },
    title: success ? `remaining=0，返回 ${used}` : `remaining=${remaining} ≠ 0，返回 -1`,
    titleEn: success ? `remaining=0, return ${used}` : `remaining=${remaining} != 0, return -1`,
    narration: success
      ? `remaining 恰为 0：贪心凑出了 ${used} 枚硬币；它能得到解，但这不证明它一定是最少枚数。`
      : `remaining=${remaining} 不为 0：贪心按面额顺序走完后仍有缺口，按题意返回 -1（即使其他组合可能可行）。`,
    narrationEn: success
      ? `remaining is exactly 0: greedy used ${used} coins. It found a solution, but that does not prove the fewest coins.`
      : `remaining=${remaining} is not 0: greedy ran out of cheaper options with a gap, so it returns -1 even if another combination exists.`,
    frame: scene(
      {
        activeCoin: null,
        answer: success
          ? { value: String(used), detail: `贪心给出 ${used} 枚`, status: 'done' }
          : { value: '-1', detail: `剩余 ${remaining} 无法用更小面额补齐`, status: 'error' }
      },
      success
        ? {}
        : {
            labels: [
              {
                id: 'greedy-gap',
                targetId: 'result',
                text: bilingual(`剩余 ${remaining} 没被补齐`, `Remainder ${remaining} is not covered`),
                detail: bilingual('贪心不会回头改用更小的面额重排', 'Greedy never backtracks to re-plan with smaller coins'),
                position: 'bottom',
                variant: 'callout',
                tone: 'warning'
              }
            ]
          }
    )
  });

  validateSteps('greedy', steps);
  return steps;
}
