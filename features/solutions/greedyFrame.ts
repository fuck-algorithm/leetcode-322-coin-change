import type { CanvasArrow, CanvasFrame, CanvasLabel, CanvasNode, NodeStatus } from '../../types';
import { fixedNode, cellLabel, bilingual } from './frameKit';
import { createQueue } from '../animation/structures';
import { createLayout, WORLD } from './layout322';
import type { Layout322 } from './layout322';
import type { CoinInput } from './input';

export interface GreedyState {
  sortedCoins: readonly number[];
  remaining: number;
  used: number;
  activeCoin: number | null;
  picked: readonly { id: string; coin: number }[];
  focusPick?: string | null;
  cards?: readonly { slot: 'i' | 'coin' | 'old' | 'candidate' | 'remaining'; label: string; value: string; detail?: string }[];
  answer?: { value: string; detail: string; status: NodeStatus } | null;
  warnings?: readonly string[];
}

const NOTES = {
  notes: [
    bilingual('硬币先降序排序；每次尽量多用当前最大面额。', 'Coins are sorted descending; each step uses as many of the largest coin as possible.'),
    bilingual('贪心不保证最优：它只按面额顺序前进，不回头检查剩余金额能否被准确凑出。', 'Greedy is not optimal: it only moves by coin order and never rechecks whether the remainder can be made exactly.')
  ],
  notesEn: [
    'Coins are sorted descending; each step uses as many of the largest coin as possible.',
    'Greedy is not optimal: it only moves by coin order and never rechecks whether the remainder can be made exactly.'
  ]
};

/**
 * 贪心画布：排序后的面额、剩余金额、已用硬币与一条“选择轨迹”。
 * 这不是 dp 表，不能被误读成算过最优值。
 */
export function greedyFrame(input: CoinInput, state: GreedyState): CanvasFrame {
  const layout = createLayout(input);
  const coins: CanvasNode[] = state.sortedCoins.map((coin, index) =>
    fixedNode(`sorted-${index}`, String(coin), layout.coinX(index), WORLD.coinY, {
      badge: `sorted[${index}]`,
      sublabel: bilingual('降序面额', 'sorted coin'),
      radius: layout.coinRadius,
      status: state.activeCoin === index ? 'compare' : index < (state.activeCoin ?? -1) ? 'visited' : 'idle'
    })
  );

  const cards = (state.cards ?? []).map((card) =>
    fixedNode(`card-${card.slot}`, card.value, layout.cardX(card.slot), WORLD.cardY, {
      badge: card.label,
      sublabel: card.detail,
      radius: layout.cellRadius,
      width: layout.cardWidth,
      height: layout.cardHeight,
      kind: 'value-slot',
      status: 'visited'
    })
  );

  const pickedQueue = createQueue({
    id: 'greedy-picked',
    x: WORLD.queueX,
    y: 430,
    items: state.picked.map((item, index) => ({
      id: item.id,
      label: String(item.coin),
      status: item.id === state.focusPick ? ('current' as const) : ('done' as const),
      badge: `#${index + 1}`
    })),
    capacity: Math.min(10, Math.max(4, input.amount)),
    width: 760,
    height: 96,
    title: bilingual('已选硬币', 'Coins used'),
    emptyText: bilingual('还没取用硬币', 'No coin used yet')
  });
  const picNodes = pickedQueue.nodes;

  const answer = state.answer
    ? fixedNode('result', state.answer.value, WORLD.resultX, WORLD.resultY, {
        badge: 'return',
        sublabel: state.answer.detail,
        radius: 32,
        status: state.answer.status
      })
    : null;

  const labels: CanvasLabel[] = [
    ...(picNodes.length > 0
      ? [
          cellLabel({
            id: 'picked-caption',
            targetId: picNodes[0].id,
            text: bilingual('贪心已选硬币', 'Coins chosen by greedy'),
            detail: bilingual('按面额顺序取用，数量优先于最优性', 'Taken in coin order; count comes before optimality'),
            position: 'bottom' as const,
            variant: 'caption' as const
          })
        ]
      : []),
    ...(state.warnings ?? []).map((warning, index) => ({
      id: `greedy-warning-${index}`,
      targetId: 'result',
      text: bilingual(warning, warning),
      detail: bilingual('这是算法的真实行为，不是演示出错', 'This is the real algorithm, not a broken demo'),
      position: 'bottom' as const,
      variant: 'callout' as const,
      tone: 'warning' as const
    })),
    ...(state.answer
      ? [
          cellLabel({
            id: 'result-caption',
            targetId: 'result',
            text: bilingual('返回结果', 'Returned value'),
            detail: state.answer.detail,
            position: 'bottom' as const,
            variant: 'caption' as const,
            tone: state.answer.status === 'error' ? ('warning' as const) : ('accent' as const)
          })
        ]
      : [])
  ];

  return {
    layoutBounds: { x: 0, y: 0, width: WORLD.width, height: WORLD.height },
    nodes: [
      ...coins,
      ...cards,
      ...picNodes,
      ...(answer ? [answer] : [])
    ],
    edges: [],
    arrows: state.focusPick && picNodes.length > 0
      ? [
          ...(buildPickArrow(picNodes, state.focusPick, state.activeCoin, layout)
            ? [buildPickArrow(picNodes, state.focusPick, state.activeCoin, layout)!]
            : [])
        ]
      : [],
    labels,
    containers: pickedQueue.containers,
    notes: NOTES.notes,
    notesEn: NOTES.notesEn
  };
}

function buildPickArrow(
  nodes: CanvasNode[],
  pickId: string,
  activeCoin: number | null,
  layout: Layout322
): CanvasArrow | null {
  const to = nodes.find((node) => node.id === pickId);
  if (!to || activeCoin === null) return null;
  const from = { x: layout.coinX(activeCoin), y: WORLD.coinY };
  const target = { x: to.x, y: to.y };
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const length = Math.hypot(dx, dy);
  const radiusFrom = layout.coinRadius + 2;
  const radiusTo = layout.cellRadius + 2;
  if (length <= radiusFrom + radiusTo) return null;
  const ux = dx / length;
  const uy = dy / length;
  return {
    id: `pick-${pickId}`,
    from: { x: from.x + ux * radiusFrom, y: from.y + uy * radiusFrom },
    to: { x: target.x - ux * radiusTo, y: target.y - uy * radiusTo },
    text: bilingual('选 1 枚', 'use one'),
    kind: 'transfer',
    curve: 24,
    labelPosition: 0.5,
    labelOffset: { x: 0, y: -12 }
  };
}
