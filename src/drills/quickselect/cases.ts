import type { Case } from '../types.ts';
import { callCase, scenario, throwsCase } from '../runner/helpers.ts';

const SCALE_MS = 1000;
const LARGE = 100_000;
const HALF = LARGE / 2;
/** Coprime with LARGE, so `i * STRIDE % LARGE` visits every value once, out of order. */
const STRIDE = 7919;
const MIN_INT = -2_147_483_648;
const MAX_INT = 2_147_483_647;
const rows: [string, number[], number, number][] = [
  ['Basic', [3, 2, 1, 5, 6, 4], 2, 2],
  ['With repeats', [3, 2, 3, 1, 2, 4, 5, 5, 6], 4, 3],
  ['One element', [1], 1, 1],
  ['Two elements, first', [2, 1], 1, 1],
  ['Two elements, last', [2, 1], 2, 2],
  ['All equal', [7, 7, 7], 2, 7],
  ['Negatives, smallest', [-5, 3, -10, 0], 1, -10],
  ['Negatives, largest', [-5, 3, -10, 0], 4, 3],
  ['32-bit limits', [MAX_INT, 0, MIN_INT], 1, MIN_INT],
];
const PROBE_SIZE = 20_000;
/** The middle value of a big array of one shape, after a smaller array of that shape as a quick check. */
const large = (name: string, build: (i: number, length: number) => number, expected: number) => {
  const args = (length: number) => () => [Array.from({ length }, (_, i) => build(i, length)), length / 2];
  return callCase(name, args(LARGE), expected, { probe: { args: args(PROBE_SIZE), budgetMs: 80 }, budgetMs: SCALE_MS });
};
const sorted = (values: number[]) => [...values].sort((a, b) => a - b);

export default [
  ...rows.map(([name, nums, k, expected]) => callCase(name, [nums, k], expected)),
  scenario('Keeps the same values in the array', (subject, t) => {
    const nums = [9, 4, 4, -2, 7, 0, 9];
    const before = sorted(nums);
    t.equal((subject as (n: number[], k: number) => number)(nums, 5), 7);
    t.equal(sorted(nums), before, 'the values in the array');
  }),
  throwsCase('k is zero', [[1, 2, 3], 0]),
  throwsCase('k is negative', [[1, 2, 3], -1]),
  throwsCase('k is past the end', [[1, 2, 3], 4]),
  throwsCase('Empty array', [[], 1]),
  large('Large, shuffled', (i, length) => (i * STRIDE) % length, HALF - 1),
  large('Large, all equal', () => 4, 4),
  large('Large, reversed', (i, length) => length - 1 - i, HALF - 1),
  large('Large, already sorted', (i) => i, HALF - 1),
  large('Large, only three different values', (i) => i % 3, 1),
] satisfies Case[];
