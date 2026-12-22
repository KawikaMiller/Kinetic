namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class HouseRobberTests
{
    [Theory]
    [InlineData(new[] { 1, 2, 3, 1 }, 4L)]
    [InlineData(new[] { 2, 7, 9, 3, 1 }, 12L)]
    [InlineData(new int[0], 0L)]
    [InlineData(new[] { 5 }, 5L)]
    [InlineData(new[] { 2, 1 }, 2L)]
    [InlineData(new[] { 1, 2 }, 2L)]
    [InlineData(new[] { 0, 0, 0 }, 0L)]
    [InlineData(new[] { 2, 1, 1, 2 }, 4L)]
    [InlineData(new[] { 5, 5, 5, 5 }, 10L)]
    [InlineData(new[] { 1, 3, 1 }, 3L)]
    [InlineData(new[] { 2, 3, 2 }, 4L)]
    [InlineData(new[] { 4, 1, 1, 9, 1 }, 13L)]
    public void Solve_ReturnsLargestTotal(int[] nums, long expected) =>
        Assert.Equal(expected, HouseRobber.Solve(nums));

    [Fact]
    public void DoesNotMutateInput()
    {
        var nums = new[] { 2, 7, 9, 3, 1 };
        Assert.Equal(12L, HouseRobber.Solve(nums));
        Assert.Equal(new[] { 2, 7, 9, 3, 1 }, nums);
    }

    [Fact]
    public void NegativeAmount_Throws() =>
        Assert.Throws<ArgumentOutOfRangeException>(() => HouseRobber.Solve([3, -1, 4]));

    [Fact]
    public void FortyHouses_IsFast()
    {
        var nums = Enumerable.Repeat(10, 40).ToArray();
        Assert.Equal(200L, GuardedRun.Run(() => HouseRobber.Solve(nums)));
    }

    [Fact]
    public void LargeTotal_NeedsMoreThan32Bits()
    {
        var nums = Enumerable.Repeat(1_000_000_000, 2000).ToArray();
        Assert.Equal(1_000_000_000_000L, GuardedRun.Run(() => HouseRobber.Solve(nums)));
    }

    [Fact]
    public void LongRisingRow()
    {
        var nums = Enumerable.Range(0, 2000).ToArray();
        Assert.Equal(1_000_000L, GuardedRun.Run(() => HouseRobber.Solve(nums)));
    }
}
