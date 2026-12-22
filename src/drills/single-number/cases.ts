import type { Case } from '../types.ts';
import { callCase } from '../runner/helpers.ts';

const SCALE_MS = 500;
const PAIRS = 50_000;
const MIN_INT = -2_147_483_648;
const MAX_INT = 2_147_483_647;
const rows: [string, number[], number][] = [
  ['Basic', [2, 2, 1], 1],
  ['Pairs apart', [4, 1, 2, 1, 2], 4],
  ['Only one number', [7], 7],
  ['Negatives', [-1, -1, -2], -2],
  ['The single one is between a pair', [0, 1, 0], 1],
  ['The single one is zero', [3, -3, 3, -3, 0], 0],
  ['Opposite signs do not pair up', [1, -1, 1], -1],
  ['Smallest 32-bit value', [9, MIN_INT, 9], MIN_INT],
  ['Among 32-bit limits', [MAX_INT, MIN_INT, MAX_INT], MIN_INT],
];
const pairsThen = (single: number, pairs: number) => [...Array.from({ length: pairs }, (_, i) => i), ...Array.from({ length: pairs }, (_, i) => i), single];
/** Run before the big array, so that a far too slow solution stops there. */
const PROBE = { args: () => [pairsThen(-5, 10_000)], budgetMs: 100 };

export default [
  ...rows.map(([name, nums, expected]) => callCase(name, [nums], expected)),
  callCase('Does not change the input', [[4, 1, 2, 1, 2]], 4, { keepsInputs: true }),
  callCase('Large: the single one comes last', () => [pairsThen(-5, PAIRS)], -5, { probe: PROBE, budgetMs: SCALE_MS }),
] satisfies Case[];
