// Linked lists and binary trees for test cases. Learner code can't import, so each starter declares the
// node class itself; these build plain objects of the same shape and read the learner's answer back.

export interface ListNode<T = number> {
  val: T;
  next: ListNode<T> | null;
}

export interface TreeNode<T = number> {
  val: T;
  left: TreeNode<T> | null;
  right: TreeNode<T> | null;
}

/** Far longer than any list a case builds: walking past it means the list loops back on itself. */
const MAX_LIST_LENGTH = 1_000_000;

/** Builds a list from values. `cycleAt` links the tail back to the node at that index. */
export function listFrom<T>(values: readonly T[], cycleAt?: number): ListNode<T> | null {
  const nodes: ListNode<T>[] = values.map((val) => ({ val, next: null }));
  nodes.forEach((node, i) => {
    node.next = nodes[i + 1] ?? null;
  });
  if (cycleAt !== undefined && nodes.length > 0) nodes[nodes.length - 1].next = nodes[cycleAt];
  return nodes[0] ?? null;
}

/** The values along a list. Throws on a cycle, so a mis-wired answer fails instead of hanging. */
export function listValues<T>(head: ListNode<T> | null): T[] {
  const values: T[] = [];
  for (let node = head; node; node = node.next) {
    if (values.length >= MAX_LIST_LENGTH) throw new Error('The list never ends: some node points back to an earlier one.');
    values.push(node.val);
  }
  return values;
}

/** Builds a tree level by level, `null` for a missing child (the usual `[3, 9, 20, null, null, 15, 7]` form). */
export function treeFrom<T>(levels: readonly (T | null)[]): TreeNode<T> | null {
  if (levels.length === 0 || levels[0] === null) return null;
  const node = (val: T): TreeNode<T> => ({ val, left: null, right: null });
  const root = node(levels[0]);
  const parents = [root];
  let next = 1;
  for (let p = 0; p < parents.length && next < levels.length; p++) {
    for (const side of ['left', 'right'] as const) {
      const val = levels[next++];
      if (val === null || val === undefined) continue;
      const child = node(val);
      parents[p][side] = child;
      parents.push(child);
    }
  }
  return root;
}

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
