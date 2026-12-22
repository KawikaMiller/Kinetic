namespace Drills.Algorithms;

[Trait("Phase", "2")]
public class MinEatingSpeedTests
{
    private const int Large = 10_000;
    private const int HugePile = 1_000_000_000;
    /// <summary>Room for about five hundred passes over the piles, far fewer than one per speed.</summary>
    private const int MaxReads = Large * 500;

    [Theory]
    [InlineData(new[] { 3, 6, 7, 11 }, 8, 4)]
    [InlineData(new[] { 30, 11, 23, 4, 20 }, 5, 30)]
    [InlineData(new[] { 30, 11, 23, 4, 20 }, 6, 23)]
    [InlineData(new[] { 10 }, 3, 4)]
    [InlineData(new[] { 10 }, 1, 10)]
    [InlineData(new[] { 12 }, 4, 3)]
    [InlineData(new[] { 3, 3, 3 }, 100, 1)]
    [InlineData(new[] { 2, 5, 3 }, 10, 1)]
    [InlineData(new[] { 2, 5, 3 }, 9, 2)]
    [InlineData(new[] { 8, 8, 8 }, 6, 4)]
    [InlineData(new[] { 1, 1, 1, 1 }, 4, 1)]
    public void Solve_ReturnsSmallestSpeed(int[] piles, int hours, int expected)
    {
        var copy = (int[])piles.Clone();
        Assert.Equal(expected, GuardedRun.Run(() => MinEatingSpeed.Solve(piles, hours)));
        Assert.Equal(copy, piles);
    }

    [Theory]
    [InlineData(new[] { 1, 2, 3 }, 2)]
    [InlineData(new int[0], 5)]
    public void Solve_InvalidInput_Throws(int[] piles, int hours) =>
        Assert.ThrowsAny<ArgumentException>(() => GuardedRun.Run(() => MinEatingSpeed.Solve(piles, hours)));

    // The last row needs more than 32 bits to count the hours at slow speeds.
    [Theory]
    [InlineData(5000, Large * 5, 1000)]
    [InlineData(HugePile, Large * 2, HugePile / 2)]
    [InlineData(HugePile, Large, HugePile)]
    [InlineData(HugePile, 2_000_000_000, 5000)]
    public void Solve_LargeInput_ReadsFewElements(int pileSize, int hours, int expected)
    {
        var piles = new ReadCountingList(Enumerable.Repeat(pileSize, Large).ToArray(), MaxReads);
        Assert.Equal(expected, GuardedRun.Run(() => MinEatingSpeed.Solve(piles, hours)));
    }

    [Fact]
    public void Solve_OneEnormousPileAmongTinyOnes_ReadsFewElements()
    {
        var sizes = Enumerable.Repeat(1, Large).ToArray();
        sizes[0] = HugePile;
        var piles = new ReadCountingList(sizes, MaxReads);
        Assert.Equal(HugePile / 2, GuardedRun.Run(() => MinEatingSpeed.Solve(piles, Large + 1)));
    }
}
