import type { Case } from '../types.ts';
import { callCase, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const rows: [string, number[], number[]][] = [
  ['Textbook example', [73, 74, 75, 71, 69, 72, 76, 73], [1, 1, 4, 2, 1, 1, 0, 0]],
  ['Rising', [30, 40, 50, 60], [1, 1, 1, 0]],
  ['Rising, three days', [30, 60, 90], [1, 1, 0]],
  ['Falling', [90, 80, 70], [0, 0, 0]],
  ['Equal is not warmer', [50, 50, 50], [0, 0, 0]],
  ['Both 50s resolve on the 60', [50, 50, 60], [2, 1, 0]],
  ['60 is not warmer than 60', [60, 50, 60], [0, 1, 0]],
  ['One day resolves several', [70, 60, 50, 80], [3, 2, 1, 0]],
  ['A single day', [55], [0]],
  ['No days', [], []],
  ['Negative temperatures', [-10, -20, -5], [2, 1, 0]],
];
const range = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
const call = (subject: unknown, temps: number[]) => (subject as (t: number[]) => number[])(temps);

export default [
  ...rows.map(([name, temps, expected]) => callCase(name, [temps], expected)),
  callCase('Does not change the input', [[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0], { keepsInputs: true }),
  scenario('Large, falling: nothing ever resolves', (subject, t) => {
    const result = withinBudget(SCALE_BUDGET_MS, () => call(subject, range(200_000, (i) => 200_000 - i)));
    t.equal(result.length, 200_000, 'length');
    t.ok(result.every((d) => d === 0), 'every day should be 0');
  }),
  scenario('Large, rising: every day resolves the next day', (subject, t) => {
    const result = withinBudget(SCALE_BUDGET_MS, () => call(subject, range(200_000, (i) => i)));
    t.equal(result.length, 200_000, 'length');
    t.equal(result[result.length - 1], 0, 'last day');
    t.ok(result.slice(0, -1).every((d) => d === 1), 'every other day should be 1');
  }),
  scenario('Large: one hot day resolves the whole stack at once', (subject, t) => {
    const temps = [...range(100_000, (i) => 200_000 - i), 300_000];
    const result = withinBudget(SCALE_BUDGET_MS, () => call(subject, temps));
    t.equal(result.length, 100_001, 'length');
    t.ok(result.slice(0, 100_000).every((d, i) => d === 100_000 - i), 'day i should wait 100000 - i days');
    t.equal(result[100_000], 0, 'last day');
  }),
] satisfies Case[];
