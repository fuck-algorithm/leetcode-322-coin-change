import type { AlgorithmStep, CanvasFrame } from '../../../types';
import { bilingual } from '../frameKit';
import { bruteFrame } from '../bruteFrame';
import type { BruteCall, BruteState } from '../bruteFrame';
import type { CoinInput } from '../input';
import { appendStep, frame, validateSteps } from '../stepKit';

/**
 * 暴力搜索（回溯枚举全部组合）。
 * 事件顺序来自 codes/bruteCodes.ts：终止判断（==0 / <0）→ 选择一个面额
 * → 加入路径 → 递归 → 子调用返回 → 撤销选择 → 下一个面额。
 * 撤销与记录最优点是不同事件；不能把 return 和 undo 合成一帧。
 */
export function buildBruteSteps(input: CoinInput): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const { coins, amount } = input;
  const path: { id: string; coin: number }[] = [];
  const calls: BruteCall[] = [];
  let best: number | null = null;
  let bestCopy: { id: string; coin: number }[] = [];
  let explored = 0;
  let callCount = 0;

  const state = (patch: Partial<BruteState> = {}): BruteState => ({
    calls: calls.map((call) => ({ ...call })),
    activeCoin: null,
    path: [...path],
    best:
      best === null
        ? null
        : { value: String(best), detail: `当前最少 ${best} 枚`, status: 'done' },
    explored,
    ...patch
  });
  const push = (spec: Parameters<typeof appendStep>[1]) => appendStep(steps, spec);
  const scene = (patch: Partial<BruteState> = {}, extra: Partial<CanvasFrame> = {}): CanvasFrame => {
    const built = bruteFrame(input, state(patch));
    return frame(built.nodes, built.notes, built.notesEn ?? [], {
      labels: [...built.labels, ...(extra.labels ?? [])],
      arrows: [...built.arrows, ...(extra.arrows ?? [])],
      containers: built.containers,
      layoutBounds: built.layoutBounds
    });
  };

  const explore = (remaining: number, callId: string) => {
    callCount += 1;
    const call: BruteCall = { callId, remaining, status: 'running' };
    calls.push(call);
    push({
      operation: 'recurse',
      anchor: 'recurse',
      variables: { call: callId, remaining, depth: calls.length },
      title: `进入 explore(${remaining})`,
      titleEn: `Enter explore(${remaining})`,
      narration: `新建调用帧 explore(${remaining})（第 ${callCount} 次）；它还没做任何选择，path 仍是共享的当前路径。`,
      narrationEn: `Enter call frame explore(${remaining}) (#${callCount}); it has made no choice yet and path is still the shared current path.`,
      frame: scene()
    });

    if (remaining === 0) {
      explored += 1;
      const improves = best === null || path.length < best;
      push({
        operation: 'compare',
        anchor: 'compare',
        variables: { completed: path.length, best: best === null ? '未找到' : best, result: improves ? 'true' : 'false' },
        title: improves ? `凑出金额 0，路径 ${path.length} 枚` : `路径 ${path.length} 枚，不改进`,
        titleEn: improves ? `Amount 0 reached with ${path.length} coins` : `${path.length} coins, no improvement`,
        narration: improves
          ? `path 恰好凑出 0，长度 ${path.length} 小于当前最优，下一步记录新的最优组合。`
          : `path 也凑出了 0，但 ${path.length} 枚不小于当前最优 ${best}，不记录。`,
        narrationEn: improves
          ? `The path makes exactly 0 and its length ${path.length} is smaller than the best, so the next step records it.`
          : `The path also makes 0, but ${path.length} is not smaller than best ${best}, so nothing is recorded.`,
        frame: scene()
      });
      if (improves) {
        best = path.length;
        push({
          operation: 'update',
          anchor: 'record',
          variables: { best },
          title: `记录 best=${best}`,
          titleEn: `Record best=${best}`,
          narration: `best: ${best === path.length ? (best - 1 < 0 ? '未找到' : best) : best} → ${best}；此刻只更新最优枚数。`,
          narrationEn: `best is now ${best}; this step only updates the best count.`,
          frame: scene()
        });
        // 复制是独立事件：保存的是副本，随后的撤销不会改它
        bestCopy = [...path];
        push({
          operation: 'insert',
          anchor: 'copy',
          variables: { copy: bestCopy.map((item) => item.coin).join('+') },
          title: `保存组合副本 ${bestCopy.map((item) => item.coin).join('+')}`,
          titleEn: `Save a copy: ${bestCopy.join('+')}`,
          narration: `把当前 path 复制为 [${bestCopy.map((item) => item.coin).join(', ')}]；之后撤销 path 不会修改这份已保存结果。`,
          narrationEn: `Copy the current path to [${bestCopy.map((item) => item.coin).join(', ')}]; undoing path later cannot change this saved result.`,
          frame: scene()
        });
      }
      calls.pop();
      push({
        operation: 'return',
        anchor: 'complete',
        variables: { remaining: 0, stored: best },
        title: `explore(0) 返回`,
        titleEn: `explore(0) returns`,
        narration: `基线调用直接返回；它不撤销选择，撤销由父调用负责。`,
        narrationEn: `The baseline call just returns; it does not undo a choice, which is the parent's job.`,
        frame: scene()
      });
      return;
    }

    if (remaining < 0) {
      explored += 1;
      calls.pop();
      push({
        operation: 'return',
        anchor: 'negative',
        variables: { remaining, reason: 'negative amount' },
        title: `remaining=${remaining} < 0`,
        titleEn: `remaining=${remaining} < 0`,
        narration: `金额为负：这条路径已经超过目标，直接返回，不记录结果。`,
        narrationEn: `Negative amount: the path overshoots the target, so return without recording anything.`,
        frame: scene({}, {
          labels: [
            {
              id: `negative-${callId}`,
              targetId: 'explore-stack',
              text: bilingual('该分支被剪掉', 'This branch is cut off'),
              detail: bilingual('负金额不是结果，也不写 memo', 'A negative amount is not a result and is not memoized'),
              position: 'left'
            }
          ]
        })
      });
      return;
    }

    for (let coinIndex = 0; coinIndex < coins.length; coinIndex += 1) {
      const coin = coins[coinIndex];
      push({
        operation: 'read',
        anchor: 'loop_coin',
        variables: { call: callId, coin, remaining },
        title: `尝试面额 ${coin}`,
        titleEn: `Try coin ${coin}`,
        narration: `本帧选择面额 ${coin}，准备向 path 加入 1 枚并递归 explore(${remaining - coin})。`,
        narrationEn: `This frame picks coin ${coin}, appends one to path, and recurses into explore(${remaining - coin}).`,
        frame: scene({ activeCoin: coinIndex })
      });
      const itemId = `path-${callId.replace(/[^0-9a-z]/gi, '_')}-${coinIndex}-${path.length}`;
      path.push({ id: itemId, coin });
      push({
        operation: 'push',
        anchor: 'sub_call',
        variables: { call: callId, coin, pathLength: path.length },
        title: `加入路径：${coin}`,
        titleEn: `Append ${coin} to the path`,
        narration: `path 由 ${path.length - 1} 枚变为 ${path.length} 枚，然后才递归；选择与递归是两个事件。`,
        narrationEn: `The path grows from ${path.length - 1} to ${path.length} coins, and only then recursion starts; the choice and the call are separate events.`,
        frame: scene({ activeCoin: coinIndex, pathFocus: itemId }, {
          labels: [
            {
              id: `append-${itemId}`,
              targetId: itemId,
              text: bilingual(`path += ${coin}`, `path += ${coin}`),
              detail: bilingual('共享状态随之增加 1 枚', 'the shared state grows by one coin'),
              position: 'left',
              variant: 'callout',
              tone: 'accent'
            }
          ]
        })
      });
      calls[calls.length - 1].status = 'waiting';
      explore(remaining - coin, `${callId}/${coinIndex}`);
      calls[calls.length - 1].status = 'running';
      path.pop();
      push({
        operation: 'pop',
        anchor: 'undo',
        variables: { call: callId, coin, pathLength: path.length },
        title: `撤销选择 ${coin}`,
        titleEn: `Undo the choice ${coin}`,
        narration: `path 由 ${path.length + 1} 枚回到 ${path.length} 枚；已保存的最优副本保持不变。`,
        narrationEn: `The path returns from ${path.length + 1} to ${path.length} coins; the saved best copy is unchanged.`,
        frame: scene({ activeCoin: coinIndex }, {
          labels: [
            {
              id: `undo-${itemId}`,
              targetId: 'current-path',
              text: bilingual(`path: ${path.length + 1} → ${path.length} 枚`, `path: ${path.length + 1} → ${path.length} coins`),
              detail: bilingual('只撤销当前选择，不删除搜索历史', 'undoes only this choice, not the search history'),
              position: 'left',
              variant: 'callout'
            }
          ]
        })
      });
    }

    calls.pop();
    push({
      operation: 'return',
      anchor: 'recurse',
      variables: { call: callId, remaining },
      title: `explore(${remaining}) 返回`,
      titleEn: `explore(${remaining}) returns`,
      narration: `所有面额分支都已尝试并撤销，本帧返回调用者；活跃调用减少一层。`,
      narrationEn: `Every coin branch was tried and undone, so this frame returns to its caller and the active depth drops by one.`,
      frame: scene()
    });
  };

  push({
    operation: 'init',
    anchor: 'entry',
    variables: { amount, coins: [...coins] },
    title: '准备暴力搜索',
    titleEn: 'Prepare the brute-force search',
    narration: `目标金额 ${amount}，面额 ${coins.join('、')}；best 初始为“未找到”，搜索会枚举全部组合。`,
    narrationEn: `Target ${amount} with coins ${coins.join(', ')}; best starts unset and the search enumerates every combination.`,
    frame: scene()
  });
  push({
    operation: 'update',
    anchor: 'init',
    variables: { best: '未找到', bestCount: '∞' },
    title: '初始化 best 与副本',
    titleEn: 'Initialize best and its copy',
    narration: 'bestCount 初始不可达，bestPath 尚未保存；它们只在真正找到解时才更新。',
    narrationEn: 'bestCount starts unreachable and bestPath is not saved yet; both change only when a real solution is found.',
    frame: scene()
  });

  explore(amount, 'main');

  push({
    operation: 'return',
    anchor: 'return',
    variables: { best: best ?? '未找到', returned: best ?? -1, explored },
    title: best === null ? '返回 -1：没有组合可行' : `返回 ${best}`,
    titleEn: best === null ? 'Return -1: no combination works' : `Return ${best}`,
    narration:
      best === null
        ? `全部 ${explored} 条完整路径都已枚举，没有任何路径恰好凑出 ${amount}，返回 -1。`
        : `全部 ${explored} 条完整路径都已枚举，最少 ${best} 枚被保存为副本，函数返回 ${best}。`,
    narrationEn:
      best === null
        ? `All ${explored} completed paths were enumerated and none makes ${amount}, so return -1.`
        : `All ${explored} completed paths were enumerated; the fewest, ${best}, was saved as a copy and is returned.`,
    frame: scene(
      {
        best:
          best === null
            ? { value: '-1', detail: `没有组合能凑出 ${amount}`, status: 'error' }
            : { value: String(best), detail: `最少 ${best} 枚，副本 [${bestCopy.map((item) => item.coin).join(', ')}]`, status: 'done' }
      }
    )
  });

  validateSteps('brute', steps);
  return steps;
}
