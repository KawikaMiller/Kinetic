namespace Drills.Algorithms;

[Trait("Phase", "2")]
public class BinarySearchTests
{
    private const int Large = 1 << 20;
    /// <summary>Far more than O(log n) needs on a million elements, far fewer than walking them.</summary>
    private const int MaxReads = 2000;

    [Theory]
    [InlineData(new[] { -1, 0, 3, 5, 9, 12 }, 9, 4)]
    [InlineData(new[] { -1, 0, 3, 5, 9, 12 }, 2, -1)]
    [InlineData(new[] { -1, 0, 3, 5, 9, 12 }, -1, 0)]
    [InlineData(new[] { -1, 0, 3, 5, 9, 12 }, 12, 5)]
    [InlineData(new[] { -1, 0, 3 }, -5, -1)]
    [InlineData(new[] { -1, 0, 3 }, 50, -1)]
    [InlineData(new int[0], 1, -1)]
    [InlineData(new[] { 7 }, 7, 0)]
    [InlineData(new[] { 7 }, 3, -1)]
    [InlineData(new[] { 1, 3 }, 3, 1)]
    [InlineData(new[] { -30, -20, -10, -5 }, -20, 1)]
    [InlineData(new[] { 1, 2, 2, 2, 3 }, 2, 1)]
    [InlineData(new[] { 4, 4, 4, 4, 4, 4 }, 4, 0)]
    [InlineData(new[] { 1, 5, 8, 8 }, 8, 2)]
    public void Solve_ReturnsLowestIndexOrMinusOne(int[] nums, int target, int expected)
    {
        var copy = (int[])nums.Clone();
        Assert.Equal(expected, GuardedRun.Run(() => BinarySearch.Solve(nums, target)));
        Assert.Equal(copy, nums);
    }

    [Fact]
    public void Solve_EveryPositionAndGap()
    {
        for (var length = 0; length <= 8; length++)
        {
            var nums = Enumerable.Range(0, length).Select(i => i * 2).ToArray();
            for (var target = -1; target <= length * 2; target++)
                Assert.Equal(Array.IndexOf(nums, target), GuardedRun.Run(() => BinarySearch.Solve(nums, target)));
        }
    }

    [Theory]
    [InlineData(6, 3)]
    [InlineData((Large - 3) * 2, Large - 3)]
    [InlineData(1_400_000, 700_000)]
    [InlineData(1_400_001, -1)]
    public void Solve_LargeInput_ReadsFewElements(int target, int expected)
    {
        var nums = Enumerable.Range(0, Large).Select(i => i * 2).ToArray();
        Assert.Equal(expected, GuardedRun.Run(() => BinarySearch.Solve(new ReadCountingList(nums, MaxReads), target)));
    }

    [Fact]
    public void Solve_LongRunOfDuplicates_ReadsFewElements()
    {
        var nums = Enumerable.Range(0, Large).Select(i => i < 1000 ? 1 : i < Large - 1000 ? 5 : 9).ToArray();
        Assert.Equal(1000, GuardedRun.Run(() => BinarySearch.Solve(new ReadCountingList(nums, MaxReads), 5)));
    }
}
