namespace Drills.Algorithms;

using static Drills.BinaryTreeFixtures;

[Trait("Phase", "4")]
public class LevelOrderTests
{
    private const int ChainLength = 5_000;

    private static void Check(TreeNode? root, params int[][] expected) =>
        Assert.Equal(expected, LevelOrder.Solve(root).Select(level => level.ToArray()).ToArray());

    [Fact]
    public void Basic() => Check(FromLevels(3, 9, 20, null, null, 15, 7), [3], [9, 20], [15, 7]);

    [Fact]
    public void EmptyTree() => Check(null);

    [Fact]
    public void OnlyRoot() => Check(FromLevels(1), [1]);

    [Fact]
    public void FullTree() => Check(FromLevels(1, 2, 3, 4, 5, 6, 7), [1], [2, 3], [4, 5, 6, 7]);

    [Fact]
    public void CousinsShareALevel() => Check(FromLevels(1, 2, 3, null, 4, 5), [1], [2, 3], [4, 5]);

    [Fact]
    public void GapsInsideALevel() => Check(FromLevels(1, 2, 3, 4, null, null, 5), [1], [2, 3], [4, 5]);

    [Fact]
    public void OneSideMuchDeeper() => Check(FromLevels(1, 2, 3, 4, null, null, null, 5), [1], [2, 3], [4], [5]);

    [Fact]
    public void OrderIsByPositionNotValue() => Check(FromLevels(5, 9, 1, 8, 2, 7, 3), [5], [9, 1], [8, 2, 7, 3]);

    [Fact]
    public void DuplicateValues() => Check(FromLevels(2, 2, 2, 2, null, 2), [2], [2, 2], [2, 2]);

    [Fact]
    public void ZeroAndNegativeValues() => Check(FromLevels(0, -1, -2, null, -3), [0], [-1, -2], [-3]);

    [Fact]
    public void DoesNotChangeTheTree()
    {
        var root = FromLevels(1, 2, 3)!;
        var (left, right) = (root.Left!, root.Right!);
        LevelOrder.Solve(root);
        Assert.Same(left, root.Left);
        Assert.Same(right, root.Right);
        Assert.Equal(new[] { 1, 2, 3 }, new[] { root.Val, left.Val, right.Val });
        Assert.Null(left.Left);
        Assert.Null(left.Right);
        Assert.Null(right.Left);
        Assert.Null(right.Right);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void LongChain(bool leftward) =>
        Check(Chain(ChainLength, d => d, _ => leftward), Enumerable.Range(0, ChainLength).Select(i => new[] { i }).ToArray());

    [Fact]
    public void LargeEvenlyFilledTree()
    {
        const int levels = 15;
        var values = Enumerable.Range(1, (1 << levels) - 1).Select(i => (int?)i).ToArray();
        // numbered top to bottom, so level d holds 2^d .. 2^(d+1) - 1
        var expected = Enumerable.Range(0, levels).Select(d => Enumerable.Range(1 << d, 1 << d).ToArray()).ToArray();
        Check(FromLevels(values), expected);
    }
}
