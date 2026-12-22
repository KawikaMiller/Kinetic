import type { Case } from '../types.ts';
import { callCase, scenario, throwsCase, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { countReads } from '../runner/countReads.ts';

const LARGE = 10_000;
const HUGE_PILE = 1_000_000_000;
/** Room for about five hundred passes over the piles: many more than are needed, far fewer than one per speed. */
const MAX_READS = LARGE * 500;

const call = (subject: unknown, piles: number[], hours: number) => (subject as (p: number[], h: number) => number)(piles, hours);
const filled = (value: number) => Array.from({ length: LARGE }, () => value);

const rows: [string, number[], number, number][] = [
  ['Basic', [3, 6, 7, 11], 8, 4],
  ['As many hours as piles', [30, 11, 23, 4, 20], 5, 30],
  ['One spare hour', [30, 11, 23, 4, 20], 6, 23],
  ['One pile', [10], 3, 4],
  ['One pile, one hour', [10], 1, 10],
  ['Divides exactly', [12], 4, 3],
  ['Speed one is enough', [3, 3, 3], 100, 1],
  ['Hours equal the total', [2, 5, 3], 10, 1],
  ['One hour short of speed one', [2, 5, 3], 9, 2],
  ['Duplicate piles', [8, 8, 8], 6, 4],
  ['All ones', [1, 1, 1, 1], 4, 1],
];

const largeCase = (name: string, piles: () => number[], hours: number, expected: number) =>
  scenario(name, (subject, t) => {
    const counted = countReads(piles(), MAX_READS);
    t.equal(withinBudget(SCALE_BUDGET_MS, () => call(subject, counted, hours)), expected);
  }, () => `${LARGE} piles, ${hours} hours`);

export default [
  ...rows.map(([name, piles, hours, expected]) => callCase(name, [piles, hours], expected, { keepsInputs: true })),
  throwsCase('Fewer hours than piles', [[1, 2, 3], 2]),
  throwsCase('No piles', [[], 5]),
  largeCase('Large: a moderate speed', () => filled(5000), LARGE * 5, 1000),
  largeCase('Large: huge piles, two hours each', () => filled(HUGE_PILE), LARGE * 2, HUGE_PILE / 2),
  largeCase('Large: huge piles, no spare hours', () => filled(HUGE_PILE), LARGE, HUGE_PILE),
  largeCase('Large: one enormous pile among tiny ones', () => [HUGE_PILE, ...filled(1).slice(1)], LARGE + 1, HUGE_PILE / 2),
  // At slow speeds the hours needed here do not fit in 32 bits.
  largeCase('Large: huge piles, a great many hours', () => filled(HUGE_PILE), 2_000_000_000, 5000),
] satisfies Case[];
