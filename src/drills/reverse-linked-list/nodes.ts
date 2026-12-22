import type { ListNode } from '../runner/structures.ts';

/** The nodes along a list. Gives up after `limit` of them, so a list that loops back fails instead of hanging. */
export function nodesOf(head: unknown, limit: number): ListNode[] {
  const nodes: ListNode[] = [];
  for (let node = head as ListNode | null | undefined; node; node = node.next) {
    if (nodes.length >= limit) throw new Error(`The returned list is longer than ${limit} nodes: does some node point back to an earlier one?`);
    nodes.push(node);
  }
  return nodes;
}

/** True when both hold the very same node objects in the same order. */
export const sameNodes = (actual: readonly ListNode[], expected: readonly ListNode[]) =>
  actual.length === expected.length && actual.every((node, i) => node === expected[i]);
