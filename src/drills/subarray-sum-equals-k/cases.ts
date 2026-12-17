import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const rows: [string, number[], number, number][] = [
  ['[1, 1, 1], k = 2', [1, 1, 1], 2, 2],
  ['[1, 2, 3], k = 3', [1, 2, 3], 3, 2],
  ['The whole array is the answer', [1], 1, 1],
  ['No match', [1], 2, 0],
  ['Empty input', [], 0, 0],
  ['A subarray starting at index 0', [3], 3, 1],
  ['Zeros: 3 + 2 + 1', [0, 0, 0], 0, 6],
  ['[1, -1], [0] and [1, -1, 0]', [1, -1, 0], 0, 3],
  ['Only [-1, 1]', [-1, -1, 1], 0, 1],
  ['Negative k', [1, 2, -3, 3], -3, 1],
  ['Mixed signs', [3, 4, 7, 2, -3, 1, 4, 2], 7, 4],
];
const LARGE = 200_000;

export default [
  ...rows.map(([name, nums, k, expected]) => callCase(name, [nums, k], expected)),
  callCase('Does not change the input', [[1, 2, 3], 3], 2, { keepsInputs: true }),
  callCase('Large input, k = 1', () => [new Array<number>(LARGE).fill(1), 1], LARGE, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Large input, k = 2', () => [new Array<number>(LARGE).fill(1), 2], LARGE - 1, { budgetMs: SCALE_BUDGET_MS }),
] satisfies Case[];
