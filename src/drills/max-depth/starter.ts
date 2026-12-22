export interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

/**
 * Maximum Depth of a Tree. Return the number of nodes on the longest path from `root` down to a
 * leaf. An empty tree has depth 0. Don't change the tree.
 * Must take O(n) time and cope with a chain 5,000 nodes long.
 */
export function maxDepth(root: TreeNode | null): number {
  throw new Error('Not implemented');
}
