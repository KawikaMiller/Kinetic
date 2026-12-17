import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS, throwsCase } from '../runner/helpers.ts';

const rows: [string, number[], number, number][] = [
  ['Increasing', [1, 2, 3, 4, 5], 2, 9],
  ['Textbook example', [2, 1, 5, 1, 3, 2], 3, 9],
  ['k = 1', [3, -5, 9, 2], 1, 9],
  ['k equals the length', [4, -1, 2], 3, 5],
  ['All negative', [-1, -2, -3, -4], 2, -3],
  ['Best window in the middle', [5, -10, 6, 7, -1], 2, 13],
  ['Best window at the start', [9, 1, 1, 1], 2, 10],
  ['Best window at the end', [1, 1, 1, 9], 2, 10],
];

export default [
  ...rows.map(([name, nums, k, expected]) => callCase(name, [nums, k], expected)),
  throwsCase('k = 0 throws', [[1, 2, 3], 0]),
  throwsCase('Negative k throws', [[1, 2, 3], -1]),
  throwsCase('k larger than the array throws', [[1, 2, 3], 4]),
  throwsCase('Empty array throws', [[], 1]),
  callCase('Large input must not be quadratic', () => [new Array<number>(1_000_000).fill(1), 500_000], 500_000, { budgetMs: SCALE_BUDGET_MS }),
] satisfies Case[];
