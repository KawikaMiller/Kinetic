namespace Drills.Algorithms;

using static BinaryTreeFixtures;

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
    public void RightChain() =>
        Assert.Equal(ChainLength, MaxDepth.Solve(Chain(ChainLength, d => d, _ => false)));

    [Fact]
    public void LeftChain() =>
        Assert.Equal(ChainLength, MaxDepth.Solve(Chain(ChainLength, d => d, _ => true)));

    [Fact]
    public void ZigzagChain() =>
        Assert.Equal(ChainLength, MaxDepth.Solve(Chain(ChainLength, d => d, d => d % 2 == 0)));

    [Fact]
    public void LargeEvenlyFilledTree()
    {
        var levels = Enumerable.Range(0, 200_000).Select(i => (int?)i).ToArray();
        Assert.Equal(18, MaxDepth.Solve(FromLevels(levels)));
    }
}
