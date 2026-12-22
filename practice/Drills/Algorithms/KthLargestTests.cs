using System.Diagnostics;

namespace Drills.Algorithms;

[Trait("Phase", "4")]
public class KthLargestTests
{
    private const int Min = int.MinValue;
    private const int Max = int.MaxValue;
    private const int Large = 200_000;
    private const int Huge = 1_000_000;

    [Theory]
    [InlineData(new[] { 3, 2, 1, 5, 6, 4 }, 2, 5)]
    [InlineData(new[] { 3, 2, 3, 1, 2, 4, 5, 5, 6 }, 4, 4)] // repeats each count
    [InlineData(new[] { 7 }, 1, 7)]
    [InlineData(new[] { 2, 9, 4 }, 1, 9)]
    [InlineData(new[] { 2, 9, 4 }, 3, 2)]
    [InlineData(new[] { 4, 4, 4 }, 2, 4)]
    [InlineData(new[] { -5, -1, -3 }, 2, -3)]
    [InlineData(new[] { 10, 9, 2, 100, 25 }, 2, 25)]
    [InlineData(new[] { Min, Max, 0 }, 1, Max)]
    [InlineData(new[] { Max, 0, Min }, 3, Min)]
    [InlineData(new[] { 1, Max, Min, -1, 0 }, 3, 0)]
    public void Solve_ReturnsKthLargest(int[] nums, int k, int expected)
    {
        var copy = (int[])nums.Clone();
        Assert.Equal(expected, KthLargest.Solve(nums, k));
        Assert.Equal(copy, nums);
    }

    [Fact]
    public void EveryKOfAMixedList()
    {
        int[] nums = [4, -2, 9, 4, 0, 9, 1, -2, 7];
        int[] fromLargest = [9, 9, 7, 4, 4, 1, 0, -2, -2];
        for (var k = 1; k <= nums.Length; k++)
            Assert.Equal(fromLargest[k - 1], KthLargest.Solve((int[])nums.Clone(), k));
    }

    [Theory]
    [InlineData(new[] { 1, 2, 3 }, 0)]
    [InlineData(new[] { 1, 2, 3 }, -1)]
    [InlineData(new[] { 1, 2, 3 }, 4)]
    [InlineData(new int[0], 1)]
    public void KOutOfRange_Throws(int[] nums, int k) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => KthLargest.Solve(nums, k));

    private static void CheckLarge(int count, Func<int, int> valueAt, int k, int expected)
    {
        var nums = Enumerable.Range(0, count).Select(valueAt).ToArray();
        var clock = Stopwatch.StartNew();
        Assert.Equal(expected, KthLargest.Solve(nums, k));
        Assert.True(clock.ElapsedMilliseconds < 3000, $"took {clock.ElapsedMilliseconds} ms");
    }

    // 7919 shares no factor with 1,000,000, so this is every number from 0 to 999,999 once, out of order.
    // The product needs a long: it passes int.MaxValue.
    [Fact]
    public void HugeShuffled() => CheckLarge(Huge, i => (int)(i * 7919L % Huge), Huge / 2, Huge / 2);

    [Fact]
    public void LargeAlreadyRising() => CheckLarge(Large, i => i, Large / 2, Large / 2);

    [Fact]
    public void LargeAlreadyFalling() => CheckLarge(Large, i => Large - 1 - i, Large / 2, Large / 2);

    // 200 copies of each of 0..999, so positions 801 to 1,000 all hold 995.
    [Fact]
    public void LargeWithManyRepeats() => CheckLarge(Large, i => i % 1000, 1000, 995);
}
