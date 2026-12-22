import type { Case } from '../types.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { listFrom, type ListNode } from '../runner/structures.ts';
import { nodesOf, sameNodes } from './nodes.ts';

const call = (subject: unknown, head: ListNode | null) => (subject as (h: ListNode | null) => ListNode | null)(head);

const reverseCase = (name: string, values: number[]) =>
  scenario(name, (subject, t) => {
    const head = listFrom(values);
    const original = nodesOf(head, values.length);
    const result = nodesOf(call(subject, head), values.length);
    const expected = [...values].reverse();
    t.equal(result.map((n) => n.val), expected);
    t.ok(sameNodes(result, [...original].reverse()), 'the result must be made of the original nodes, not copies');
  }, () => `[${values.join(', ')}]`);

const LARGE = 100_000;

export default [
  reverseCase('Basic', [1, 2, 3, 4, 5]),
  reverseCase('Two nodes', [1, 2]),
  reverseCase('One node', [7]),
  reverseCase('Empty list', []),
  reverseCase('Duplicates', [3, 1, 3, 3]),
  reverseCase('Negatives and zero', [-2, 0, -9]),
  scenario('Large list', (subject, t) => {
    const head = listFrom(Array.from({ length: LARGE }, (_, i) => i));
    const original = nodesOf(head, LARGE);
    const reversed = withinBudget(SCALE_BUDGET_MS, () => call(subject, head));
    const result = nodesOf(reversed, LARGE);
    t.ok(sameNodes(result, original.reverse()), 'the original nodes, in reverse order');
    t.ok(result.every((n, i) => n.val === LARGE - 1 - i), 'values must not change');
  }, () => `${LARGE} nodes`),
] satisfies Case[];
