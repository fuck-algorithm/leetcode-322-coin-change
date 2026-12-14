import type {
  CanvasArrow,
  CanvasContainer,
  CanvasFrame,
  CanvasLabel,
  CanvasNode,
  LocalizedText,
  NodeStatus
} from '../../types';
import { createQueue } from '../animation/structures';
import { fixedNode, buildArrow, cellLabel, bilingual, displayValue } from './frameKit';
import { createLayout, tableCaption, WORLD } from './layout322';
import type { CoinInput } from './input';

export type CardValue = {
  slot: 'i' | 'coin' | 'old' | 'candidate' | 'remaining';
  label: LocalizedText;
  value: string;
  detail?: LocalizedText;
  status?: NodeStatus;
};

export interface DpViewState {
  dp: readonly number[];
  choice: readonly number[];
  focus: number | null;
  dependency: number | null;
  written: number | null;
  done: readonly number[];
  activeCoin: number | null;
  acceptedCoins: readonly number[];
  rejectedCoins: readonly number[];
  cards?: readonly CardValue[];
  answer?: { value: string; detail: LocalizedText; status: NodeStatus } | null;
  combo?: readonly { id: string; coin: number; status?: NodeStatus }[];
  comboFocus?: string | null;
  extraNodes?: readonly CanvasNode[];
  extraLabels?: readonly CanvasLabel[];
  extraArrows?: readonly CanvasArrow[];
  extraContainers?: readonly CanvasContainer[];
}

const NOTES_DP = {
  notes: [
    bilingual('面额排在 dp 表上方；表的一格代表一个金额。', 'Coins sit above the table; each cell is one amount.'),
    bilingual('候选值先出现，写回后目标格才变成新值。', 'The candidate appears first; only a commit changes the target cell.')
  ],
  notesEn: [
    'Coins sit above the table; each cell is one amount.',
    'The candidate appears first; only a commit changes the target cell.'
  ]
};

function nodeStatus(state: DpViewState, amount: number): NodeStatus {
  if (state.focus === amount) return 'current';
  if (state.written === amount) return 'done';
  if (state.dependency === amount) return 'visited';
  if (state.focus !== null && amount < state.focus) return 'visited';
  return 'idle';
}

/**
 * 322 通用帧投影：一排面额、一行 dp 表、一排取值卡片、一个已选组合队列。
 * 坐标按输入规模自适应铺满画布；各解法只追加自己的附加节点。
 */
export function dpFrame(input: CoinInput, state: DpViewState): CanvasFrame {
  const layout = createLayout(input);

  const coins: CanvasNode[] = input.coins.map((coin, index) =>
    fixedNode(`coin-${index}`, String(coin), layout.coinX(index), WORLD.coinY, {
      badge: `coins[${index}]`,
      sublabel: bilingual('可用面额', 'coin value'),
      radius: layout.coinRadius,
      status:
        state.activeCoin === index
          ? 'compare'
          : state.acceptedCoins.includes(index)
            ? 'done'
            : state.rejectedCoins.includes(index)
              ? 'visited'
              : 'idle'
    })
  );

  const cells: CanvasNode[] = state.dp.map((value, amount) => {
    const choice = state.choice[amount];
    return fixedNode(`dp-${amount}`, displayValue(value), layout.cellX(amount), WORLD.tableY, {
      badge: `dp[${amount}]`,
      sublabel:
        value === Infinity
          ? bilingual('不可达', 'unreachable')
          : choice >= 0
            ? bilingual(`用面额 ${choice}`, `uses ${choice}`)
            : bilingual(`凑 ${amount}`, `sum ${amount}`),
      radius: layout.cellRadius,
      status: nodeStatus(state, amount)
    });
  });

  const cards: CanvasNode[] = (state.cards ?? []).map((card) =>
    fixedNode(`card-${card.slot}`, card.value, layout.cardX(card.slot), WORLD.cardY, {
      badge: typeof card.label === 'string' ? card.label : card.label['zh-CN'],
      sublabel: card.detail,
      radius: layout.cellRadius,
      status: card.status ?? 'idle',
      width: layout.cardWidth,
      height: layout.cardHeight,
      kind: 'value-slot'
    })
  );

  const combo = state.combo ?? [];
  const queue = createQueue({
    id: 'combo',
    x: WORLD.queueX,
    y: WORLD.queueY,
    items: combo.map((item) => ({
      id: item.id,
      label: String(item.coin),
      status: item.id === state.comboFocus ? ('compare' as const) : ('done' as const),
      sublabel: bilingual('已选', 'selected')
    })),
    capacity: Math.max(1, Math.min(input.amount, 8)),
    title: bilingual('已选硬币组合', 'Selected coins'),
    emptyText: bilingual('尚未选出硬币', 'No coin yet')
  });

  const result = state.answer
    ? fixedNode('result', state.answer.value, WORLD.resultX, WORLD.resultY, {
        badge: 'return',
        sublabel: state.answer.detail,
        radius: 32,
        status: state.answer.status
      })
    : null;

  const nodes = [
    ...coins,
    ...cells,
    ...cards,
    ...queue.nodes,
    ...(result ? [result] : []),
    ...(state.extraNodes ?? [])
  ];

  const labels: CanvasLabel[] = [
    tableCaption(
      bilingual('dp[i]：凑成金额 i 的最少硬币数', 'dp[i]: fewest coins for amount i'),
      bilingual('∞ 表示暂不可达，不是一枚很大的硬币', '∞ means unreachable for now, not a huge coin count')
    ),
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
    containers: [...queue.containers, ...(state.extraContainers ?? [])],
    notes: NOTES_DP.notes,
    notesEn: NOTES_DP.notesEn
  };
}

/** 读取依赖：dp[i-coin] → dp[i]，只读，目标仍为旧值。 */
export function dependencyArrow(nodes: CanvasNode[], amount: number, dep: number, coin: number) {
  return buildArrow(nodes, {
    id: `read-${dep}-${amount}`,
    fromId: `dp-${dep}`,
    toId: `dp-${amount}`,
    text: bilingual(`读取 dp[${dep}]，再加 1 枚 ${coin}`, `read dp[${dep}], then add one ${coin}`),
    kind: 'flow',
    curve: 30,
    labelPosition: 0.5,
    labelOffset: { x: 0, y: -16 }
  });
}

/** 取值卡片 → 目标格的写回箭头；只在 update 帧出现。 */
export function commitArrow(nodes: CanvasNode[], slot: CardValue['slot'], amount: number) {
  return buildArrow(nodes, {
    id: `commit-${slot}-${amount}`,
    fromId: `card-${slot}`,
    toId: `dp-${amount}`,
    text: bilingual(`写回 dp[${amount}]`, `write dp[${amount}]`),
    kind: 'transfer',
    curve: -36,
    labelPosition: 0.55,
    labelOffset: { x: 0, y: 14 }
  });
}
