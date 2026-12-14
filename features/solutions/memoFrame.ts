import type {
  CanvasArrow,
  CanvasFrame,
  CanvasLabel,
  CanvasNode,
  NodeStatus
} from '../../types';
import { createStack } from '../animation/structures';
import { fixedNode, buildArrow, cellLabel, bilingual } from './frameKit';
import { createLayout, WORLD } from './layout322';
import type { CoinInput } from './input';

export type MemoCall = {
  /** 调用实例身份：由调用路径生成，同一参数重复调用也不合并 */
  callId: string;
  remaining: number;
  best: number | '∞';
  status: 'running' | 'waiting' | 'returned';
  sub?: number | '未返回' | '不可达';
};

export interface MemoViewState {
  memo: readonly (number | 'uncomputed')[];
  calls: readonly MemoCall[];
  activeCoin: number | null;
  cards?: readonly { slot: 'i' | 'coin' | 'old' | 'candidate' | 'remaining'; label: string; value: string; detail?: string }[];
  answer?: { value: string; detail: string; status: NodeStatus } | null;
  returning?: { value: string; detail: string } | null;
  extraLabels?: readonly CanvasLabel[];
  extraArrows?: readonly CanvasArrow[];
}

const NOTES = {
  notes: [
    bilingual('栈从栈底到栈顶显示尚未返回的调用；每帧有自己的 remaining 与 best。', 'The stack lists calls that have not returned; each frame owns its own remaining and best.'),
    bilingual('memo 里 -1 表示“算过且不可达”，空白格是“还没计算”，两者不同。', 'A memo value of -1 means computed and unreachable; a blank cell means not computed yet. They differ.')
  ],
  notesEn: [
    'The stack lists calls that have not returned; each frame owns its own remaining and best.',
    'A memo value of -1 means computed and unreachable; a blank cell means not computed yet. They differ.'
  ]
};

function memoLabel(value: number | 'uncomputed'): string {
  return value === 'uncomputed' ? '—' : String(value);
}

/**
 * 记忆化搜索的画布：memo 表与真实调用栈是两个结构。
 * 栈帧身份来自调用路径，不用参数值合并；memo 的 -1 与未计算严格区分。
 */
export function memoFrame(input: CoinInput, state: MemoViewState): CanvasFrame {
  const layout = createLayout(input);
  const coins: CanvasNode[] = input.coins.map((coin, index) =>
    fixedNode(`coin-${index}`, String(coin), layout.coinX(index), WORLD.coinY, {
      badge: `coins[${index}]`,
      sublabel: bilingual('可用面额', 'coin value'),
      radius: layout.coinRadius,
      status: state.activeCoin === index ? 'compare' : 'idle'
    })
  );

  const memoCells: CanvasNode[] = state.memo.map((value, amount) =>
    fixedNode(`memo-${amount}`, memoLabel(value), layout.cellX(amount), WORLD.tableY, {
      badge: `memo[${amount}]`,
      sublabel:
        value === 'uncomputed'
          ? bilingual('未计算', 'not computed')
          : value === -1
            ? bilingual('算过：不可达', 'computed: unreachable')
            : bilingual('算过', 'computed'),
      radius: layout.cellRadius,
      status: value === 'uncomputed' ? 'idle' : value === -1 ? 'error' : 'done'
    })
  );

  // 栈帧只放短身份（金额），完整的 dfs(remaining)/best 放进 badge，避免圆内文字被截断。
  const stackItems = state.calls.map((call) => ({
    id: call.callId,
    label: String(call.remaining),
    status:
      call.status === 'running' ? ('current' as const) : call.status === 'waiting' ? ('visited' as const) : ('done' as const),
    badge: call.status === 'waiting' ? '等待' : undefined
  }));

  const stack = createStack({
    id: 'call-stack',
    x: 830,
    y: 296,
    items: stackItems,
    capacity: Math.min(6, Math.max(2, state.calls.length)),
    width: WORLD.stackWidth,
    slotHeight: 40,
    itemRadius: 15,
    title: bilingual('调用栈', 'Call stack'),
    emptyText: bilingual('没有活跃调用', 'No active call')
  });

  const cards: CanvasNode[] = (state.cards ?? []).map((card) =>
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

  const answer = state.answer
    ? fixedNode('result', state.answer.value, WORLD.resultX, WORLD.resultY, {
        badge: 'return',
        sublabel: state.answer.detail,
        radius: 32,
        status: state.answer.status
      })
    : null;

  const returning = state.returning
    ? fixedNode('returning', state.returning.value, 170, 430, {
        badge: 'return',
        sublabel: state.returning.detail,
        radius: 28,
        status: 'done'
      })
    : null;

  const nodes = [
    ...coins,
    ...memoCells,
    ...cards,
    ...stack.nodes,
    ...(answer ? [answer] : []),
    ...(returning ? [returning] : [])
  ];

  const labels: CanvasLabel[] = [
    cellLabel({
      id: 'memo-caption',
      targetId: 'memo-0',
      text: bilingual('memo[i]：凑出金额 i 的最少硬币数', 'memo[i]: fewest coins for amount i'),
      detail: bilingual('— 未计算；-1 算过且不可达', '— not computed; -1 computed and unreachable'),
      position: 'top',
      variant: 'caption'
    }),
    ...(state.extraLabels ?? [])
  ];
  if (state.answer) {
    labels.push(
      cellLabel({
        id: 'result-caption',
        targetId: 'result',
        text: bilingual('返回结果', 'Returned value'),
        detail: state.answer.detail,
        position: 'top',
        variant: 'caption',
        tone: 'accent'
      })
    );
  }

  return {
    layoutBounds: { x: 0, y: 0, width: WORLD.width, height: WORLD.height },
    nodes,
    edges: [],
    arrows: [...(state.extraArrows ?? [])],
    labels,
    containers: stack.containers,
    notes: NOTES.notes,
    notesEn: NOTES.notesEn
  };
}

export function callArrow(nodes: CanvasNode[], callId: string, text: string): CanvasArrow | null {
  return buildArrow(nodes, {
    id: `focus-${callId}`,
    fromId: `coin-0`,
    toId: callId,
    text: bilingual(text, text),
    kind: 'pointer',
    curve: -20,
    labelPosition: 0.5,
    labelOffset: { x: 0, y: -12 }
  });
}
