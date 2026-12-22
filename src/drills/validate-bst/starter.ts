export interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

/**
 * Validate a BST. Return true when, for every node, everything in its left subtree is strictly
 * smaller and everything in its right subtree is strictly larger. An empty tree is valid.
 * Values are 32-bit integers, including the two extremes. Don't change the tree.
 * Must cope with a chain 5,000 nodes long.
 * Aim for O(n); the tests don't time this closely, so work out your cost yourself.
 */
export function isValidBst(root: TreeNode | null): boolean {
  throw new Error('Not implemented');
}
