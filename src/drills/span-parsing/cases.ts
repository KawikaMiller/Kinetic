import type { Assert, Case } from '../types.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { countedText, type TextView } from '../sim/textView.ts';

type SumFor = (line: TextView, name: string) => number;

function check(t: Assert, subject: unknown, text: string, name: string, expected: number) {
  const { view, copies } = countedText(text);
  t.equal((subject as SumFor)(view, name), expected, `"${text}" for "${name}"`);
  t.equal(copies(), 0, `copies made while reading "${text}"`);
}

const sumCase = (title: string, rows: [text: string, name: string, expected: number][]) =>
  scenario(title, (subject, t) => {
    for (const [text, name, expected] of rows) check(t, subject, text, name, expected);
  });

export default [
  sumCase('Adds the values of the matching key', [['cpu=4;mem=16;cpu=2', 'cpu', 6]]),
  sumCase('An empty line sums to 0', [['', 'a', 0]]),
  sumCase('A single entry', [
    ['a=7', 'a', 7],
    ['a=7', 'b', 0],
  ]),
  sumCase('Negative values and zero', [['a=-5;a=0;a=12;a=-0;b=9', 'a', 7]]),
  sumCase('Empty entries are skipped', [
    ['a=1;;a=2;', 'a', 3],
    [';;;', 'a', 0],
    [';a=4', 'a', 4],
  ]),
  sumCase('Keys must match exactly', [
    ['ab=1;a=2;abc=4;A=8;b=16', 'a', 2],
    ['ab=1;a=2;abc=4;A=8;b=16', 'ab', 1],
    ['user id=3', 'user id', 3],
  ]),
  sumCase('Large values', [
    ['n=2147483647;n=2147483647', 'n', 4294967294],
    ['n=-2147483648', 'n', -2147483648],
    ['n=007', 'n', 7],
  ]),
  scenario('Invalid entries throw, matching or not', (subject, t) => {
    for (const bad of ['a', 'a=', '=5', 'a=x', 'a=-', 'a=1.5', 'a=1=2', 'a=--1', 'a=3-', 'a=1;b', 'a=1;b=12z', 'a=1,a=2', 'a=+1', 'a= 1', 'a=1 ']) {
      t.throws(() => (subject as SumFor)(countedText(bad).view, 'a'), `"${bad}"`);
    }
  }),
  scenario('200,000 entries', (subject, t) => {
    const count = 200_000;
    const { view, copies } = countedText(Array.from({ length: count }, (_, i) => `${i % 2 === 0 ? 'hit' : 'miss'}=${i % 100}`).join(';'));
    // Even positions hold 0, 2, ..., 98, repeating: 2,450 per 100 entries.
    t.equal(
      withinBudget(SCALE_BUDGET_MS, () => (subject as SumFor)(view, 'hit')),
      (count / 100) * 2450,
    );
    t.equal(copies(), 0, 'copies');
  }),
] satisfies Case[];
