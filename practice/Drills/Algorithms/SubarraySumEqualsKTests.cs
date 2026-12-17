namespace Drills.Algorithms;

public class SubarraySumEqualsKTests
{
    [Theory]
    [InlineData(new[] { 1, 1, 1 }, 2, 2)]
    [InlineData(new[] { 1, 2, 3 }, 3, 2)]
    [InlineData(new[] { 1 }, 1, 1)]                          // whole array is the answer
    [InlineData(new[] { 1 }, 2, 0)]                          // no match
    [InlineData(new int[0], 0, 0)]                           // empty input
    [InlineData(new[] { 3 }, 3, 1)]                          // subarray starts at index 0
    [InlineData(new[] { 0, 0, 0 }, 0, 6)]                    // zeros: 3 + 2 + 1
    [InlineData(new[] { 1, -1, 0 }, 0, 3)]                   // [1,-1], [0], [1,-1,0]
    [InlineData(new[] { -1, -1, 1 }, 0, 1)]                  // only [-1,1]
    [InlineData(new[] { 1, 2, -3, 3 }, -3, 1)]               // negative k
    [InlineData(new[] { 3, 4, 7, 2, -3, 1, 4, 2 }, 7, 4)]   // mixed signs
    public void CountsSubarrays(int[] nums, int k, int expected) =>
        Assert.Equal(expected, SubarraySumEqualsK.Solve(nums, k));

    [Fact]
    public void DoesNotMutateInput()
    {
        var nums = new[] { 1, 2, 3 };
        SubarraySumEqualsK.Solve(nums, 3);
        Assert.Equal(new[] { 1, 2, 3 }, nums);
    }

    [Fact]
    public void LargeInput_MustBeLinear()
    {
        var nums = Enumerable.Repeat(1, 200_000).ToArray();
        Assert.Equal(200_000, SubarraySumEqualsK.Solve(nums, 1));
        Assert.Equal(199_999, SubarraySumEqualsK.Solve(nums, 2));
    }
}
