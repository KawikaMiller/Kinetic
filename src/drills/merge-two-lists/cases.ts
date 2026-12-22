import type { Case } from '../types.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { listFrom, type ListNode } from '../runner/structures.ts';
import { nodesOf } from '../reverse-linked-list/nodes.ts';

type Merge = (a: ListNode | null, b: ListNode | null) => ListNode | null;

/** Merges lists of `left` and `right`, timed, and checks the answer uses every original node once. */
function check(subject: unknown, t: Parameters<Case['run']>[1], left: number[], right: number[]) {
  const a = listFrom(left);
  const b = listFrom(right);
  const originals = new Set([...nodesOf(a, left.length), ...nodesOf(b, right.length)]);
  const merged = withinBudget(SCALE_BUDGET_MS, () => (subject as Merge)(a, b));
  const total = left.length + right.length;
  const result = nodesOf(merged, total);
  const expected = [...left, ...right].sort((x, y) => x - y);
  t.equal(result.length, total, 'length');
  t.ok(result.every((n, i) => n.val === expected[i]), `wrong order or values: got [${result.slice(0, 20).map((n) => n.val).join(', ')}]`);
  t.ok(result.every((n) => originals.delete(n)), 'the result must use each original node exactly once');
}

const mergeCase = (name: string, left: number[], right: number[]) =>
  scenario(name, (subject, t) => check(subject, t, left, right), () => `[${left.join(', ')}] and [${right.join(', ')}]`);

const range = (length: number, value: (i: number) => number) => Array.from({ length }, (_, i) => value(i));
const LARGE = 100_000;

const largeCase = (name: string, left: () => number[], right: () => number[]) =>
  scenario(name, (subject, t) => check(subject, t, left(), right()), () => `two large lists`);

export default [
  mergeCase('Basic', [1, 2, 4], [1, 3, 4]),
  mergeCase('Both empty', [], []),
  mergeCase('First empty', [], [0]),
  mergeCase('Second empty', [2, 5], []),
  mergeCase('All of the first comes first', [1, 2], [3, 4]),
  mergeCase('All of the second comes first', [5, 6], [1, 2]),
  mergeCase('Different lengths', [5], [1, 2, 3, 6, 7]),
  mergeCase('Duplicates everywhere', [2, 2, 2], [2, 2]),
  mergeCase('Negatives', [-9, -3, 4], [-5, -3, 0]),
  largeCase('Large, interleaved', () => range(LARGE, (i) => i * 2), () => range(LARGE, (i) => i * 2 + 1)),
  largeCase('Large, one after the other', () => range(LARGE, (i) => i), () => range(LARGE, (i) => LARGE + i)),
] satisfies Case[];
