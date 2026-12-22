import type { Assert, Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { formatValue } from '../runner/format.ts';

interface Arrangements {
  subsets(nums: number[]): number[][];
  permutations(nums: number[]): number[][];
}

type Method = keyof Arrangements;

const MANY_SUBSET_ITEMS = 16;
const MANY_PERMUTATION_ITEMS = 8;

const make = (subject: unknown) => construct<Arrangements>(subject);
const spread = (n: number) => Array.from({ length: n }, (_, i) => i * 3 - 10);

/** A canonical form: the list of results sorted, and for subsets the inside of each sorted too. */
function canonical(method: Method, results: number[][]): string[] {
  return results.map((r) => (method === 'subsets' ? [...r].sort((a, b) => a - b) : r).join(',')).sort();
}

function checkShape(t: Assert, results: number[][]) {
  t.ok(Array.isArray(results) && results.every(Array.isArray), `expected an array of arrays, got ${formatValue(results)}`);
}

const exact = (name: string, method: Method, nums: number[], expected: number[][]) =>
  scenario(
    name,
    (subject, t) => {
      const results = make(subject)[method]([...nums]);
      checkShape(t, results);
      t.equal(canonical(method, results), canonical(method, expected), `got ${formatValue(results)}`);
    },
    () => `${method}(${formatValue(nums)})`,
  );

const keepsInput = (name: string, method: Method) =>
  scenario(name, (subject, t) => {
    const nums = [3, 1, 2];
    make(subject)[method](nums);
    t.equal(nums, [3, 1, 2], 'the input afterwards');
  });

const freshResults = (name: string, method: Method, input: number[] = [1, 2, 3]) =>
  scenario(name, (subject, t) => {
    const a = make(subject);
    const nums = [...input];
    const first = a[method](nums);
    checkShape(t, first);
    const expected = canonical(method, first);
    t.ok(!first.includes(nums), 'a result is the input array itself');
    t.equal(new Set(first).size, first.length, 'number of separate arrays among the results');
    for (const row of first) row.fill(99);
    t.equal(nums, input, 'the input after changing the results');
    t.equal(canonical(method, a[method](nums)), expected, 'asking again after changing the results');
  });

export default [
  exact('Subsets of three numbers', 'subsets', [1, 2, 3], [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]),
  exact('Subsets of nothing', 'subsets', [], [[]]),
  exact('Subsets of one number', 'subsets', [7], [[], [7]]),
  exact('Subsets with negatives and zero, out of order', 'subsets', [0, -5, 4], [[], [0], [-5], [4], [-5, 0], [0, 4], [-5, 4], [-5, 0, 4]]),
  exact('Permutations of three numbers', 'permutations', [1, 2, 3], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]),
  exact('Permutations of nothing', 'permutations', [], [[]]),
  exact('Permutations of one number', 'permutations', [7], [[7]]),
  exact('Permutations of two numbers', 'permutations', [2, 1], [[1, 2], [2, 1]]),
  exact('Permutations with negatives and zero', 'permutations', [0, -5, 4], [[0, -5, 4], [0, 4, -5], [-5, 0, 4], [-5, 4, 0], [4, 0, -5], [4, -5, 0]]),
  keepsInput('subsets does not change the input', 'subsets'),
  keepsInput('permutations does not change the input', 'permutations'),
  freshResults('subsets returns new arrays', 'subsets'),
  freshResults('permutations returns new arrays', 'permutations'),
  freshResults('permutations of one number returns a new array', 'permutations', [7]),
  scenario('The same object can be asked again', (subject, t) => {
    const a = make(subject);
    a.subsets([1, 2, 3]);
    a.permutations([1, 2, 3]);
    t.equal(canonical('subsets', a.subsets([4, 5])), canonical('subsets', [[], [4], [5], [4, 5]]), 'second subsets call');
    t.equal(canonical('permutations', a.permutations([4, 5])), canonical('permutations', [[4, 5], [5, 4]]), 'second permutations call');
  }),
  scenario('Subsets of 16 numbers', (subject, t) => {
    const nums = spread(MANY_SUBSET_ITEMS);
    const a = make(subject);
    const results = withinBudget(SCALE_BUDGET_MS, () => a.subsets([...nums]));
    checkShape(t, results);
    t.equal(results.length, 2 ** MANY_SUBSET_ITEMS, 'number of subsets');
    const allowed = new Set(nums);
    t.ok(
      results.every((r) => new Set(r).size === r.length && r.every((v) => allowed.has(v))),
      'every subset must hold numbers from the input, none twice',
    );
    t.equal(new Set(canonical('subsets', results)).size, results.length, 'number of different subsets');
  }),
  scenario('Permutations of 8 numbers', (subject, t) => {
    const nums = spread(MANY_PERMUTATION_ITEMS);
    const a = make(subject);
    const results = withinBudget(SCALE_BUDGET_MS, () => a.permutations([...nums]));
    checkShape(t, results);
    t.equal(results.length, 40_320, 'number of permutations');
    const allowed = new Set(nums);
    t.ok(
      results.every((r) => r.length === nums.length && new Set(r).size === r.length && r.every((v) => allowed.has(v))),
      'every permutation must use each number exactly once',
    );
    t.equal(new Set(canonical('permutations', results)).size, results.length, 'number of different permutations');
  }),
] satisfies Case[];
