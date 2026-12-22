namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class SingleNumberTests
{
    private const int Pairs = 50_000;
    private static readonly TimeSpan Quick = TimeSpan.FromSeconds(1.5);

    [Theory]
    [InlineData(new[] { 2, 2, 1 }, 1)]
    [InlineData(new[] { 4, 1, 2, 1, 2 }, 4)]
    [InlineData(new[] { 7 }, 7)]
    [InlineData(new[] { -1, -1, -2 }, -2)]
    [InlineData(new[] { 0, 1, 0 }, 1)]
    [InlineData(new[] { 3, -3, 3, -3, 0 }, 0)]
    [InlineData(new[] { 1, -1, 1 }, -1)]
    [InlineData(new[] { 9, int.MinValue, 9 }, int.MinValue)]
    [InlineData(new[] { int.MaxValue, int.MinValue, int.MaxValue }, int.MinValue)]
    public void Solve_ReturnsTheUnpairedValue(int[] nums, int expected) =>
        Assert.Equal(expected, SingleNumber.Solve(nums));

    [Fact]
    public void DoesNotMutateInput()
    {
        var nums = new[] { 4, 1, 2, 1, 2 };
        Assert.Equal(4, SingleNumber.Solve(nums));
        Assert.Equal(new[] { 4, 1, 2, 1, 2 }, nums);
    }

    [Fact]
    public void LargeInput_IsFast_AndNeedsNoExtraCollection()
    {
        SingleNumber.Solve([1, 2, 1]); // one-off setup costs stay out of the measurement
        var half = Enumerable.Range(0, Pairs).ToArray();
        int[] nums = [.. half, .. half, -5];
        Assert.Equal(-5, GuardedRun.RunLean(() => SingleNumber.Solve(nums), Quick));
    }
}
