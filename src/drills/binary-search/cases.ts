import type { Case } from '../types.ts';
import { callCase, scenario } from '../runner/helpers.ts';
import { countReads } from '../runner/countReads.ts';

const LARGE = 1 << 20;
/** Far more than O(log n) needs on a million elements, far fewer than walking them. */
const MAX_READS = 2000;

const call = (subject: unknown, nums: number[], target: number) => (subject as (n: number[], t: number) => number)(nums, target);
const evens = () => Array.from({ length: LARGE }, (_, i) => i * 2);

const rows: [string, number[], number, number][] = [
  ['Basic', [-1, 0, 3, 5, 9, 12], 9, 4],
  ['Absent, between two values', [-1, 0, 3, 5, 9, 12], 2, -1],
  ['First element', [-1, 0, 3, 5, 9, 12], -1, 0],
  ['Last element', [-1, 0, 3, 5, 9, 12], 12, 5],
  ['Smaller than everything', [-1, 0, 3], -5, -1],
  ['Larger than everything', [-1, 0, 3], 50, -1],
  ['Empty array', [], 1, -1],
  ['One element, found', [7], 7, 0],
  ['One element, absent', [7], 3, -1],
  ['Two elements, second', [1, 3], 3, 1],
  ['Negatives', [-30, -20, -10, -5], -20, 1],
  ['Duplicates: lowest index', [1, 2, 2, 2, 3], 2, 1],
  ['All the same', [4, 4, 4, 4, 4, 4], 4, 0],
  ['Duplicates at the end', [1, 5, 8, 8], 8, 2],
];

/** Every target from below the smallest to above the largest, on every length up to 8. */
const everySmall = scenario('Every position and gap, lengths 0 to 8', (subject, t) => {
  for (let length = 0; length <= 8; length++) {
    const nums = Array.from({ length }, (_, i) => i * 2);
    for (let target = -1; target <= length * 2; target++) {
      t.equal(call(subject, nums, target), nums.indexOf(target), `[${nums.join(', ')}] target ${target}`);
    }
  }
});

const largeCase = (name: string, build: () => number[], target: number, expected: number) =>
  scenario(name, (subject, t) => {
    t.equal(call(subject, countReads(build(), MAX_READS), target), expected, `target ${target}`);
  }, () => `${LARGE} elements, target ${target}`);

export default [
  ...rows.map(([name, nums, target, expected]) => callCase(name, [nums, target], expected, { keepsInputs: true })),
  everySmall,
  largeCase('Large: near the start', evens, 6, 3),
  largeCase('Large: near the end', evens, (LARGE - 3) * 2, LARGE - 3),
  largeCase('Large: somewhere in the middle', evens, 1_400_000, 700_000),
  largeCase('Large: absent', evens, 1_400_001, -1),
  largeCase('Large: a very long run of duplicates', () => Array.from({ length: LARGE }, (_, i) => (i < 1000 ? 1 : i < LARGE - 1000 ? 5 : 9)), 5, 1000),
] satisfies Case[];
