import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const valid = ['()', '()[]{}', '([{}])', '{[()()]}', '((((()))))', ''];
const invalid: [string, string][] = [
  ['(]', 'wrong type'],
  ['([)]', 'right types, wrong order'],
  ['(', 'opener never closed'],
  ['((', 'two openers never closed'],
  [')', 'closer with nothing open'],
  ['](', 'closer first'],
  ['())', 'extra closer at the end'],
  ['(()', 'extra opener at the end'],
  ['{[}', 'mismatched closer'],
  ['(])', 'a mismatched closer must fail at once, not be skipped'],
];
const DEPTH = 100_000;

export default [
  ...valid.map((s) => callCase(`Valid: ${JSON.stringify(s)}`, [s], true)),
  ...invalid.map(([s, why]) => callCase(`Invalid: ${JSON.stringify(s)} (${why})`, [s], false)),
  callCase('Large, validly nested', () => ['('.repeat(DEPTH) + ')'.repeat(DEPTH)], true, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Large, one closer missing', () => ['('.repeat(DEPTH) + ')'.repeat(DEPTH - 1)], false, { budgetMs: SCALE_BUDGET_MS }),
] satisfies Case[];
