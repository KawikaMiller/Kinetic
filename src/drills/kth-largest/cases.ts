import type { Case } from '../types.ts';
import { callCase, scenario, throwsCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const MIN = -2_147_483_648;
const MAX = 2_147_483_647;
const LARGE = 200_000;
const HUGE = 1_000_000;

const kth = (name: string, nums: number[], k: number, expected: number) =>
  callCase(name, [nums, k], expected, { keepsInputs: true });

const large = (name: string, nums: () => number[], k: number, expected: number) =>
  callCase(name, () => [nums(), k], expected, { budgetMs: SCALE_BUDGET_MS });

export default [
  kth('Basic', [3, 2, 1, 5, 6, 4], 2, 5),
  kth('Repeated values each count', [3, 2, 3, 1, 2, 4, 5, 5, 6], 4, 4),
  kth('One element', [7], 1, 7),
  kth('k = 1 is the largest', [2, 9, 4], 1, 9),
  kth('k = length is the smallest', [2, 9, 4], 3, 2),
  kth('All the same value', [4, 4, 4], 2, 4),
  kth('Negatives', [-5, -1, -3], 2, -3),
  kth('Numbers of different lengths', [10, 9, 2, 100, 25], 2, 25),
  kth('Largest 32-bit value', [MIN, MAX, 0], 1, MAX),
  kth('Smallest 32-bit value', [MAX, 0, MIN], 3, MIN),
  kth('Extremes around the middle', [1, MAX, MIN, -1, 0], 3, 0),
  scenario('Every k of a mixed list', (subject, t) => {
    const fn = subject as (nums: number[], k: number) => number;
    const nums = [4, -2, 9, 4, 0, 9, 1, -2, 7];
    const fromLargest = [9, 9, 7, 4, 4, 1, 0, -2, -2];
    fromLargest.forEach((expected, i) => t.equal(fn([...nums], i + 1), expected, `k = ${i + 1}`));
  }),
  throwsCase('k = 0 throws', [[1, 2, 3], 0]),
  throwsCase('Negative k throws', [[1, 2, 3], -1]),
  throwsCase('k past the end throws', [[1, 2, 3], 4]),
  throwsCase('Empty array throws', [[], 1]),
  // 7919 shares no factor with 1,000,000, so this is every number from 0 to 999,999 once, out of order.
  large('1,000,000 shuffled numbers', () => Array.from({ length: HUGE }, (_, i) => (i * 7919) % HUGE), HUGE / 2, HUGE / 2),
  large('Large input already rising', () => Array.from({ length: LARGE }, (_, i) => i), LARGE / 2, LARGE / 2),
  large('Large input already falling', () => Array.from({ length: LARGE }, (_, i) => LARGE - 1 - i), LARGE / 2, LARGE / 2),
  // 200 copies of each of 0..999, so positions 801 to 1,000 all hold 995.
  large('Large input with many repeats', () => Array.from({ length: LARGE }, (_, i) => i % 1000), 1000, 995),
] satisfies Case[];
