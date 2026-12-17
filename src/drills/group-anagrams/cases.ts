import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

/** Group order and word order are not part of the spec, so sort both before comparing. */
const normalize = (groups: unknown): unknown =>
  Array.isArray(groups)
    ? groups
        .map((g) => (Array.isArray(g) ? g.map(String).sort().join(',') : g))
        .sort()
    : groups;

const eq = (name: string, strs: string[], expected: string[][]) => callCase(name, [strs], expected, { normalize });

/** A small deterministic generator, so the large case is the same on every run. */
function randomWords(count: number, length: number, seed: number): string[] {
  let state = seed;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  return Array.from({ length: count }, () => Array.from({ length }, () => String.fromCharCode(97 + (next() % 26))).join(''));
}

const LARGE_COUNT = 100_000;

export default [
  eq('Basic', ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]),
  eq('Empty input gives no groups', [], []),
  eq('A single empty string', [''], [['']]),
  eq('A single word', ['a'], [['a']]),
  eq('No anagrams: each word is its own group', ['abc', 'def', 'ghi'], [['abc'], ['def'], ['ghi']]),
  eq('Duplicates are kept', ['abc', 'bca', 'abc', 'cab'], [['abc', 'abc', 'bca', 'cab']]),
  eq('Same letters, different counts, are not anagrams', ['aab', 'abb'], [['aab'], ['abb']]),
  eq('Different lengths are not anagrams', ['ab', 'abc', ''], [['ab'], ['abc'], ['']]),
  {
    name: 'Large input must not compare every pair',
    run(subject, t) {
      const words = randomWords(LARGE_COUNT, 6, 12345);
      const keyOf = (w: string) => [...w].sort().join('');
      const expectedGroups = new Set(words.map(keyOf)).size;
      const started = performance.now();
      const result = (subject as (w: string[]) => string[][])(words);
      const took = Math.round(performance.now() - started);
      t.ok(took <= SCALE_BUDGET_MS, `took ${took} ms, over the ${SCALE_BUDGET_MS} ms allowance`);
      t.equal(result.length, expectedGroups, 'number of groups');
      t.equal(
        result.reduce((sum, g) => sum + g.length, 0),
        words.length,
        'total number of words in all groups',
      );
    },
  },
] satisfies Case[];
