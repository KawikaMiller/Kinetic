import type { Case } from '../types.ts';
import { AssertionFailure } from '../runner/assert.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

type Compare<T> = (a: T, b: T) => number;
const call = <T>(subject: unknown, items: T[], compare: Compare<T>) => (subject as (i: T[], c: Compare<T>) => T[])(items, compare);
const ascending: Compare<number> = (a, b) => a - b;

const rows: [string, number[], number[]][] = [
  ['Basic', [5, 2, 4, 7, 1, 3, 2, 6], [1, 2, 2, 3, 4, 5, 6, 7]],
  ['Empty', [], []],
  ['One element', [9], [9]],
  ['Two elements', [2, 1], [1, 2]],
  ['Odd length', [3, 1, 2], [1, 2, 3]],
  ['Already sorted', [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
  ['Reversed', [5, 4, 3, 2, 1], [1, 2, 3, 4, 5]],
  ['All equal', [7, 7, 7, 7], [7, 7, 7, 7]],
  ['Negatives', [0, -5, 3, -1, -5], [-5, -5, -1, 0, 3]],
  ['Numbers of different widths', [100, 9, 25, 1000, 1], [1, 9, 25, 100, 1000]],
];

const rowCase = ([name, input, expected]: [string, number[], number[]]) =>
  scenario(name, (subject, t) => {
    const items = [...input];
    t.equal(call(subject, items, ascending), expected);
    t.equal(items, input, 'the input array must not change');
  }, () => `[${input.join(', ')}], ascending`);

const LARGE = 20_000;
/** About three times what O(n log n) needs here, and a small fraction of what O(n²) needs. */
const MAX_COMPARISONS = 1_000_000;

const largeCase = (name: string, value: (i: number) => number) =>
  scenario(name, (subject, t) => {
    const items = Array.from({ length: LARGE }, (_, i) => value(i));
    const expected = [...items].sort(ascending);
    let comparisons = 0;
    const counted: Compare<number> = (a, b) => {
      if (++comparisons > MAX_COMPARISONS) throw new AssertionFailure(`more than ${MAX_COMPARISONS} comparisons for ${LARGE} items: that is not O(n log n)`);
      return a - b;
    };
    const result = withinBudget(SCALE_BUDGET_MS, () => call(subject, items, counted));
    t.equal(result.length, LARGE, 'length');
    t.ok(result.every((v, i) => v === expected[i]), 'the result is not correctly sorted');
  }, () => `${LARGE} numbers`);

interface Entry {
  name: string;
  age: number;
}

export default [
  ...rows.map(rowCase),
  scenario('Follows the comparison it is given', (subject, t) => {
    t.equal(call(subject, [2, 9, 4], (a: number, b: number) => b - a), [9, 4, 2]);
  }, () => '[2, 9, 4], descending'),
  scenario('Ties keep their original order', (subject, t) => {
    const people: Entry[] = [
      { name: 'Ana', age: 30 },
      { name: 'Bo', age: 25 },
      { name: 'Cy', age: 30 },
      { name: 'Di', age: 25 },
      { name: 'Ed', age: 30 },
    ];
    const result = call(subject, people, (a: Entry, b: Entry) => a.age - b.age);
    t.equal(result.map((p) => p.name), ['Bo', 'Di', 'Ana', 'Cy', 'Ed']);
  }, () => 'five people, by age'),
  scenario('Ties keep their original order, many items', (subject, t) => {
    const items = Array.from({ length: 1000 }, (_, id) => ({ id, key: (id * 7) % 5 }));
    const result = call(subject, items, (a, b) => a.key - b.key);
    t.equal(result.length, 1000, 'length');
    t.ok(result.every((item, i) => i === 0 || result[i - 1].key < item.key || (result[i - 1].key === item.key && result[i - 1].id < item.id)), 'sorted by key, ties in original order');
  }, () => '1000 items with 5 distinct keys'),
  largeCase('Large: scrambled', (i) => (i * 7919) % LARGE),
  largeCase('Large: already sorted', (i) => i),
  largeCase('Large: reversed', (i) => LARGE - i),
  largeCase('Large: few distinct values', (i) => (i * 31) % 3),
] satisfies Case[];
