using System.Diagnostics;

namespace Drills.Algorithms;

using static Drills.BinaryTreeFixtures;

[Trait("Phase", "4")]
public class MaxDepthTests
{
    private const int ChainLength = 5_000;

    [Theory]
    [InlineData(new object[] { new object?[] { 3, 9, 20, null, null, 15, 7 }, 3 })]
    [InlineData(new object[] { new object?[] { }, 0 })]
    [InlineData(new object[] { new object?[] { 1 }, 1 })]
    [InlineData(new object[] { new object?[] { 1, null, 2 }, 2 })]
    [InlineData(new object[] { new object?[] { 1, 2 }, 2 })]
    [InlineData(new object[] { new object?[] { 1, 2, 3, 4, 5, 6, 7 }, 3 })]
    [InlineData(new object[] { new object?[] { 1, 2, 3, 4, null, null, null, 5 }, 4 })]     // longest on the left
    [InlineData(new object[] { new object?[] { 1, 2, 3, null, null, null, 4, null, 5 }, 4 })] // longest on the right
    [InlineData(new object[] { new object?[] { 1, 2, 3, null, 4, null, null, 5 }, 4 })]     // turns both ways
    [InlineData(new object[] { new object?[] { 7, 7, 7, 7 }, 3 })]
    [InlineData(new object[] { new object?[] { 0, -1, -2, null, null, -3 }, 3 })]
    public void Solve_ReturnsDepth(object?[] levels, int expected) =>
        Assert.Equal(expected, MaxDepth.Solve(FromLevels(levels.Cast<int?>().ToArray())));

    [Fact]
    public void RightChain() => CheckChain(_ => false);

    [Fact]
    public void LeftChain() => CheckChain(_ => true);

    [Fact]
    public void ZigzagChain() => CheckChain(d => d % 2 == 0);

    [Fact]
    public void LargeEvenlyFilledTree()
    {
        const int levels = 15;
        var values = Enumerable.Range(0, (1 << levels) - 1).Select(i => (int?)i).ToArray();
        Assert.Equal(levels, MaxDepth.Solve(FromLevels(values)));
    }

    [Fact]
    public void DoesNotChangeTheTree()
    {
        var root = FromLevels(1, 2, 3)!;
        var (left, right) = (root.Left!, root.Right!);
        MaxDepth.Solve(root);
        Assert.Same(left, root.Left);
        Assert.Same(right, root.Right);
        Assert.Equal(new[] { 1, 2, 3 }, new[] { root.Val, left.Val, right.Val });
        Assert.Null(left.Left);
        Assert.Null(left.Right);
        Assert.Null(right.Left);
        Assert.Null(right.Right);
    }

    /// <summary>A short chain with a tight allowance first, so runaway work is reported instead of hanging on the long one.</summary>
    private static void CheckChain(Func<int, bool> childOnLeft)
    {
        foreach (var (length, budget) in new[] { (27, 500), (ChainLength, 3000) })
        {
            var root = Chain(length, d => d, childOnLeft);
            var clock = Stopwatch.StartNew();
            Assert.Equal(length, MaxDepth.Solve(root));
            Assert.True(clock.ElapsedMilliseconds < budget, $"chain of {length} took {clock.ElapsedMilliseconds} ms");
        }
    }
}
