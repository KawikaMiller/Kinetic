namespace Drills.Algorithms;

/// <summary>
/// Phase 4: Validate a BST
///
/// Given the <paramref name="root"/> of a binary tree, return true if it is a valid binary search
/// tree: for every node, all values anywhere in its left subtree are strictly smaller than its value,
/// and all values anywhere in its right subtree are strictly larger. A repeated value is invalid.
///
/// Trees are written level by level, null for a missing child.
/// - [2, 1, 3]                      -> true
/// - [5, 4, 6, null, null, 3, 7]    -> false (3 is right of 5 but smaller)
/// - [2, 2, 3]                      -> false (equal is not allowed)
/// - []  (root is null)             -> true
///
/// Constraints: values are any int, including int.MinValue and int.MaxValue; the tree may be a single
/// chain 5,000 long, and up to 200,000 nodes. Don't change the tree.
/// Aim for O(n); the tests don't time this closely, so work out your cost yourself.
///
/// Before coding, answer in chat: draw a tree where every parent/child pair looks fine but the tree is
/// invalid. What did the pairs miss? What are the time and extra memory costs of your plan?
/// </summary>
public static class ValidateBst
{
    public static bool Solve(TreeNode? root) => throw new NotImplementedException();
}
