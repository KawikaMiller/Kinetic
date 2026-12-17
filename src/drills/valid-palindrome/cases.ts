import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const palindromes = ['A man, a plan, a canal: Panama', 'racecar', 'abba', 'Was it a car or a cat I saw?'];
const notPalindromes = [
  'race a car',
  'ab',
  '0P', // '0' and 'p' must not be treated as equal
  'abca',
];
const edgeCases = ['', 'a', ' ', '.,', '!!a!!', 'a$'];
const HALF = 500_000;

export default [
  ...palindromes.map((s) => callCase(`Palindrome: ${JSON.stringify(s)}`, [s], true)),
  ...notPalindromes.map((s) => callCase(`Not a palindrome: ${JSON.stringify(s)}`, [s], false)),
  ...edgeCases.map((s) => callCase(`Edge case: ${JSON.stringify(s)}`, [s], true)),
  callCase('Punctuation between matching characters', ['a.,,b,.b,a'], true),
  callCase('Large input, palindrome', () => ['a'.repeat(HALF) + 'x' + 'a'.repeat(HALF)], true, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Large input, not a palindrome', () => ['a'.repeat(HALF) + 'xy' + 'a'.repeat(HALF)], false, { budgetMs: SCALE_BUDGET_MS }),
] satisfies Case[];
