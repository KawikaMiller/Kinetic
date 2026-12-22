export interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

/**
 * Level-Order Traversal. Return the tree's values grouped by level, top level first, each level
 * ordered left to right. An empty tree gives []. Don't change the tree.
 * Must cope with a chain 5,000 nodes long.
 * Aim for O(n); the tests don't time this closely, so work out your cost yourself.
 */
export function levelOrder(root: TreeNode | null): number[][] {
  throw new Error('Not implemented');
}
