export interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

/**
 * Validate a BST. Return true when, for every node, everything in its left subtree is strictly
 * smaller and everything in its right subtree is strictly larger. An empty tree is valid.
 * Values are 32-bit integers, including the two extremes. Don't change the tree.
 * Aim for O(n) and cope with a chain 5,000 nodes long.
 */
export function isValidBst(root: TreeNode | null): boolean {
  throw new Error('Not implemented');
}
