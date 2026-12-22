import type { Case } from '../types.ts';
import { callCase, throwsCase } from '../runner/helpers.ts';

const QUICK_MS = 300;
const MANY = 2000;
/** Run before each big row, so that a far too slow solution stops there. */
const PROBE = { args: () => [Array<number>(35).fill(10)], budgetMs: 80 };
const rows: [string, number[], number][] = [
  ['Basic', [1, 2, 3, 1], 4],
  ['Five houses', [2, 7, 9, 3, 1], 12],
  ['No houses', [], 0],
  ['One house', [5], 5],
  ['Two houses, richer first', [2, 1], 2],
  ['Two houses, richer second', [1, 2], 2],
  ['All empty', [0, 0, 0], 0],
  ['Both ends', [2, 1, 1, 2], 4],
  ['Equal amounts', [5, 5, 5, 5], 10],
  ['The middle one alone', [1, 3, 1], 3],
  ['The largest is not part of the best', [2, 3, 2], 4],
  ['Uneven gaps', [4, 1, 1, 9, 1], 13],
];

export default [
  ...rows.map(([name, nums, expected]) => callCase(name, [nums], expected)),
  callCase('Does not change the input', [[2, 7, 9, 3, 1]], 12, { keepsInputs: true }),
  throwsCase('Negative amount', [[3, -1, 4]]),
  callCase('Forty houses must be instant', () => [Array<number>(40).fill(10)], 200, { probe: PROBE, budgetMs: QUICK_MS }),
  callCase('Total far beyond 32 bits', () => [Array<number>(MANY).fill(1_000_000_000)], 1_000_000_000_000, { probe: PROBE, budgetMs: 1500 }),
  callCase('Long rising row', () => [Array.from({ length: MANY }, (_, i) => i)], 1_000_000, { probe: PROBE, budgetMs: 1500 }),
] satisfies Case[];
