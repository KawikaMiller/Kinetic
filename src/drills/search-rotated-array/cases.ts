import type { Case } from '../types.ts';
import { callCase, scenario } from '../runner/helpers.ts';
import { countReads } from '../binary-search/countReads.ts';

const LARGE = 1 << 20;
/** Far more than O(log n) needs on a million elements, far fewer than walking them. */
const MAX_READS = 200;

const call = (subject: unknown, nums: number[], target: number) => (subject as (n: number[], t: number) => number)(nums, target);
/** The even numbers 0, 2, 4, ... with the first `shift` of them moved to the back. */
const rotated = (length: number, shift: number) => Array.from({ length }, (_, i) => ((i + shift) % length) * 2);

const rows: [string, number[], number, number][] = [
  ['Basic', [4, 5, 6, 7, 0, 1, 2], 0, 4],
  ['Absent', [4, 5, 6, 7, 0, 1, 2], 3, -1],
  ['Target before the wrap', [4, 5, 6, 7, 0, 1, 2], 5, 1],
  ['First element', [4, 5, 6, 7, 0, 1, 2], 4, 0],
  ['Last element', [4, 5, 6, 7, 0, 1, 2], 2, 6],
  ['Not rotated', [1, 3, 5, 7], 7, 3],
  ['Empty array', [], 5, -1],
  ['One element, found', [1], 1, 0],
  ['One element, absent', [1], 0, -1],
  ['Two elements, rotated', [3, 1], 1, 1],
  ['Negatives', [2, 9, -8, -3, 0], -3, 3],
];

const everyRotation = scenario('Every rotation and target, lengths 1 to 9', (subject, t) => {
  for (let length = 1; length <= 9; length++) {
    for (let shift = 0; shift < length; shift++) {
      const nums = rotated(length, shift);
      for (let target = -1; target <= length * 2; target++) {
        t.equal(call(subject, nums, target), nums.indexOf(target), `[${nums.join(', ')}] target ${target}`);
      }
    }
  }
});

const largeCase = (name: string, shift: number, target: number) => {
  const half = target / 2;
  const expected = Number.isInteger(half) && half >= 0 && half < LARGE ? (half - shift + LARGE) % LARGE : -1;
  return scenario(name, (subject, t) => {
    t.equal(call(subject, countReads(rotated(LARGE, shift), MAX_READS), target), expected, `target ${target}`);
  }, () => `${LARGE} elements rotated by ${shift}, target ${target}`);
};

export default [
  ...rows.map(([name, nums, target, expected]) => callCase(name, [nums, target], expected, { keepsInputs: true })),
  everyRotation,
  largeCase('Large: not rotated', 0, 1_400_000),
  largeCase('Large: target after the wrap', 300_000, 20),
  largeCase('Large: target before the wrap', 300_000, 1_000_000),
  largeCase('Large: wrap near the end', LARGE - 3, 500_000),
  largeCase('Large: absent', 700_000, 700_001),
] satisfies Case[];
