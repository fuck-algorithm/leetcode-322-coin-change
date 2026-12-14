import * as d3 from 'd3';
import { expect, it } from 'vitest';
import type { CanvasFrame } from '../../../../types';
import { renderFrame } from '../../../../features/animation/render/renderFrame';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
function snapshot(x: number): CanvasFrame {
  return { nodes: [{ id: 'a', label: '1', x, y: 250 }, { id: 'b', label: '2', x: x + 120, y: 250 }],
    edges: [{ id: 'e', from: 'a', to: 'b', label: 'next' }],
    arrows: [{ id: 'flow', from: { x, y: 200 }, to: { x: x + 120, y: 200 }, text: '读取 1' }],
    labels: [{ id: 'l', targetId: 'a', text: '当前', position: 'top' }],
    containers: [{ id: 'q', kind: 'queue', x, y: 450, width: 200, height: 100, capacity: 2, items: [] }], notes: [] };
}
it('all layers keep the latest static target after switching mode during transitions', async () => {
  document.body.innerHTML = '<svg><g class="root"><g class="layer-containers"/><g class="layer-edges"/><g class="layer-arrows"/><g class="layer-nodes"/><g class="layer-labels"/></g></svg>';
  const layer = d3.select<SVGGElement, unknown>('g.root');
  renderFrame(layer, snapshot(100), 1, true);
  renderFrame(layer, snapshot(300), 1, false);
  await wait(40);
  renderFrame(layer, snapshot(700), 1, true);
  const expected = layer.node()!.outerHTML;
  await wait(500);
  expect(layer.node()!.outerHTML).toBe(expected);
  expect(layer.select('[data-node-id="a"]').attr('transform')).toBe('translate(700,250)');
  renderFrame(layer, { nodes: [], edges: [], arrows: [], labels: [], notes: [] }, 1, false);
  await wait(40);
  renderFrame(layer, snapshot(900), 1, true);
  await wait(500);
  expect(layer.selectAll('.canvas-node').size()).toBe(2);
  expect(layer.selectAll('.canvas-edge').size()).toBe(1);
  expect(layer.selectAll('.canvas-arrow').size()).toBe(1);
  expect(layer.selectAll('.canvas-label').size()).toBe(1);
  expect(layer.selectAll('.canvas-container').size()).toBe(1);
});
