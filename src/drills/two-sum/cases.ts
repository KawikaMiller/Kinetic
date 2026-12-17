import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const LARGE = 200_000;

export default [
  callCase('Basic', [[2, 7, 11, 15], 9], [0, 1]),
  callCase('Answer not at the start', [[3, 2, 4], 6], [1, 2]),
  callCase('Duplicate values', [[3, 3], 6], [0, 1]),
  callCase('Cannot reuse the same element', [[5, 3, 9, 3], 6], [1, 3]),
  callCase('Negatives', [[-4, 1, 2, 4, 8], 0], [0, 3]),
  callCase('Zero target, with zeros', [[7, 0, 5, 0], 0], [1, 3]),
  callCase(
    'Large input must not be quadratic',
    () => [Array.from({ length: LARGE }, (_, i) => i), LARGE - 1 + (LARGE - 2)],
    [LARGE - 2, LARGE - 1],
    { budgetMs: SCALE_BUDGET_MS },
  ),
] satisfies Case[];
