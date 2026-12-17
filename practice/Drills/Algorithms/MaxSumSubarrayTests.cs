namespace Drills.Algorithms;

public class MaxSumSubarrayTests
{
    [Theory]
    [InlineData(new[] { 1, 2, 3, 4, 5 }, 2, 9)]
    [InlineData(new[] { 2, 1, 5, 1, 3, 2 }, 3, 9)]
    [InlineData(new[] { 3, -5, 9, 2 }, 1, 9)]        // k = 1
    [InlineData(new[] { 4, -1, 2 }, 3, 5)]           // k == length
    [InlineData(new[] { -1, -2, -3, -4 }, 2, -3)]    // all negative
    [InlineData(new[] { 5, -10, 6, 7, -1 }, 2, 13)]  // best window in the middle
    [InlineData(new[] { 9, 1, 1, 1 }, 2, 10)]        // best window at the start
    [InlineData(new[] { 1, 1, 1, 9 }, 2, 10)]        // best window at the end
    public void ReturnsMaxWindowSum(int[] nums, int k, int expected) =>
        Assert.Equal(expected, MaxSumSubarray.Solve(nums, k));

    [Theory]
    [InlineData(new[] { 1, 2, 3 }, 0)]
    [InlineData(new[] { 1, 2, 3 }, -1)]
    [InlineData(new[] { 1, 2, 3 }, 4)]
    [InlineData(new int[0], 1)]
    public void InvalidK_Throws(int[] nums, int k) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => MaxSumSubarray.Solve(nums, k));

    [Fact]
    public void LargeInput_MustNotBeQuadratic()
    {
        var nums = Enumerable.Repeat(1, 1_000_000).ToArray();
        Assert.Equal(500_000, MaxSumSubarray.Solve(nums, 500_000));
    }
}
