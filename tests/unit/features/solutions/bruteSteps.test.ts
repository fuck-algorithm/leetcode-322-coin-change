import { describe, expect, it } from 'vitest';
import { buildBruteSteps } from '../../../../features/solutions/steps/bruteSteps';
import { referenceOptimalCoins } from '../../../../features/solutions/input';

describe('brute-force trace', () => {
  it('enumerates every combination and matches the reference optimum', () => {
    const steps = buildBruteSteps({ coins: [1, 2], amount: 4 });
    expect(steps.at(-1)!.binding.variables.returned).toBe(referenceOptimalCoins({ coins: [1, 2], amount: 4 }));
    const complete = steps.filter((step) => step.binding.anchorIds.includes('complete'));
    expect(complete.length).toBeGreaterThan(1);
  });

  it('undoes the path in a separate step from the child return', () => {
    const steps = buildBruteSteps({ coins: [1, 2], amount: 3 });
    const undos = steps.filter((step) => step.binding.anchorIds.includes('undo'));
    expect(undos.length).toBeGreaterThan(0);
    for (const undo of undos) {
      expect(undo.operation).toBe('pop');
      const previous = steps[steps.indexOf(undo) - 1];
      const allowed = ['return', 'pop', 'read', 'recurse', 'compare', 'update'];
      expect(allowed).toContain(previous.operation);
    }
  });

  it('keeps the saved best copy when the path is undone', () => {
    const steps = buildBruteSteps({ coins: [1, 2], amount: 3 });
    const copies = steps.filter((step) => step.binding.anchorIds.includes('copy'));
    expect(copies.length).toBeGreaterThan(0);
    for (const copy of copies) {
      const index = steps.indexOf(copy);
      for (const step of steps.slice(index)) {
        const bestNode = step.frame.nodes.find((node) => node.id === 'best');
        if (!bestNode) continue;
        expect(bestNode.label).not.toBe('');
      }
    }
  });

  it('treats a negative remainder as a cut branch, not a result', () => {
    const steps = buildBruteSteps({ coins: [2], amount: 3 });
    const negatives = steps.filter((step) => step.binding.anchorIds.includes('negative'));
    expect(negatives.length).toBeGreaterThan(0);
    for (const step of negatives) expect(Number(step.binding.variables.remaining)).toBeLessThan(0);
    expect(steps.at(-1)!.binding.variables.returned).toBe(-1);
  });
});
