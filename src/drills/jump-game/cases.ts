import type { Case } from '../types.ts';
import { callCase, throwsCase } from '../runner/helpers.ts';

const QUICK_MS = 300;
const SCALE_MS = 1000;
const LARGE = 100_000;
const MAX_INT = 2_147_483_647;
const rows: [string, number[], boolean][] = [
  ['Basic, reachable', [2, 3, 1, 1, 4], true],
  ['Basic, unreachable', [3, 2, 1, 0, 4], false],
  ['A single zero', [0], true],
  ['A single large value', [5], true],
  ['Stuck at the start', [0, 1], false],
  ['Zero on the last position', [1, 0], true],
  ['Jump over zeros', [2, 0, 0], true],
  ['Stuck in the middle', [1, 0, 1], false],
  ['Can jump past the end', [5, 0, 0], true],
  ['One step at a time', [1, 1, 1, 1], true],
  ['Falls one short', [4, 0, 0, 0, 0, 0], false],
  ['A short first move wins', [2, 5, 0, 0, 0, 0, 0], true],
  ['Largest 32-bit value in the middle', [1, MAX_INT, 0, 0], true],
];
/** Every position but the last leads at most to the second-to-last one, which holds 0. */
const deadEnd = (n: number) => Array.from({ length: n }, (_, i) => Math.max(0, n - 2 - i));
/** Run before each bigger array, so that a far too slow solution stops there. */
const PROBE = { args: () => [deadEnd(25)], budgetMs: 60 };

export default [
  ...rows.map(([name, nums, expected]) => callCase(name, [nums], expected)),
  callCase('Does not change the input', [[2, 3, 1, 1, 4]], true, { keepsInputs: true }),
  throwsCase('Empty array', [[]]),
  callCase('Thirty positions must be instant', () => [deadEnd(30)], false, { probe: PROBE, budgetMs: QUICK_MS }),
  callCase('Large: a dead end just before the finish', () => [deadEnd(LARGE)], false, { probe: PROBE, budgetMs: SCALE_MS }),
  callCase('Large: one step at a time', () => [Array<number>(LARGE).fill(1)], true, { probe: PROBE, budgetMs: SCALE_MS }),
] satisfies Case[];
