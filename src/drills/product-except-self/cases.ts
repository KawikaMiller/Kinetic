import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const LARGE = 200_000;

const rows: [string, number[], number[]][] = [
  ['Basic', [1, 2, 3, 4], [24, 12, 8, 6]],
  ['Two elements', [2, 3], [3, 2]],
  ['One element', [5], [1]],
  ['Empty array', [], []],
  ['One zero', [-1, 1, 0, -3, 3], [0, 0, 9, 0, 0]],
  ['Zero first', [0, 4], [4, 0]],
  ['Two zeros', [1, 0, 2, 0, 3], [0, 0, 0, 0, 0]],
  ['Only zeros', [0, 0], [0, 0]],
  ['All negative', [-2, -3, -4], [12, 8, 6]],
  ['Duplicates', [3, 3, 3], [9, 9, 9]],
  ['Close to the 32-bit limit', [46340, 46340, 1], [46340, 46340, 2147395600]],
];

/** 200,000 ones with a few other values dotted in, so every product stays tiny. */
const sparse = (specials: Record<number, number>, fill: number) =>
  Array.from({ length: LARGE }, (_, i) => specials[i] ?? fill);

export default [
  ...rows.map(([name, nums, expected]) => callCase(name, [nums], expected)),
  callCase('Does not change the input', [[1, 2, 3, 4]], [24, 12, 8, 6], { keepsInputs: true }),
  callCase(
    'Large input must not be quadratic',
    () => [sparse({ 0: 2, 100: 3, [LARGE - 1]: -1 }, 1)],
    () => sparse({ 0: -3, 100: -2, [LARGE - 1]: 6 }, -6),
    { budgetMs: SCALE_BUDGET_MS },
  ),
  callCase(
    'Large input with one zero',
    () => [sparse({ 7: 0, 8: 5 }, 1)],
    () => sparse({ 7: 5 }, 0),
    { budgetMs: SCALE_BUDGET_MS },
  ),
] satisfies Case[];
