import type { Case } from '../types.ts';
import { callCase, throwsCase } from '../runner/helpers.ts';

const QUICK_MS = 500;
const SCALE_MS = 1500;
/** Small inputs run before the big ones, so that a far too slow solution stops there. */
const PROBE = { args: [[1, 2, 5], 32], budgetMs: 100 };
const EVEN_COINS = Array.from({ length: 100 }, (_, i) => 2 * (i + 1));
const UNREACHABLE_PROBE = { args: [EVEN_COINS, 51], budgetMs: 100 };
const rows: [string, number[], number, number][] = [
  ['Basic', [1, 2, 5], 11, 3],
  ['Cannot be made', [2], 3, -1],
  ['Amount zero', [1], 0, 0],
  ['Amount zero, no coins', [], 0, 0],
  ['No coins', [], 7, -1],
  ['Only one coin value', [1], 2, 2],
  ['Every coin too big', [5], 3, -1],
  ['Even coins, odd amount', [2, 4], 7, -1],
  ['Coins 1, 3 and 4 making 6', [1, 3, 4], 6, 2],
  ['Coins 9, 6, 5 and 1 making 11', [9, 6, 5, 1], 11, 2],
  ['Unsorted coins', [2, 5, 10, 1], 27, 4],
  ['Repeated coin values', [2, 2, 3], 4, 2],
  ['Two coins, unreachable', [3, 7], 5, -1],
  ['Largest 32-bit coin', [2147483647], 2, -1],
  ['Largest 32-bit coin beside a small one', [2147483647, 2], 4, 2],
];

export default [
  ...rows.map(([name, coins, amount, expected]) => callCase(name, [coins, amount], expected)),
  callCase('Does not change the input', [[5, 1, 2], 11], 3, { keepsInputs: true }),
  throwsCase('Negative amount', [[1, 2], -1]),
  throwsCase('Coin of value zero', [[0, 1], 3]),
  throwsCase('Negative coin', [[-2, 1], 3]),
  throwsCase('Coin of value zero, amount zero', [[0], 0]),
  callCase('A modest amount must be instant', [[1, 2, 5], 36], 8, { probe: PROBE, budgetMs: QUICK_MS }),
  callCase('Large amount', [[1, 2, 5], 2000], 400, { probe: PROBE, budgetMs: SCALE_MS }),
  callCase('Large amount, many coins, impossible', [EVEN_COINS, 1999], -1, { probe: UNREACHABLE_PROBE, budgetMs: SCALE_MS }),
] satisfies Case[];
