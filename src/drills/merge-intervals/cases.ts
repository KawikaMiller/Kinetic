import type { Case } from '../types.ts';
import { callCase, throwsCase } from '../runner/helpers.ts';

const SCALE_MS = 1500;
const LARGE = 100_000;
const MIN_INT = -2_147_483_648;
const MAX_INT = 2_147_483_647;
/** Coprime with LARGE, so `i * STRIDE % LARGE` visits every index once, out of order. */
const STRIDE = 7919;
/** `count` intervals in scrambled order, none of which combine. */
const separate = (count: number) => Array.from({ length: count }, (_, i) => [3 * ((i * STRIDE) % count), 3 * ((i * STRIDE) % count) + 1]);
/** Run before each big list, so that a far too slow solution stops there. */
const PROBE = { args: () => [separate(10_000)], budgetMs: 150 };

const rows: [string, number[][], number[][]][] = [
  ['Basic', [[1, 3], [2, 6], [8, 10], [15, 18]], [[1, 6], [8, 10], [15, 18]]],
  ['Shared endpoint, unsorted', [[4, 5], [1, 4]], [[1, 5]]],
  ['A gap of one stays apart', [[1, 2], [3, 4]], [[1, 2], [3, 4]]],
  ['No intervals', [], []],
  ['One interval', [[2, 7]], [[2, 7]]],
  ['One inside another', [[1, 10], [2, 3]], [[1, 10]]],
  ['Same start', [[1, 2], [1, 5]], [[1, 5]]],
  ['Duplicates', [[3, 4], [3, 4], [3, 4]], [[3, 4]]],
  ['Single points', [[5, 5], [1, 1], [5, 5]], [[1, 1], [5, 5]]],
  ['A point on an endpoint', [[1, 3], [3, 3]], [[1, 3]]],
  ['A long one swallows several', [[2, 3], [4, 5], [6, 7], [1, 10]], [[1, 10]]],
  ['A chain', [[5, 7], [1, 3], [3, 5]], [[1, 7]]],
  ['Negatives', [[-2, 0], [-10, -5], [-6, -3]], [[-10, -3], [-2, 0]]],
  ['32-bit limits, apart', [[MAX_INT, MAX_INT], [MIN_INT, MIN_INT]], [[MIN_INT, MIN_INT], [MAX_INT, MAX_INT]]],
  ['32-bit limits, touching', [[0, MAX_INT], [MIN_INT, 0]], [[MIN_INT, MAX_INT]]],
];

export default [
  ...rows.map(([name, input, expected]) => callCase(name, [input], expected)),
  callCase('Does not change the input', [[[8, 10], [2, 6], [1, 3]]], [[1, 6], [8, 10]], { keepsInputs: true }),
  throwsCase('Start after end', [[[1, 2], [5, 4]]]),
  callCase(
    'Large: nothing combines',
    () => [separate(LARGE)],
    () => Array.from({ length: LARGE }, (_, i) => [3 * i, 3 * i + 1]),
    { probe: PROBE, budgetMs: SCALE_MS },
  ),
  callCase(
    'Large: everything combines into one',
    () => [Array.from({ length: LARGE }, (_, i) => [(i * STRIDE) % LARGE, ((i * STRIDE) % LARGE) + 1])],
    [[0, LARGE]],
    { probe: PROBE, budgetMs: SCALE_MS },
  ),
] satisfies Case[];
