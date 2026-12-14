import { describe, expect, it } from 'vitest';
import { buildMemoSteps } from '../../../../features/solutions/steps/memoSteps';
import { referenceOptimalCoins } from '../../../../features/solutions/input';

const run = { coins: [1, 2], amount: 4 };

describe('memoized search trace', () => {
  it('matches the reference result and uses real call frames', () => {
    const steps = buildMemoSteps(run);
    expect(steps.at(-1)!.binding.variables.returned).toBe(referenceOptimalCoins(run));
    const recurse = steps.filter((step) => step.operation === 'recurse');
    expect(recurse.length).toBeGreaterThan(1);
    const callIds = recurse.map((step) => step.binding.variables.call);
    expect(new Set(callIds).size).toBe(callIds.length);
  });

  it('distinguishes a memo hit from a fresh recursion', () => {
    const steps = buildMemoSteps(run);
    const hits = steps.filter((step) => step.binding.anchorIds.includes('memo_hit'));
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) {
      expect(stepNarration(hit)).toContain('memo[');
      expect(hit.frame.nodes.find((node) => String(node.id).startsWith('memo-'))).toBeTruthy();
    }
  });

  it('separates unreachable -1 from uncomputed cells', () => {
    const steps = buildMemoSteps({ coins: [2], amount: 3 });
    const cells = steps.at(-1)!.frame.nodes.filter((node) => String(node.id).startsWith('memo-'));
    expect(cells.some((node) => node.label === '-1')).toBe(true);
    expect(cells.some((node) => node.label === '—')).toBe(true);
  });

  it('returns -1 without a candidate comparison when a child is unreachable', () => {
    const steps = buildMemoSteps({ coins: [2], amount: 3 });
    const compares = steps.filter((step) => step.operation === 'compare' && String(step.binding.variables.sub) === '-1');
    expect(compares.length).toBeGreaterThan(0);
    for (const step of compares) expect(step.binding.variables.candidate).toContain('-1');
  });
});

function stepNarration(step: { narration?: string }): string {
  return step.narration ?? '';
}
