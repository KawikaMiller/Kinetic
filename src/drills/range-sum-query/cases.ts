import type { Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

interface Query {
  sumRange(left: number, right: number): number;
}

const SAMPLE = [-2, 0, 3, -5, 2, -1];
const make = (subject: unknown, nums: number[]) => construct<Query>(subject, nums);

const ranges: [number, number, number][] = [
  [0, 2, 1],
  [2, 5, -1],
  [0, 5, -3],
  [0, 0, -2], // single element at the start
  [5, 5, -1], // single element at the end
  [3, 3, -5], // single element in the middle
  [1, 1, 0],
];
const invalid: [number, number][] = [
  [-1, 2],
  [0, 6],
  [3, 2],
  [6, 6],
];

export default [
  ...ranges.map(([left, right, expected]) =>
    scenario(`sumRange(${left}, ${right}) is ${expected}`, (subject, t) => {
      t.equal(make(subject, [...SAMPLE]).sumRange(left, right), expected);
    }),
  ),
  scenario('A single-element array', (subject, t) => {
    t.equal(make(subject, [7]).sumRange(0, 0), 7);
  }),
  scenario('Asking twice gives the same answer', (subject, t) => {
    const q = make(subject, [...SAMPLE]);
    t.equal(q.sumRange(1, 4), q.sumRange(1, 4));
    t.equal(q.sumRange(0, 2), 1);
  }),
  scenario('Big values still add up', (subject, t) => {
    const big = 2 ** 31 - 1;
    t.equal(make(subject, [big, big, big]).sumRange(0, 2), 3 * big);
  }),
  ...invalid.map(([left, right]) =>
    scenario(`sumRange(${left}, ${right}) throws`, (subject, t) => {
      const q = make(subject, [...SAMPLE]);
      t.throws(() => q.sumRange(left, right), 'an invalid range should throw');
    }),
  ),
  scenario('The constructor does not keep the caller\'s array', (subject, t) => {
    const nums = [1, 2, 3];
    const q = make(subject, nums);
    nums[0] = 100;
    t.equal(q.sumRange(0, 2), 6, 'the answer changed after the original array was edited');
  }),
  scenario('Many queries must not each walk the array', (subject, t) => {
    const nums = new Array<number>(100_000).fill(1);
    const q = make(subject, nums);
    let total = 0;
    withinBudget(SCALE_BUDGET_MS, () => {
      for (let i = 0; i < 200_000; i++) total += q.sumRange(0, nums.length - 1);
    });
    t.equal(total, 100_000 * 200_000);
  }),
] satisfies Case[];
