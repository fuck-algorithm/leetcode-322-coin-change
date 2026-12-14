import * as d3 from 'd3';
import { afterEach, describe, expect, it } from 'vitest';
import type { CanvasArrow } from '../../../../types';
import { arrowPath, renderArrows } from '../../../../features/animation/render/arrows';

const timing = { enterMs: 220, updateMs: 360, exitMs: 180, arrowMs: 420, reduced: false };
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const arrow = (x: number): CanvasArrow => ({ id: 'flow', from: { x, y: 100 }, to: { x: x + 100, y: 100 },
  text: `读取 x=${x}`, kind: 'flow' });
function setup() {
  document.body.innerHTML = '<svg><g class="layer-arrows" /></svg>';
  return d3.select<SVGGElement, unknown>('g.layer-arrows');
}
afterEach(() => {
  const elements = d3.selectAll('*');
  for (const name of ['exit', 'fade', 'draw', 'line', 'label']) elements.interrupt(name);
  document.body.innerHTML = '';
});

describe('arrow interruption preserves the current explanation', () => {
  it('finishes draw immediately when reduced motion is enabled during entry', async () => {
    const layer = setup();
    renderArrows(layer, [arrow(100)], timing);
    await wait(40);
    renderArrows(layer, [arrow(300)], { ...timing, reduced: true });
    const path = layer.select('path');
    expect(path.attr('stroke-dashoffset')).toBe('0');
    expect(path.attr('d')).toBe(arrowPath(arrow(300)));
    await wait(450); // A canceled line/draw transition must never overwrite the static target.
    expect(path.attr('d')).toBe(arrowPath(arrow(300)));
    expect(path.attr('stroke-dashoffset')).toBe('0');
  });

  it('does not let an old geometry transition overwrite the reduced-motion frame', async () => {
    const layer = setup();
    renderArrows(layer, [arrow(100)], { ...timing, reduced: true });
    renderArrows(layer, [arrow(300)], timing);
    await wait(40);
    renderArrows(layer, [arrow(700)], { ...timing, reduced: true });
    await wait(450);
    expect(layer.select('path').attr('d')).toBe(arrowPath(arrow(700)));
    expect(layer.select('text').text()).toBe('读取 x=700');
    expect(layer.select('text').attr('x')).toBe('750');
  });

  it('cancels an old exit when the same logical arrow reappears in reduced motion', async () => {
    const layer = setup();
    renderArrows(layer, [arrow(100)], { ...timing, reduced: true });
    const original = layer.select('g.canvas-arrow').node();
    renderArrows(layer, [], timing);
    await wait(40);
    renderArrows(layer, [arrow(500)], { ...timing, reduced: true });
    await wait(250);
    expect(layer.selectAll('g.canvas-arrow').size()).toBe(1);
    expect(layer.select('g.canvas-arrow').node()).toBe(original);
    expect(layer.select('path').attr('d')).toBe(arrowPath(arrow(500)));
  });
});
