import type { Case } from '../types.ts';
import { callCase } from '../runner/helpers.ts';

const QUICK_MS = 500;
const SCALE_MS = 2500;
const LONG = 1000;
const rows: [string, string, string, number][] = [
  ['Basic', 'horse', 'ros', 3],
  ['Longer words', 'intention', 'execution', 5],
  ['Kitten to sitting', 'kitten', 'sitting', 3],
  ['Both empty', '', '', 0],
  ['From empty', '', 'abc', 3],
  ['To empty', 'abc', '', 3],
  ['Identical', 'same', 'same', 0],
  ['One replacement', 'a', 'b', 1],
  ['One insert at the front', 'abc', 'yabc', 1],
  ['Swapped neighbours', 'ab', 'ba', 2],
  ['Case matters', 'Abc', 'abc', 1],
  ['Repeated letters', 'aaaa', 'aa', 2],
  ['Shifted letters', 'flaw', 'lawn', 2],
  ['Mixed edits', 'abcdef', 'azced', 3],
];

export default [
  ...rows.map(([name, a, b, expected]) => callCase(name, [a, b], expected)),
  callCase('Twelve letters with nothing in common must be instant', ['abcdefghijkl', 'mnopqrstuvwx'], 12, { budgetMs: QUICK_MS }),
  callCase('Long strings with nothing in common', () => ['a'.repeat(LONG), 'b'.repeat(LONG)], LONG, { budgetMs: SCALE_MS }),
  callCase('Long strings one position out of step', () => ['ab'.repeat(LONG / 2), 'ba'.repeat(LONG / 2)], 2, { budgetMs: SCALE_MS }),
] satisfies Case[];
