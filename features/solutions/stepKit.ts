import type { AlgorithmStep, CanvasFrame, LocalizedText, StepOperation } from '../../types';

const DWELL: Record<StepOperation, number> = {
  init: 2200,
  read: 1800,
  compare: 1800,
  calculate: 2600,
  update: 2200,
  swap: 2200,
  move: 1400,
  insert: 1400,
  remove: 1400,
  visit: 1600,
  match: 1800,
  push: 1600,
  pop: 1600,
  enqueue: 1600,
  dequeue: 1600,
  recurse: 1800,
  return: 2600,
  skip: 1600,
  done: 2600
};

export type StepSpec = {
  operation: StepOperation;
  anchor: string;
  variables: Record<string, unknown>;
  title: string;
  titleEn: string;
  narration: string;
  narrationEn: string;
  frame: CanvasFrame;
  dwellMs?: number;
};

function fail(message: string): never {
  throw new Error(`[steps] ${message}`);
}

function textOf(value: LocalizedText | undefined): string {
  return typeof value === 'string' ? value : value?.['zh-CN'] ?? '';
}

/**
 * 校验生成器产物。校验失败直接抛出，避免无效快照进入播放器：
 * 同一帧内节点 ID 唯一、箭头端点真实、标签目标存在、焦点数量不超限、双语完整。
 */
export function validateSteps(solutionId: string, steps: AlgorithmStep[]): void {
  if (steps.length === 0) fail(`${solutionId} 没有任何步骤`);
  steps.forEach((step, index) => {
    if (step.id !== index) fail(`${solutionId} 步骤 id 必须按顺序生成`);
    if (!step.title.trim() || !(step.titleEn ?? '').trim()) fail(`步骤 ${index} 缺少标题`);
    if (!step.narration?.trim() || !step.narrationEn?.trim()) fail(`步骤 ${index} 缺少双语解说`);
    if ((step.titleEn ?? '').match(/[一-鿿]/) || (step.narrationEn ?? '').match(/[一-鿿]/)) {
      fail(`步骤 ${index} 的英文文案含中文`);
    }
    if (!step.binding.anchorIds.length) fail(`步骤 ${index} 没有代码锚点`);
    const frame = step.frame;
    if (!frame.notes.length || !frame.notesEn?.length) fail(`步骤 ${index} 缺少双语说明`);
    const ids = frame.nodes.map((node) => node.id);
    if (new Set(ids).size !== ids.length) fail(`步骤 ${index} 存在重复节点 ID`);
    const idSet = new Set(ids);
    for (const arrow of frame.arrows) {
      if (!arrow.id.trim()) fail(`步骤 ${index} 箭头缺少 ID`);
      if (!textOf(arrow.text).trim()) fail(`步骤 ${index} 箭头缺少可见说明`);
      if (arrow.from.x === arrow.to.x && arrow.from.y === arrow.to.y) fail(`步骤 ${index} 箭头长度为零`);
    }
    const containerIds = new Set((frame.containers ?? []).map((container) => container.id));
    for (const label of frame.labels) {
      if (!idSet.has(label.targetId) && !containerIds.has(label.targetId)) {
        fail(`步骤 ${index} 标签 ${label.id} 指向不存在的 ${label.targetId}`);
      }
      if (!textOf(label.text).trim()) fail(`步骤 ${index} 标签 ${label.id} 没有文字`);
    }
    for (const container of frame.containers ?? []) {
      for (const item of container.items) {
        if (!idSet.has(item)) fail(`步骤 ${index} 容器 ${container.id} 引用了不存在的节点 ${item}`);
      }
    }
    for (const edge of frame.edges) {
      if (!idSet.has(edge.from) || !idSet.has(edge.to)) fail(`步骤 ${index} 边端点不存在`);
    }
    const current = frame.nodes.filter((node) => node.status === 'current').length;
    const comparing = frame.nodes.filter((node) => node.status === 'compare').length;
    if (current > 1) fail(`步骤 ${index} 出现 ${current} 个 current，必须只保留一个焦点`);
    if (comparing > 2) fail(`步骤 ${index} 出现 ${comparing} 个 compare`);
  });
}

/** 纯快照生成器：不读取 UI 状态，相同输入得到相同步骤序列。 */
export function appendStep(steps: AlgorithmStep[], spec: StepSpec): AlgorithmStep {
  const step: AlgorithmStep = {
    id: steps.length,
    operation: spec.operation,
    dwellMs: spec.dwellMs ?? DWELL[spec.operation],
    title: spec.title,
    titleEn: spec.titleEn,
    description: spec.narration,
    descriptionEn: spec.narrationEn,
    narration: spec.narration,
    narrationEn: spec.narrationEn,
    binding: { anchorIds: [spec.anchor], variables: { ...spec.variables } },
    frame: spec.frame
  };
  steps.push(step);
  return step;
}

/** 统一帧骨架：调用方只填本帧的节点与解释元素。 */
export function frame(
  nodes: CanvasFrame['nodes'],
  notes: LocalizedText[],
  notesEn: string[],
  extra: Partial<CanvasFrame> = {}
): CanvasFrame {
  return {
    layoutBounds: { x: 0, y: 0, width: 1100, height: 700 },
    nodes,
    edges: [],
    arrows: [],
    labels: [],
    containers: [],
    notes,
    notesEn,
    ...extra
  };
}
