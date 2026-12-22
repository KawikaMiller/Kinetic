namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class JumpGameTests
{
    [Theory]
    [InlineData(new[] { 2, 3, 1, 1, 4 }, true)]
    [InlineData(new[] { 3, 2, 1, 0, 4 }, false)]
    [InlineData(new[] { 0 }, true)]
    [InlineData(new[] { 5 }, true)]
    [InlineData(new[] { 0, 1 }, false)]
    [InlineData(new[] { 1, 0 }, true)]
    [InlineData(new[] { 2, 0, 0 }, true)]
    [InlineData(new[] { 1, 0, 1 }, false)]
    [InlineData(new[] { 5, 0, 0 }, true)]
    [InlineData(new[] { 1, 1, 1, 1 }, true)]
    [InlineData(new[] { 4, 0, 0, 0, 0, 0 }, false)]
    [InlineData(new[] { 2, 5, 0, 0, 0, 0, 0 }, true)]
    [InlineData(new[] { 1, int.MaxValue, 0, 0 }, true)]
    public void Solve_SaysWhetherTheEndIsReachable(int[] nums, bool expected) =>
        Assert.Equal(expected, JumpGame.Solve(nums));

    [Fact]
    public void DoesNotMutateInput()
    {
        var nums = new[] { 2, 3, 1, 1, 4 };
        Assert.True(JumpGame.Solve(nums));
        Assert.Equal(new[] { 2, 3, 1, 1, 4 }, nums);
    }

    [Fact]
    public void EmptyArray_Throws() =>
        Assert.Throws<ArgumentException>(() => JumpGame.Solve([]));

    // Every position but the last leads at most to the second-to-last one, which holds 0.
    [Theory]
    [InlineData(30)]
    [InlineData(100_000)]
    public void DeadEndJustBeforeTheFinish_IsFast(int n)
    {
        var nums = Enumerable.Range(0, n).Select(i => Math.Max(0, n - 2 - i)).ToArray();
        Assert.False(Phase6Run.Within(1.5, () => JumpGame.Solve(nums)));
    }

    [Fact]
    public void LargeInput_OneStepAtATime_IsFast()
    {
        var nums = Enumerable.Repeat(1, 100_000).ToArray();
        Assert.True(Phase6Run.Within(1.5, () => JumpGame.Solve(nums)));
    }
}
