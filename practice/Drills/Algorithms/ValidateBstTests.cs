namespace Drills.Algorithms;

using static Drills.BinaryTreeFixtures;

[Trait("Phase", "4")]
public class ValidateBstTests
{
    private const int Min = int.MinValue;
    private const int Max = int.MaxValue;
    private const int ChainLength = 5_000;
    private const int Large = 200_000;

    [Theory]
    [InlineData(new object[] { new object?[] { 2, 1, 3 }, true })]
    [InlineData(new object[] { new object?[] { }, true })]
    [InlineData(new object[] { new object?[] { 1 }, true })]
    [InlineData(new object[] { new object?[] { 10, 5, 15, 3, 7, 12, 20 }, true })]
    [InlineData(new object[] { new object?[] { 8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13 }, true })]
    [InlineData(new object[] { new object?[] { -10, -20, -5, -30, -15 }, true })]
    [InlineData(new object[] { new object?[] { 5, 6, 7 }, false })]                            // left child larger
    [InlineData(new object[] { new object?[] { 5, 3, 4 }, false })]                            // right child smaller
    [InlineData(new object[] { new object?[] { 5, 1, 4, null, null, 3, 6 }, false })]
    [InlineData(new object[] { new object?[] { 5, 4, 6, null, null, 3, 7 }, false })]          // deep right, below root
    [InlineData(new object[] { new object?[] { 10, 5, 15, null, 12 }, false })]                // deep left, above root
    [InlineData(new object[] { new object?[] { 20, 10, 30, 5, 15, null, null, null, null, 12, 25 }, false })]
    [InlineData(new object[] { new object?[] { 2, 2, 3 }, false })]                            // duplicate left
    [InlineData(new object[] { new object?[] { 2, 1, 2 }, false })]                            // duplicate right
    [InlineData(new object[] { new object?[] { 5, 3, 8, null, 5 }, false })]                   // duplicate far below
    [InlineData(new object[] { new object?[] { Min }, true })]
    [InlineData(new object[] { new object?[] { Max }, true })]
    [InlineData(new object[] { new object?[] { 0, Min, Max }, true })]
    [InlineData(new object[] { new object?[] { Max, Min }, true })]
    [InlineData(new object[] { new object?[] { Min, Min }, false })]
    [InlineData(new object[] { new object?[] { Max, null, Max }, false })]
    [InlineData(new object[] { new object?[] { 0, Max }, false })]
    [InlineData(new object[] { new object?[] { 0, null, Min }, false })]
    public void Solve_ChecksTheOrdering(object?[] levels, bool expected) =>
        Assert.Equal(expected, ValidateBst.Solve(FromLevels(levels.Cast<int?>().ToArray())));

    [Fact]
    public void DoesNotChangeTheTree()
    {
        var root = FromLevels(2, 1, 3)!;
        var (left, right) = (root.Left!, root.Right!);
        ValidateBst.Solve(root);
        Assert.Same(left, root.Left);
        Assert.Same(right, root.Right);
        Assert.Equal(new[] { 2, 1, 3 }, new[] { root.Val, left.Val, right.Val });
        Assert.Null(left.Left);
        Assert.Null(left.Right);
        Assert.Null(right.Left);
        Assert.Null(right.Right);
    }

    [Fact]
    public void ChainRisingToTheRight() =>
        Assert.True(ValidateBst.Solve(Chain(ChainLength, d => d, _ => false)));

    [Fact]
    public void ChainFallingToTheLeft() =>
        Assert.True(ValidateBst.Solve(Chain(ChainLength, d => -d, _ => true)));

    [Fact]
    public void ChainBrokenAtTheBottom() =>
        Assert.False(ValidateBst.Solve(Chain(ChainLength, d => d == ChainLength - 1 ? 0 : d, _ => false)));

    [Fact]
    public void LargeValidTree() => Assert.True(ValidateBst.Solve(EvenTree(1, Large)));

    [Fact]
    public void LargeTreeWithOneWrongValue()
    {
        var root = EvenTree(1, Large)!;
        // the largest value of the left half is made bigger than the root
        var node = root.Left!;
        while (node.Right is not null) node = node.Right;
        node.Val = Large;
        Assert.False(ValidateBst.Solve(root));
    }

    /// <summary>An evenly filled search tree holding the whole numbers from low to high.</summary>
    private static TreeNode? EvenTree(int low, int high)
    {
        if (low > high) return null;
        var val = low + (high - low) / 2;
        return new TreeNode(val, EvenTree(low, val - 1), EvenTree(val + 1, high));
    }
}
