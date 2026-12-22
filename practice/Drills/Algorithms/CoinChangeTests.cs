namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class CoinChangeTests
{
    [Theory]
    [InlineData(new[] { 1, 2, 5 }, 11, 3)]
    [InlineData(new[] { 2 }, 3, -1)]
    [InlineData(new[] { 1 }, 0, 0)]
    [InlineData(new int[0], 0, 0)]
    [InlineData(new int[0], 7, -1)]
    [InlineData(new[] { 1 }, 2, 2)]
    [InlineData(new[] { 5 }, 3, -1)]
    [InlineData(new[] { 2, 4 }, 7, -1)]
    [InlineData(new[] { 1, 3, 4 }, 6, 2)]
    [InlineData(new[] { 9, 6, 5, 1 }, 11, 2)]
    [InlineData(new[] { 2, 5, 10, 1 }, 27, 4)]
    [InlineData(new[] { 2, 2, 3 }, 4, 2)]
    [InlineData(new[] { 3, 7 }, 5, -1)]
    [InlineData(new[] { int.MaxValue }, 2, -1)]
    [InlineData(new[] { int.MaxValue, 2 }, 4, 2)]
    public void Solve_ReturnsFewestCoins(int[] coins, int amount, int expected) =>
        Assert.Equal(expected, CoinChange.Solve(coins, amount));

    [Fact]
    public void DoesNotMutateInput()
    {
        var coins = new[] { 5, 1, 2 };
        Assert.Equal(3, CoinChange.Solve(coins, 11));
        Assert.Equal(new[] { 5, 1, 2 }, coins);
    }

    [Theory]
    [InlineData(new[] { 1, 2 }, -1)]
    [InlineData(new[] { 0, 1 }, 3)]
    [InlineData(new[] { -2, 1 }, 3)]
    [InlineData(new[] { 0 }, 0)]
    public void InvalidInput_Throws(int[] coins, int amount) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => CoinChange.Solve(coins, amount));

    [Fact]
    public void ModestAmount_IsFast() =>
        Assert.Equal(8, GuardedRun.Run(() => CoinChange.Solve([1, 2, 5], 36)));

    [Fact]
    public void LargeAmount_IsFast() =>
        Assert.Equal(400, GuardedRun.Run(() => CoinChange.Solve([1, 2, 5], 2000)));

    [Fact]
    public void LargeAmount_ManyCoins_Impossible()
    {
        var coins = Enumerable.Range(1, 100).Select(i => 2 * i).ToArray();
        Assert.Equal(-1, GuardedRun.Run(() => CoinChange.Solve(coins, 1999)));
    }
}
