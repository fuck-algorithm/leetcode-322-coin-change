import { describe, expect, it } from 'vitest';
import { buildDpSteps } from '../../../../features/solutions/steps/dpSteps';
import { referenceOptimalCoins } from '../../../../features/solutions/input';

const run = { coins: [1, 2, 5], amount: 4 };
const value = (input: unknown): number => (input === '∞' ? Infinity : Number(input));

describe('DP trace follows the real code', () => {
  it('matches an independent reference implementation', () => {
    const steps = buildDpSteps(run);
    expect(steps.at(-1)!.binding.variables.returned).toBe(referenceOptimalCoins(run));
    expect(referenceOptimalCoins(run)).toBe(2);
  });

  it('reads a dependency, then computes a candidate before committing', () => {
    const steps = buildDpSteps(run);
    const reads = steps.filter((step) => step.operation === 'read' && step.binding.anchorIds.includes('dep_read'));
    expect(reads.length).toBeGreaterThan(0);
    for (const read of reads) {
      const index = steps.indexOf(read);
      const calculate = steps[index + 1];
      const compare = steps[index + 2];
      expect(calculate.operation).toBe('calculate');
      expect(compare.operation).toBe('compare');
      expect(Number(calculate.binding.variables.candidate)).toBe(value(read.binding.variables.dependencyValue) + 1);
      expect(Number(calculate.binding.variables.candidate)).toBe(Number(compare.binding.variables.candidate));
      // The target cell keeps its old value through read, calculate and compare.
      const amount = Number(read.binding.variables.i);
      for (const step of [read, calculate, compare]) {
        const cell = step.frame.nodes.find((node) => node.id === `dp-${amount}`)!;
        expect(cell.label).toBe(String(step.binding.variables.old));
      }
      const branch = steps[index + 3];
      if (compare.binding.variables.result === 'true') {
        expect(branch.operation).toBe('update');
        expect(branch.binding.variables.to).toBe(compare.binding.variables.candidate);
        expect(String(branch.title)).toContain('→');
      } else {
        expect(branch.operation).toBe('skip');
      }
    }
  });

  it('explains unreachable dependencies instead of treating infinity as a count', () => {
    const steps = buildDpSteps({ coins: [2], amount: 3 });
    const unreachable = steps.filter((step) => step.binding.anchorIds.includes('dep_guard'));
    expect(unreachable.length).toBeGreaterThan(0);
    for (const step of unreachable) expect(step.narration).toContain('∞');
    expect(steps.at(-1)!.binding.variables.returned).toBe(-1);
  });

  it('treats an equal candidate as a rejection and says why', () => {
    const steps = buildDpSteps({ coins: [1, 2], amount: 3 });
    const ties = steps.filter(
      (step) =>
        step.operation === 'compare' &&
        step.binding.variables.candidate !== undefined &&
        step.binding.variables.candidate === step.binding.variables.old
    );
    expect(ties.length).toBeGreaterThan(0);
    for (const tie of ties) {
      expect(tie.binding.variables.result).toBe('false');
      const next = steps[steps.indexOf(tie) + 1];
      expect(next.operation).toBe('skip');
      expect(next.narration).toContain('没有严格小于');
    }
  });

  it('never reads a negative dependency when the coin is too large', () => {
    const steps = buildDpSteps({ coins: [2], amount: 3 });
    const guards = steps.filter((step) => step.binding.anchorIds.includes('guard'));
    expect(guards.length).toBeGreaterThan(0);
    for (const guard of guards) {
      expect(guard.frame.arrows).toHaveLength(0);
      expect(guard.binding.variables.result).toBe('true');
    }
  });

  it('is deterministic and snapshot-independent', () => {
    const first = buildDpSteps(run);
    const second = buildDpSteps(run);
    expect(second).toEqual(first);
    first[0].frame.nodes[0].label = 'changed';
    expect(second[0].frame.nodes[0].label).not.toBe('changed');
  });
});
