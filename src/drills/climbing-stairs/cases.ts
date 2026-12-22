import type { Case } from '../types.ts';
import { callCase, throwsCase } from '../runner/helpers.ts';

/** Far more than an efficient solution needs, far less than recounting every sequence takes. */
const QUICK_MS = 300;
/** Run before each tall staircase, so that a far too slow solution stops there. */
const PROBE = { args: [36], budgetMs: 50 };

export default [
  callCase('No steps', [0], 1),
  callCase('One step', [1], 1),
  callCase('Two steps', [2], 2),
  callCase('Three steps', [3], 3),
  callCase('Five steps', [5], 8),
  callCase('Ten steps', [10], 89),
  throwsCase('Negative number of steps', [-1]),
  callCase('Forty steps must be instant', [40], 165_580_141, { probe: PROBE, budgetMs: QUICK_MS }),
  callCase('Largest answer that fits in 32-bit signed', [45], 1_836_311_903, { probe: PROBE }),
  callCase('First answer past 32-bit signed', [46], 2_971_215_073, { probe: PROBE }),
  callCase('Largest allowed staircase', [77], 8_944_394_323_791_464, { probe: PROBE }),
] satisfies Case[];
