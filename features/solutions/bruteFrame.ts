import type { CanvasFrame, CanvasLabel, CanvasNode, NodeStatus } from '../../types';
import { createStack } from '../animation/structures';
import { fixedNode, cellLabel, bilingual } from './frameKit';
import { createLayout, WORLD } from './layout322';
import type { CoinInput } from './input';

export interface BruteCall {
  callId: string;
  remaining: number;
  status: 'running' | 'waiting' | 'returned';
}

export interface BruteState {
  calls: readonly BruteCall[];
  activeCoin: number | null;
  path: readonly { id: string; coin: number; status?: NodeStatus }[];
  pathFocus?: string | null;
  best?: { value: string; detail: string; status: NodeStatus } | null;
  explored: number;
  extraLabels?: readonly CanvasLabel[];
}

const NOTES = {
  notes: [
    bilingual('搜索会枚举所有组合；同一条路径上的硬币按加入顺序显示。', 'The search enumerates every combination; a path shows coins in the order they were added.'),
    bilingual('撤销选择是独立一步：path 回到选择前，best 的已保存副本不被撤销。', 'Undoing a choice is its own step: path returns to before the choice while the saved best copy is untouched.')
  ],
  notesEn: [
    'The search enumerates every combination; a path shows coins in the order they were added.',
    'Undoing a choice is its own step: path returns to before the choice while the saved best copy is untouched.'
  ]
};

/**
 * 暴力搜索画布：调用栈 + 当前路径（队列容器）+ 已知最优值。
 * path 是共享的可变状态；best 是保存的副本，两者分开绘制。
 */
export function bruteFrame(input: CoinInput, state: BruteState): CanvasFrame {
  const layout = createLayout(input);
  const coins: CanvasNode[] = input.coins.map((coin, index) =>
    fixedNode(`coin-${index}`, String(coin), layout.coinX(index), WORLD.coinY, {
      badge: `coins[${index}]`,
      sublabel: bilingual('尝试顺序', 'try order'),
      radius: layout.coinRadius,
      status: state.activeCoin === index ? 'compare' : 'idle'
    })
  );

  const stack = createStack({
    id: 'explore-stack',
    x: 60,
    y: 316,
    items: state.calls.map((call) => ({
      id: call.callId,
      label: String(call.remaining),
      status:
        call.status === 'running'
          ? state.activeCoin === null
            ? ('current' as const)
            : ('visited' as const)
          : call.status === 'waiting'
            ? ('visited' as const)
            : ('done' as const),
      sublabel: undefined,
      badge: call.status === 'waiting' ? '等待' : undefined
    })),
    capacity: Math.min(6, Math.max(2, state.calls.length)),
    width: WORLD.stackWidth,
    slotHeight: 40,
    itemRadius: 18,
    title: bilingual('递归调用栈', 'Recursion stack'),
    emptyText: bilingual('搜索已结束', 'Search finished')
  });

  const path = createStack({
    id: 'current-path',
    x: 420,
    y: 316,
    items: state.path.map((item) => ({
      id: item.id,
      label: String(item.coin),
      status: item.id === state.pathFocus ? ('path' as const) : (item.status ?? ('visited' as const))
    })),
    capacity: Math.min(8, Math.max(2, input.amount)),
    width: 148,
    slotHeight: 40,
    itemRadius: 15,
    title: bilingual('当前路径', 'Current path'),
    emptyText: bilingual('路径为空', 'Empty path')
  });

  const best = state.best
    ? fixedNode('best', state.best.value, WORLD.resultX, WORLD.resultY, {
        badge: 'best',
        sublabel: state.best.detail,
        radius: 32,
        status: state.best.status
      })
    : null;

  const labels: CanvasLabel[] = [
    cellLabel({
      id: 'path-caption',
      targetId: 'current-path',
      text: bilingual('当前路径（共享可变状态）', 'Current path (shared mutable state)'),
      detail: bilingual('选择时加入，撤销时移除', 'Added on choice, removed on undo'),
      position: 'left',
      variant: 'caption'
    }),
    ...(state.extraLabels ?? [])
  ];
  if (best) {
    labels.push(
      cellLabel({
        id: 'best-caption',
        targetId: 'best',
        text: bilingual('已知最优（保存的是副本）', 'Best so far (a saved copy)'),
        detail: state.best?.detail,
        position: 'top',
        variant: 'caption',
        tone: 'accent'
      })
    );
  }

  return {
    layoutBounds: { x: 0, y: 0, width: WORLD.width, height: WORLD.height },
    nodes: [...coins, ...stack.nodes, ...path.nodes, ...(best ? [best] : [])],
    edges: [],
    arrows: [],
    labels,
    containers: [...stack.containers, ...path.containers],
    notes: NOTES.notes,
    notesEn: NOTES.notesEn
  };
}
