namespace Drills;

/// <summary>Test plumbing: builds the trees the tree drills' tests use. Not part of any drill.</summary>
public static class BinaryTreeFixtures
{
    /// <summary>Level by level, left to right, null for a missing child: [3, 9, 20, null, null, 15, 7].</summary>
    public static TreeNode? FromLevels(params int?[] levels)
    {
        if (levels.Length == 0 || levels[0] is null) return null;
        var root = new TreeNode(levels[0]!.Value);
        var parents = new List<TreeNode> { root };
        var next = 1;
        for (var p = 0; p < parents.Count && next < levels.Length; p++)
        {
            if (levels[next++] is int left)
                parents.Add(parents[p].Left = new TreeNode(left));
            if (next < levels.Length && levels[next++] is int right)
                parents.Add(parents[p].Right = new TreeNode(right));
        }
        return root;
    }

    /// <summary>One child per node. The value at each depth and the side its child hangs on are chosen by the caller.</summary>
    public static TreeNode? Chain(int length, Func<int, int> valueAt, Func<int, bool> childOnLeft)
    {
        TreeNode? root = null;
        for (var depth = length - 1; depth >= 0; depth--)
        {
            var node = new TreeNode(valueAt(depth));
            if (childOnLeft(depth)) node.Left = root;
            else node.Right = root;
            root = node;
        }
        return root;
    }
}
