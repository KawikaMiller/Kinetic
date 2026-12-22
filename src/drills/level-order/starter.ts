export interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

/**
 * Level-Order Traversal. Return the tree's values grouped by level, top level first, each level
 * ordered left to right. An empty tree gives []. Don't change the tree.
 * Aim for O(n) and cope with a chain 5,000 nodes long.
 */
export function levelOrder(root: TreeNode | null): number[][] {
  throw new Error('Not implemented');
}
