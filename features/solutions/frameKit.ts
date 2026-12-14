import type { CanvasArrow, CanvasLabel, CanvasNode, LocalizedText, NodeStatus } from '../../types';
import { circlePorts } from '../animation/coordinates';

export const bilingual = (zh: string, en: string): LocalizedText => ({ 'zh-CN': zh, en });

/** 模型的数值显示：不可达统一显示 ∞，不把哨兵写成普通枚数。 */
export function displayValue(value: number): string {
  return value === Infinity ? '∞' : String(value);
}

/** 从字符串取当前语言的显示文本；节点标签允许直接使用字符串。 */
export function text(value: string | LocalizedText | undefined): string {
  if (value === undefined) return '';
  return typeof value === 'string' ? value : value['zh-CN'];
}

export function cellLabel(spec: {
  id: string;
  targetId: string;
  text: LocalizedText;
  detail?: LocalizedText;
  position?: CanvasLabel['position'];
  variant?: CanvasLabel['variant'];
  tone?: CanvasLabel['tone'];
}): CanvasLabel {
  return {
    id: spec.id,
    targetId: spec.targetId,
    text: spec.text,
    detail: spec.detail,
    position: spec.position ?? 'bottom',
    variant: spec.variant ?? 'callout',
    tone: spec.tone ?? 'neutral'
  };
}

export type ArrowSpec = {
  id: string;
  fromId: string;
  toId: string;
  text: LocalizedText;
  kind: CanvasArrow['kind'];
  curve?: number;
  labelPosition?: number;
  labelOffset?: { x: number; y: number };
};

/**
 * 箭头走真实端口：从来源外沿到目标外沿，而不是圆心连线。
 * 端点缺失或两节点重合时返回 null，由生成器数据保证不会发生。
 */
export function buildArrow(nodes: CanvasNode[], spec: ArrowSpec): CanvasArrow | null {
  const from = nodes.find((node) => node.id === spec.fromId);
  const to = nodes.find((node) => node.id === spec.toId);
  if (!from || !to) return null;
  const ports = circlePorts(
    { x: from.x, y: from.y, radius: from.radius ?? 24 },
    { x: to.x, y: to.y, radius: to.radius ?? 24 }
  );
  if (!ports) return null;
  return {
    id: spec.id,
    from: ports.from,
    to: ports.to,
    text: spec.text,
    kind: spec.kind,
    curve: spec.curve ?? 0,
    labelPosition: spec.labelPosition ?? 0.5,
    labelOffset: spec.labelOffset ?? { x: 0, y: -14 }
  };
}

/**
 * 结构节点：身份与值分离，id 用稳定业务名（如 coin-0、dp-3）。
 */
export function fixedNode(
  id: string,
  label: string,
  x: number,
  y: number,
  options: {
    badge?: string;
    sublabel?: LocalizedText;
    status?: NodeStatus;
    radius?: number;
    kind?: CanvasNode['kind'];
    width?: number;
    height?: number;
  } = {}
): CanvasNode {
  return {
    id,
    label,
    x,
    y,
    radius: options.radius ?? 26,
    badge: options.badge,
    sublabel: options.sublabel,
    status: options.status ?? 'idle',
    kind: options.kind,
    width: options.width,
    height: options.height
  };
}
