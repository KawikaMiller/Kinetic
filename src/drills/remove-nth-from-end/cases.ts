import type { Case } from '../types.ts';
import { isUnimplemented } from '../runner/assert.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { listFrom, nodesOf, sameNodes, type ListNode } from '../runner/structures.ts';

type Remove = (head: ListNode | null, n: number) => ListNode | null;

const removeCase = (name: string, values: () => number[], n: number, label: string) =>
  scenario(name, (subject, t) => {
    const list = values();
    const head = listFrom(list);
    const survivors = nodesOf(head, list.length);
    survivors.splice(list.length - n, 1);
    const kept = survivors.map((node) => node.val);
    const answer = withinBudget(SCALE_BUDGET_MS, () => (subject as Remove)(head, n));
    const result = nodesOf(answer, list.length);
    t.equal(result.length, kept.length, 'length');
    t.ok(result.every((node, i) => node.val === kept[i]), `wrong values: got [${result.slice(0, 20).map((node) => node.val).join(', ')}]`);
    t.ok(sameNodes(result, survivors), 'the other nodes must be the original ones, in their original order');
  }, () => `${label}, n = ${n}`);

const small = (name: string, values: number[], n: number) => removeCase(name, () => values, n, `[${values.join(', ')}]`);

const LARGE = 100_000;
const large = (name: string, n: number) => removeCase(name, () => Array.from({ length: LARGE }, (_, i) => i), n, `${LARGE} nodes`);

const invalid = (name: string, values: number[], n: number) =>
  scenario(name, (subject, t) => {
    try {
      (subject as Remove)(listFrom(values), n);
    } catch (error) {
      if (isUnimplemented(error)) throw error;
      t.ok(!(error instanceof TypeError), `this crashed instead of refusing the input (${String(error)})`);
      return;
    }
    t.ok(false, 'expected an error, but the call returned normally');
  }, () => `[${values.join(', ')}], n = ${n}`);

export default [
  small('Basic', [1, 2, 3, 4, 5], 2),
  small('The last node', [1, 2, 3], 1),
  small('The head', [1, 2, 3], 3),
  small('Only node', [1], 1),
  small('Two nodes, remove the head', [1, 2], 2),
  small('Two nodes, remove the tail', [1, 2], 1),
  small('Duplicates: position decides', [4, 4, 4, 4], 3),
  small('Negatives', [-1, -2, -3], 2),
  invalid('n is zero', [1, 2, 3], 0),
  invalid('n is negative', [1, 2, 3], -1),
  invalid('n is longer than the list', [1, 2, 3], 4),
  invalid('Empty list', [], 1),
  large('Large: remove the last', 1),
  large('Large: remove the head', LARGE),
  large('Large: remove from the middle', LARGE / 2),
] satisfies Case[];
