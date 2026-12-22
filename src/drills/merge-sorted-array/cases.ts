import type { Case } from '../types.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { formatArgs } from '../runner/format.ts';

type Merge = (nums1: number[], m: number, nums2: number[], n: number) => void;

const LARGE = 600_000;
const range = (length: number, f: (i: number) => number) => Array.from({ length }, (_, i) => f(i));

/** [name, nums1 (slots included), m, nums2, what nums1 must hold afterwards] */
const rows: [string, number[], number, number[], number[]][] = [
  ['Basic', [1, 2, 3, 0, 0, 0], 3, [2, 5, 6], [1, 2, 2, 3, 5, 6]],
  ['nums1 has no values', [0], 0, [1], [1]],
  ['nums2 is empty', [1], 1, [], [1]],
  ['Both empty', [], 0, [], []],
  ['All of nums2 goes first', [4, 5, 6, 0, 0, 0], 3, [1, 2, 3], [1, 2, 3, 4, 5, 6]],
  ['All of nums2 goes last', [1, 2, 3, 0, 0, 0], 3, [4, 5, 6], [1, 2, 3, 4, 5, 6]],
  ['Duplicates everywhere', [2, 2, 2, 0, 0], 3, [2, 2], [2, 2, 2, 2, 2]],
  ['Negatives and real zeros', [-3, 0, 0, 0, 0, 0], 3, [-2, 0, 7], [-3, -2, 0, 0, 0, 7]],
  ['Empty slots can hold anything', [1, 3, 99, 99], 2, [2, 4], [1, 2, 3, 4]],
  ['Different sizes', [5, 0, 0, 0, 0], 1, [1, 4, 6, 8], [1, 4, 5, 6, 8]],
  ['32-bit extremes', [2147483647, 0], 1, [-2147483648], [-2147483648, 2147483647]],
];

function check(name: string, build: () => [number[], number, number[], number, number[]], budgetMs?: number): Case {
  return scenario(
    name,
    (subject, t) => {
      const [nums1, m, nums2, n, expected] = build();
      const original2 = [...nums2];
      const run = () => (subject as Merge)(nums1, m, nums2, n);
      if (budgetMs) withinBudget(budgetMs, run);
      else run();
      t.equal(nums1, expected, 'nums1');
      t.equal(nums2, original2, 'nums2 should not change');
    },
    () => formatArgs(build().slice(0, 4)),
  );
}

export default [
  ...rows.map(([name, nums1, m, nums2, expected]) =>
    check(name, () => [[...nums1], m, [...nums2], nums2.length, expected]),
  ),
  check(
    'Large: all of nums2 goes first',
    () => [
      range(2 * LARGE, (i) => (i < LARGE ? LARGE + i : 0)),
      LARGE,
      range(LARGE, (i) => i),
      LARGE,
      range(2 * LARGE, (i) => i),
    ],
    SCALE_BUDGET_MS,
  ),
  check(
    'Large: values alternate',
    () => [
      range(2 * LARGE, (i) => (i < LARGE ? 2 * i : 0)),
      LARGE,
      range(LARGE, (i) => 2 * i + 1),
      LARGE,
      range(2 * LARGE, (i) => i),
    ],
    SCALE_BUDGET_MS,
  ),
] satisfies Case[];
