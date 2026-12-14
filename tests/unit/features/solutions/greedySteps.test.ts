import { describe, expect, it } from 'vitest';
import { buildGreedySteps } from '../../../../features/solutions/steps/greedySteps';
import { referenceGreedyCoins } from '../../../../features/solutions/input';

describe('greedy trace', () => {
  it('matches an independent greedy reference', () => {
    const steps = buildGreedySteps({ coins: [1, 3, 4], amount: 6 });
    expect(steps.at(-1)!.binding.variables.returned).toBe(referenceGreedyCoins({ coins: [1, 3, 4], amount: 6 }));
  });

  it('counts after deducting and never merges the two updates', () => {
    const steps = buildGreedySteps({ coins: [1, 5], amount: 6 });
    const takes = steps.filter((step) => step.binding.anchorIds.includes('take'));
    const counts = steps.filter((step) => step.binding.anchorIds.includes('count'));
    expect(takes.length).toBe(counts.length);
    expect(takes.length).toBeGreaterThan(0);
    for (const take of takes) {
      const index = steps.indexOf(take);
      expect(steps[index + 1].binding.anchorIds).toContain('count');
      expect(Number(steps[index + 1].binding.variables.used)).toBe(Number(take.binding.variables.used));
    }
  });

  it('shows the true greedy failure instead of a faked optimum', () => {
    const steps = buildGreedySteps({ coins: [1, 3, 4], amount: 6 });
    expect(steps.at(-1)!.binding.variables.returned).toBe(3);
    expect(steps.at(-1)!.narration).toContain('不证明');
    const gaps = buildGreedySteps({ coins: [3, 4], amount: 6 });
    expect(gaps.at(-1)!.binding.variables.returned).toBe(-1);
    expect(gaps.at(-1)!.narration).toContain('-1');
  });

  it('keeps remaining consistent with the picked coins', () => {
    const input = { coins: [1, 2, 5], amount: 11 };
    const steps = buildGreedySteps(input);
    for (const step of steps) {
      if (step.binding.variables.remaining === undefined) continue;
      const picked = Number(step.binding.variables.used ?? 0);
      const sum = step.frame.nodes
        .filter((node) => String(node.id).startsWith('pick-'))
        .reduce((total, node) => total + Number(node.label), 0);
      expect(sum + Number(step.binding.variables.remaining)).toBe(input.amount);
      expect(picked).toBeLessThanOrEqual(input.amount);
    }
  });
});
