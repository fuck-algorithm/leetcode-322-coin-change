import { describe, expect, it } from 'vitest';
import { createSolutionRegistry } from '../../../../features/solutions/solutionRegistry';
import { referenceGreedyCoins, referenceOptimalCoins } from '../../../../features/solutions/input';
import { validateSteps } from '../../../../features/solutions/stepKit';

const registry = createSolutionRegistry();

describe('322 solution registry', () => {
  it('registers the four real solutions with independent traces and code', () => {
    expect(registry.map((solution) => solution.id)).toEqual(['dp', 'memo', 'greedy', 'brute']);
    for (const solution of registry) {
      expect(solution.steps.length).toBeGreaterThan(5);
      expect(solution.buildSteps).toBeTypeOf('function');
      expect(Object.keys(solution.codes).sort()).toEqual(['go', 'java', 'javascript', 'python']);
      expect(() => validateSteps(solution.id, solution.steps)).not.toThrow();
    }
  });

  it('keeps the DP and memo traces at the independently computed optimum', () => {
    const dp = registry.find((solution) => solution.id === 'dp')!;
    const memo = registry.find((solution) => solution.id === 'memo')!;
    for (const raw of ['{"coins":[1,2,5],"amount":4}', '{"coins":[2],"amount":3}', '{"coins":[1,3,4],"amount":6}']) {
      const parsed = JSON.parse(raw);
      const dpSteps = dp.buildSteps!(parsed);
      const memoSteps = memo.buildSteps!(parsed);
      expect(dpSteps.at(-1)!.binding.variables.returned).toBe(referenceOptimalCoins(parsed));
      if (parsed.coins.length <= 3 && parsed.amount <= 8) {
        expect(memoSteps.at(-1)!.binding.variables.returned).toBe(referenceOptimalCoins(parsed));
      }
    }
  });

  it('shows greedy as a separate, non-optimal answer', () => {
    const greedy = registry.find((solution) => solution.id === 'greedy')!;
    const input = { coins: [1, 3, 4], amount: 6 };
    const steps = greedy.buildSteps!(input);
    expect(steps.at(-1)!.binding.variables.returned).toBe(referenceGreedyCoins(input));
    expect(referenceGreedyCoins(input)).toBe(3);
    expect(referenceOptimalCoins(input)).toBe(2);
    expect(steps.some((step) => step.narration?.includes('不证明'))).toBe(true);
  });

  it('binds every anchor to a real code line in all four languages and solutions', () => {
    for (const solution of registry) {
      for (const step of solution.steps) {
        for (const code of Object.values(solution.codes)) {
          for (const anchor of step.binding.anchorIds) {
            expect(code.anchorLineMap[anchor]?.length, `${solution.id}/${anchor}`).toBeGreaterThan(0);
            for (const line of code.anchorLineMap[anchor]) {
              expect(line).toBeGreaterThan(0);
              expect(line).toBeLessThanOrEqual(code.code.split('\n').length);
            }
          }
        }
      }
    }
  });

  it('isolates inputs by solution demo limits', () => {
    const dp = registry.find((solution) => solution.id === 'dp')!;
    const brute = registry.find((solution) => solution.id === 'brute')!;
    expect(dp.validateInput('{"coins":[1,2,5,6],"amount":10}').valid).toBe(true);
    expect(brute.validateInput('{"coins":[1,2,5,6],"amount":10}').valid).toBe(false);
    for (const raw of ['{"coins":[1,1],"amount":3}', '{"coins":[0],"amount":3}', '{"coins":[1],"amount":-1}', 'not-json', '[]', '{"coins":[],"amount":3}']) {
      expect(dp.validateInput(raw).valid, raw).toBe(false);
    }
    expect(dp.validateInput('{"coins":[1],"amount":0}').parsed).toEqual({ coins: [1], amount: 0 });
  });

  it('generates random inputs that pass the same validator', () => {
    for (const solution of registry) {
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const raw = solution.generateRandom();
        expect(solution.validateInput(raw).valid, `${solution.id}: ${raw}`).toBe(true);
      }
    }
  });

  it('produces bilingual copy for every step without leaking Chinese into English', () => {
    for (const solution of registry) {
      for (const step of solution.steps) {
        expect(step.titleEn).toBeTruthy();
        expect(step.narrationEn).toBeTruthy();
        expect(step.titleEn).not.toMatch(/[\u4e00-\u9fff]/);
        expect(step.narrationEn).not.toMatch(/[\u4e00-\u9fff]/);
        expect(step.frame.notesEn?.length).toBeGreaterThan(0);
      }
    }
  });
});
