import * as d3 from 'd3';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CanvasFrame } from '../../../../types';
import { renderFrame } from '../../../../features/animation/render/renderFrame';

function setup() {
  document.body.innerHTML = `
    <svg>
      <g class="root">
        <g class="layer-containers"></g>
        <g class="layer-edges"></g>
        <g class="layer-arrows"></g>
        <g class="layer-nodes"></g>
        <g class="layer-labels"></g>
      </g>
    </svg>
  `;
  return d3.select<SVGGElement, unknown>('g.root');
}

function containerFrame(overrides: Partial<CanvasFrame> = {}): CanvasFrame {
  return {
    nodes: [],
    edges: [],
    arrows: [],
    labels: [],
    notes: [],
    containers: [
      {
        id: 'stack', kind: 'stack', x: 40, y: 40, width: 116, height: 176,
        capacity: 4, items: [], title: { 'zh-CN': '单调栈', en: 'Monotonic stack' }
      },
      {
        id: 'queue', kind: 'queue', x: 200, y: 40, width: 272, height: 92,
        capacity: 4, items: [], title: { 'zh-CN': '队列', en: 'Queue' }
      }
    ],
    ...overrides
  };
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('container locale', () => {
  it('English locale renders English pointer labels and container titles', () => {
    const layer = setup();
    renderFrame(layer, containerFrame({
      containers: [
        {
          id: 'stack', kind: 'stack', x: 40, y: 40, width: 116, height: 176,
          capacity: 4, items: ['s0'], title: { 'zh-CN': '单调栈', en: 'Monotonic stack' }
        }
      ]
    }), 1, true, 'en');

    const container = layer.select('g.canvas-container');
    expect(container.select('text.container-title').text()).toBe('Monotonic stack');
    expect(container.selectAll('text.container-pointer-label').nodes().map((element) => element.textContent))
      .toEqual(['Top', 'Bottom']);
    expect(container.select('text.container-empty').text()).toBe('');
    expect(container.text()).not.toMatch(/栈|队/);
  });

  it('English locale renders English empty-state text', () => {
    const layer = setup();
    renderFrame(layer, containerFrame({
      containers: [
        { id: 'stack', kind: 'stack', x: 40, y: 40, width: 116, height: 176, capacity: 4, items: [] },
        { id: 'queue', kind: 'queue', x: 200, y: 40, width: 272, height: 92, capacity: 4, items: [] }
      ]
    }), 1, true, 'en');

    const emptyLabels = layer
      .selectAll('text.container-empty').nodes().map((element) => element.textContent)
      .filter((text) => text !== '');
    expect(emptyLabels).toEqual(['Empty stack', 'Empty queue']);
  });

  it('English locale renders English queue pointers and empty state', () => {
    const layer = setup();
    renderFrame(layer, containerFrame({
      containers: [
        {
          id: 'queue', kind: 'queue', x: 200, y: 40, width: 272, height: 92,
          capacity: 4, items: ['q0', 'q1'], title: { 'zh-CN': '队列', en: 'Queue' }
        }
      ]
    }), 1, true, 'en');

    const container = layer.select('g.canvas-container');
    expect(container.select('text.container-title').text()).toBe('Queue');
    expect(container.selectAll('text.container-pointer-label').nodes().map((element) => element.textContent))
      .toEqual(['Head', 'Tail']);
  });

  it('Chinese locale keeps Chinese pointer labels and container titles', () => {
    const layer = setup();
    renderFrame(layer, containerFrame({
      containers: [
        {
          id: 'stack', kind: 'stack', x: 40, y: 40, width: 116, height: 176,
          capacity: 4, items: ['s0'], title: { 'zh-CN': '单调栈', en: 'Monotonic stack' }
        }
      ]
    }), 1, true, 'zh-CN');

    const container = layer.select('g.canvas-container');
    expect(container.select('text.container-title').text()).toBe('单调栈');
    expect(container.selectAll('text.container-pointer-label').nodes().map((element) => element.textContent))
      .toEqual(['栈顶', '栈底']);
    expect(container.select('text.container-empty').text()).toBe('');
  });

  it('container without a title falls back to the localized default name', () => {
    const layer = setup();
    renderFrame(layer, containerFrame({
      containers: [
        { id: 'stack', kind: 'stack', x: 40, y: 40, width: 116, height: 176, capacity: 4, items: [] }
      ]
    }), 1, true, 'en');

    expect(layer.select('text.container-title').text()).toBe('Stack');
  });
});
