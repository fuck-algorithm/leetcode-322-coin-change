import type { CanvasLabel, LocalizedText } from '../../types';
import type { CoinInput } from './input';

/**
 * 322 的世界坐标。dp 表横向铺满 [TABLE_LEFT, TABLE_RIGHT]，
 * 面额行与取值卡片同样横扫整幅画布，使任意一帧的实际绘图区都不挤在左侧。
 */
export const WORLD = {
  width: 1100,
  height: 700,
  tableLeft: 130,
  tableRight: 990,
  coinY: 62,
  tableY: 196,
  cardY: 330,
  cardWidth: 104,
  cardHeight: 44,
  coinRadius: 22,
  cellRadius: 26,
  queueX: 84,
  queueY: 424,
  resultX: 960,
  resultY: 196,
  stackX: 796,
  stackY: 40,
  stackWidth: 176
} as const;

export const CARD_SLOTS = ['i', 'coin', 'old', 'candidate', 'remaining'] as const;
export type CardSlot = (typeof CARD_SLOTS)[number];

export interface Layout322 {
  /** dp 表一格的横坐标；单元格身份是金额，位置只取决于输入规模。 */
  cellX(amount: number): number;
  cellRadius: number;
  /** 面额第 index 枚的横坐标。 */
  coinX(index: number): number;
  coinRadius: number;
  cardX(slot: CardSlot): number;
  cardWidth: number;
  cardHeight: number;
}

export function createLayout(input: CoinInput): Layout322 {
  const amount = Math.max(1, input.amount);
  const cellPitch = (WORLD.tableRight - WORLD.tableLeft) / amount;
  const cellRadius = Math.min(WORLD.cellRadius, Math.max(14, cellPitch / 2 - 6));
  const coins = Math.max(1, input.coins.length);
  const coinPitch = coins > 1 ? (WORLD.tableRight - WORLD.tableLeft) / (coins - 1) : 0;
  const cardPitch = (WORLD.tableRight - WORLD.tableLeft) / (CARD_SLOTS.length - 1);
  return {
    cellX: (index: number) => WORLD.tableLeft + index * cellPitch,
    cellRadius,
    coinX: (index: number) => (coins > 1 ? WORLD.tableLeft + index * coinPitch : WORLD.tableLeft + 120),
    coinRadius: WORLD.coinRadius,
    cardX: (slot: CardSlot) => WORLD.tableLeft + CARD_SLOTS.indexOf(slot) * cardPitch,
    cardWidth: WORLD.cardWidth,
    cardHeight: WORLD.cardHeight
  };
}

/** 表标题锚在 dp[0]，读者先知道每个格子的状态含义。 */
export function tableCaption(text: LocalizedText, detail: LocalizedText): CanvasLabel {
  return {
    id: 'table-caption',
    targetId: 'dp-0',
    text,
    detail,
    position: 'top',
    variant: 'caption'
  };
}
