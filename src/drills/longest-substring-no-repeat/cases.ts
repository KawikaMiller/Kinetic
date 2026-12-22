import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const LARGE = 200_000;
const DISTINCT = 50_000;
/** The first code unit used to build large alphabets; the whole range stays below the surrogates. */
const FIRST_CODE = 0x100;

const rows: [string, string, number][] = [
  ['Basic', 'abcabcbb', 3],
  ['All the same character', 'bbbbb', 1],
  ['A substring cannot skip characters', 'pwwkew', 3],
  ['Empty string', '', 0],
  ['One character', 'x', 1],
  ['No repeats at all', 'abcdef', 6],
  ['A repeat that is not at the edge', 'dvdf', 3],
  ['An old repeat met again later', 'abba', 2],
  ['Longest run is at the end', 'tmmzuxt', 5],
  ['Longest run follows a double', 'aabcdef', 6],
  ['Spaces and punctuation count', 'a b!a', 4],
  ['A single space', ' ', 1],
  ['Upper and lower case differ', 'aAbB', 4],
  ['Digits', '1231245', 5],
  ['Letters outside plain English', 'ñandúñ', 5],
];

export default [
  ...rows.map(([name, s, expected]) => callCase(name, [s], expected)),
  callCase('Large: a short pattern repeated', () => ['abcdefghij'.repeat(LARGE / 10)], 10, { budgetMs: SCALE_BUDGET_MS }),
  callCase(
    'Large: a very long answer must still be fast',
    () => [Array.from({ length: LARGE }, (_, i) => String.fromCharCode(FIRST_CODE + (i % DISTINCT))).join('')],
    DISTINCT,
    { budgetMs: SCALE_BUDGET_MS },
  ),
] satisfies Case[];
