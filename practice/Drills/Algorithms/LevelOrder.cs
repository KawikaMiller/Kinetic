namespace Drills.Algorithms;

/// <summary>
/// Phase 4: Level-Order Traversal
///
/// Given the <paramref name="root"/> of a binary tree, return its values grouped by level: the root
/// alone, then its children, then their children, and so on. Each level is its own list, ordered
/// left to right. No level in the result is empty.
///
/// Trees are written level by level, null for a missing child.
/// - [3, 9, 20, null, null, 15, 7] -> [[3], [9, 20], [15, 7]]
/// - [1, 2, 3, null, 4, 5]         -> [[1], [2, 3], [4, 5]]
/// - [1]                           -> [[1]]
/// - []  (root is null)            -> []
///
/// Constraints: values may repeat and may be negative; the tree may be a single chain 5,000 long.
/// Don't change the tree.
/// Aim for O(n); the tests don't time this closely, so work out your cost yourself.
///
/// Before coding, answer in chat: in what order do you need to meet the nodes, and how will you know
/// where one level ends? What are the time and extra memory costs of your plan?
/// </summary>
public static class LevelOrder
{
    public static List<List<int>> Solve(TreeNode? root) => throw new NotImplementedException();
}
