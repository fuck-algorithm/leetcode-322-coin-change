import type { AlgorithmStep, CanvasFrame } from '../../../types';
import { bilingual } from '../frameKit';
import { memoFrame } from '../memoFrame';
import type { MemoCall, MemoViewState } from '../memoFrame';
import type { CoinInput } from '../input';
import { appendStep, frame, validateSteps } from '../stepKit';

function display(value: number): string {
  return value === Infinity ? '∞' : String(value);
}

/**
 * 记忆化搜索（自顶向下 + 缓存）。
 * 事件顺序来自 codes/memoCodes.ts：终止判断 → 缓存检查（命中/未命中）
 * → 逐个面额递归 → 接收子结果并比较 → 写缓存 → 返回。
 * 调用身份用调用路径 callId，不按参数值合并。
 */
export function buildMemoSteps(input: CoinInput): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const { coins, amount } = input;
  const memo = new Array<number | 'uncomputed'>(amount + 1).fill('uncomputed');
  const calls: MemoCall[] = [];
  let callCount = 0;

  const state = (patch: Partial<MemoViewState> = {}): MemoViewState => ({
    memo: [...memo],
    calls: calls.map((call) => ({ ...call })),
    activeCoin: null,
    ...patch
  });
  const push = (spec: Parameters<typeof appendStep>[1]) => appendStep(steps, spec);
  const scene = (patch: Partial<MemoViewState> = {}, extra: Partial<CanvasFrame> = {}): CanvasFrame => {
    const built = memoFrame(input, state(patch));
    return frame(built.nodes, built.notes, built.notesEn ?? [], {
      labels: [...built.labels, ...(extra.labels ?? [])],
      arrows: [...built.arrows, ...(extra.arrows ?? [])],
      containers: built.containers,
      layoutBounds: built.layoutBounds
    });
  };

  const dfs = (remaining: number, parentCall: MemoCall | undefined, path: string): number => {
    const callId = `dfs:${path}:${remaining}`;
    callCount += 1;
    const call: MemoCall = { callId, remaining, best: '∞', status: 'running' };
    calls.push(call);
    push({
      operation: 'recurse',
      anchor: 'recurse',
      variables: { call: callId, remaining, parent: parentCall?.callId ?? 'main' },
      title: `进入 dfs(${remaining})`,
      titleEn: `Enter dfs(${remaining})`,
      narration: `新建调用帧 dfs(${remaining})（第 ${callCount} 次调用）；它的 best 与父帧的 best 互不共享。`,
      narrationEn: `Enter call frame dfs(${remaining}) (#${callCount}); its best is owned locally and is not shared with the parent frame.`,
      frame: scene({}, {
        labels: [
          {
            id: `call-${callId}`,
            targetId: 'call-stack',
            text: bilingual(`dfs(${remaining}) 入栈`, `dfs(${remaining}) pushed`),
            detail: bilingual('调用身份由调用路径确定，参数相同也不合并', 'Call identity comes from the call path; equal arguments are not merged'),
            position: 'left'
          }
        ]
      })
    });

    // 1. remaining < 0
    if (remaining < 0) {
      calls.pop();
      push({
        operation: 'return',
        anchor: 'negative',
        variables: { remaining, returned: -1 },
        title: `remaining=${remaining} < 0`,
        titleEn: `remaining=${remaining} < 0`,
        narration: `金额为负，这不是可凑出的状态：直接返回 -1，且不写入 memo（负下标不缓存）。`,
        narrationEn: `A negative amount is not a reachable state: return -1 and do not write it to memo (negative indices are not cached).`,
        frame: scene(
          {
            returning: { value: '-1', detail: `dfs(${remaining}) 返回 -1` }
          },
          {
            labels: [
              {
                id: `negative-${callId}`,
                targetId: 'returning',
                text: bilingual('基线返回 -1', 'Baseline returns -1'),
                detail: bilingual(`remaining=${remaining} 是负值`, `remaining=${remaining} is negative`),
                position: 'left'
              }
            ]
          }
        )
      });
      return -1;
    }

    // 2. remaining == 0
    if (remaining === 0) {
      calls.pop();
      push({
        operation: 'return',
        anchor: 'zero',
        variables: { remaining, returned: 0 },
        title: 'remaining=0',
        titleEn: 'remaining=0',
        narration: '金额恰好为 0：不需要硬币，返回 0；这是有效数值，不是“空栈”。',
        narrationEn: 'Amount is exactly 0: no coins needed, so return 0. It is a valid value, not an empty stack.',
        frame: scene({ returning: { value: '0', detail: `dfs(0) 返回 0` } })
      });
      return 0;
    }

    // 3. 缓存检查
    const cached = memo[remaining];
    push({
      operation: 'compare',
      anchor: 'memo_check',
      variables: { remaining, cached: cached === 'uncomputed' ? '未计算' : cached },
      title: `查 memo[${remaining}]`,
      titleEn: `Check memo[${remaining}]`,
      narration:
        cached === 'uncomputed'
          ? `memo[${remaining}] 尚未计算：需要真正递归，不能把空白格当成 0。`
          : `memo[${remaining}] 已计算为 ${cached}：可直接复用，避免重复递归。`,
      narrationEn:
        cached === 'uncomputed'
          ? `memo[${remaining}] is not computed yet: run the recursion; a blank cell is not 0.`
          : `memo[${remaining}] is already ${cached}: reuse it instead of recursing again.`,
      frame: scene({}, {
        labels: [
          {
            id: `memo-check-${callId}`,
            targetId: `memo-${remaining}`,
            text: bilingual(
              cached === 'uncomputed' ? '空白：未计算' : `命中 memo[${remaining}]=${cached}`,
              cached === 'uncomputed' ? 'Blank: not computed' : `memo hit ${cached}`
            ),
            detail: bilingual('-1 与未计算是不同状态的', '-1 and uncomputed are different states'),
            position: 'bottom'
          }
        ]
      })
    });

    if (cached !== 'uncomputed') {
      calls.pop();
      push({
        operation: 'return',
        anchor: 'memo_hit',
        variables: { remaining, returned: cached },
        title: `缓存命中：dfs(${remaining})=${cached}`,
        titleEn: `Memo hit: dfs(${remaining})=${cached}`,
        narration: `memo[${remaining}]=${cached} 直接作为返回值；本次没有展开新的递归分支。`,
        narrationEn: `memo[${remaining}]=${cached} is returned directly; no new recursion branch is expanded.`,
        frame: scene({ returning: { value: String(cached), detail: `dfs(${remaining}) 缓存命中` } })
      });
      return cached;
    }

    // 4. 逐个面额递归
    let best = Infinity;
    for (let coinIndex = 0; coinIndex < coins.length; coinIndex += 1) {
      const coin = coins[coinIndex];
      const before = calls[calls.length - 1];
      before.status = 'waiting';
      push({
        operation: 'read',
        anchor: 'loop_coin',
        variables: { call: callId, coin, remaining },
        title: `尝试面额 ${coin}`,
        titleEn: `Try coin ${coin}`,
        narration: `本帧尝试面额 ${coin}，准备递归计算 dfs(${remaining - coin})；当前 best=${display(best)} 保持不变。`,
        narrationEn: `This frame tries coin ${coin} and is about to recurse into dfs(${remaining - coin}); best stays ${display(best)}.`,
        frame: scene({ activeCoin: coinIndex }, {
          labels: [
            {
              id: `try-${callId}-${coin}`,
              targetId: `coin-${coinIndex}`,
              text: bilingual(`子调用参数 ${remaining} - ${coin}`, `child argument ${remaining} - ${coin}`),
              detail: bilingual(`= ${remaining - coin}`, `= ${remaining - coin}`),
              position: 'bottom'
            }
          ]
        })
      });
      const sub = dfs(remaining - coin, call, `${path}${coin}-`);
      const parent = calls[calls.length - 1];
      parent.status = 'running';
      parent.sub = sub === -1 ? '不可达' : sub;

      // 5. 接收子结果并比较
      const candidate = sub === -1 ? Infinity : sub + 1;
      const improves = sub !== -1 && candidate < best;
      push({
        operation: 'compare',
        anchor: 'compare',
        variables: { call: callId, sub, candidate: sub === -1 ? '-1（不可达）' : candidate, best: display(best) },
        title: sub === -1 ? `子调用返回 -1` : `子调用返回 ${sub}`,
        titleEn: sub === -1 ? `Child returned -1` : `Child returned ${sub}`,
        narration:
          sub === -1
            ? `dfs(${remaining - coin}) 不可达：该候选不参与比较，best 仍为 ${display(best)}。`
            : improves
              ? `候选 ${sub + 1} = ${sub} + 1，严格小于当前 best=${display(best)}：下一步更新 best。`
              : `候选 ${sub + 1} 不小于当前 best=${display(best)}：不更新，保留较小值。`,
        narrationEn:
          sub === -1
            ? `dfs(${remaining - coin}) is unreachable: the candidate is not compared, so best stays ${display(best)}.`
            : improves
              ? `Candidate ${sub + 1} = ${sub} + 1 is strictly smaller than best=${display(best)}: update on the next step.`
              : `Candidate ${sub + 1} is not smaller than best=${display(best)}: keep the smaller value.`,
        frame: scene(
          { returning: { value: sub === -1 ? '-1' : String(sub), detail: `子调用返回给 dfs(${remaining})` } },
          {
            labels: [
              {
                id: `result-${callId}-${coin}`,
                targetId: 'returning',
                text: bilingual(`子结果 ${sub === -1 ? '不可达' : sub}`, `Child result ${sub === -1 ? 'unreachable' : sub}`),
                detail: bilingual(`交给 dfs(${remaining}) 的接收区`, `returned to dfs(${remaining})`),
                position: 'left'
              }
            ]
          }
        )
      });

      if (improves) {
        const previousBest = best;
        best = candidate;
        push({
          operation: 'update',
          anchor: 'update',
          variables: { call: callId, best },
          title: `best: ${display(candidate)}`,
          titleEn: `best: ${display(candidate)}`,
          narration: `best 更新为 ${best}（原值为 ${display(previousBest)}）；只改当前调用帧的局部值，父帧不受影响。`,
          narrationEn: `best becomes ${best} (was ${display(previousBest)}); only this call frame's local value changes, not the parent frame.`,
          frame: scene({}, {
            labels: [
              {
                id: `best-${callId}`,
                targetId: callId,
                text: bilingual(`best = sub + 1 = ${best}`, `best = sub + 1 = ${best}`),
                detail: bilingual('保存当前帧的最小值', 'stores the current frame minimum'),
                position: 'left'
              }
            ]
          })
        });
      }
    }

    // 6. 写缓存并返回
    const result = best === Infinity ? -1 : best;
    memo[remaining] = result;
    const callNow = calls[calls.length - 1];
    callNow.status = 'returned';
    callNow.best = best;
    calls.pop();
    push({
      operation: 'update',
      anchor: 'memo_write',
      variables: { remaining, result },
      title: `写 memo[${remaining}]=${result}`,
      titleEn: `Write memo[${remaining}]=${result}`,
      narration:
        result === -1
          ? `所有面额都不可达，memo[${remaining}]=-1：以后再次进入会直接复用这个“不可达”结论。`
          : `所有面额试完，memo[${remaining}]=${result}；它只由本帧的局部 best 得到。`,
      narrationEn:
        result === -1
          ? `Every coin is unreachable, so memo[${remaining}]=-1; later calls reuse this unreachable conclusion.`
          : `All coins were tried, so memo[${remaining}]=${result}; it comes only from this frame's local best.`,
      frame: scene({}, {
        labels: [
          {
            id: `memo-write-${remaining}`,
            targetId: `memo-${remaining}`,
            text: bilingual(`memo[${remaining}]: 未计算 → ${result}`, `memo[${remaining}]: not computed → ${result}`),
            detail: bilingual('算过的不可达写 -1', 'computed unreachable is stored as -1'),
            position: 'bottom'
          }
        ]
      })
    });
    push({
      operation: 'return',
      anchor: 'return',
      variables: { call: callId, returned: result },
      title: `返回 dfs(${remaining})=${result}`,
      titleEn: `Return dfs(${remaining})=${result}`,
      narration: `dfs(${remaining}) 返回 ${result} 给${parentCall ? `调用者 dfs(${parentCall.remaining})` : '入口'}。`,
      narrationEn: `dfs(${remaining}) returns ${result} to ${parentCall ? `caller dfs(${parentCall.remaining})` : 'the entry point'}.`,
      frame: scene({ returning: { value: String(result), detail: `dfs(${remaining}) 返回` } })
    });
    return result;
  };

  push({
    operation: 'init',
    anchor: 'entry',
    variables: { amount, coins: [...coins] },
    title: '准备缓存与入口',
    titleEn: 'Prepare the memo and the entry call',
    narration: `目标金额 ${amount}，面额 ${coins.join('、')}；memo 全部空白，只比参数不合并调用。`,
    narrationEn: `Target ${amount} with coins ${coins.join(', ')}; memo starts blank and calls are never merged by argument value.`,
    frame: scene()
  });

  const result = dfs(amount, undefined, '');
  push({
    operation: 'return',
    anchor: 'top_call',
    variables: { amount, returned: result },
    title: result === -1 ? `返回 -1：金额 ${amount} 不可达` : `返回 ${result}`,
    titleEn: result === -1 ? `Return -1: amount ${amount} is unreachable` : `Return ${result}`,
    narration:
      result === -1
        ? `入口调用 dfs(${amount}) 返回 -1：没有任何组合能凑出 ${amount}。`
        : `入口调用 dfs(${amount}) 返回 ${result}：自顶向下算出的最少硬币数。`,
    narrationEn:
      result === -1
        ? `Entry dfs(${amount}) returned -1: no combination makes ${amount}.`
        : `Entry dfs(${amount}) returned ${result}: the top-down minimum number of coins.`,
    frame: scene({
      answer: result === -1
        ? { value: '-1', detail: `金额 ${amount} 不可达`, status: 'error' }
        : { value: String(result), detail: `凑出 ${amount} 的最少硬币数`, status: 'done' }
    })
  });

  validateSteps('memo', steps);
  return steps;
}
