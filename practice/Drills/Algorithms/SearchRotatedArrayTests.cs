namespace Drills.Algorithms;

[Trait("Phase", "2")]
public class SearchRotatedArrayTests
{
    private const int Large = 1 << 20;
    private const int MaxReads = 2000;

    /// <summary>The even numbers 0, 2, 4, ... with the first <paramref name="shift"/> of them moved to the back.</summary>
    private static int[] Rotated(int length, int shift) =>
        Enumerable.Range(0, length).Select(i => (i + shift) % length * 2).ToArray();

    [Theory]
    [InlineData(new[] { 4, 5, 6, 7, 0, 1, 2 }, 0, 4)]
    [InlineData(new[] { 4, 5, 6, 7, 0, 1, 2 }, 3, -1)]
    [InlineData(new[] { 4, 5, 6, 7, 0, 1, 2 }, 5, 1)]
    [InlineData(new[] { 4, 5, 6, 7, 0, 1, 2 }, 4, 0)]
    [InlineData(new[] { 4, 5, 6, 7, 0, 1, 2 }, 2, 6)]
    [InlineData(new[] { 1, 3, 5, 7 }, 7, 3)]
    [InlineData(new int[0], 5, -1)]
    [InlineData(new[] { 1 }, 1, 0)]
    [InlineData(new[] { 1 }, 0, -1)]
    [InlineData(new[] { 3, 1 }, 1, 1)]
    [InlineData(new[] { 2, 9, -8, -3, 0 }, -3, 3)]
    public void Solve_ReturnsIndexOrMinusOne(int[] nums, int target, int expected)
    {
        var copy = (int[])nums.Clone();
        Assert.Equal(expected, GuardedRun.Run(() => SearchRotatedArray.Solve(nums, target)));
        Assert.Equal(copy, nums);
    }

    [Fact]
    public void Solve_EveryRotationAndTarget()
    {
        for (var length = 1; length <= 9; length++)
        for (var shift = 0; shift < length; shift++)
        {
            var nums = Rotated(length, shift);
            for (var target = -1; target <= length * 2; target++)
                Assert.Equal(Array.IndexOf(nums, target), GuardedRun.Run(() => SearchRotatedArray.Solve(nums, target)));
        }
    }

    [Theory]
    [InlineData(0, 1_400_000, 700_000)]
    [InlineData(300_000, 20, Large - 300_000 + 10)]
    [InlineData(300_000, 1_000_000, 200_000)]
    [InlineData(Large - 3, 500_000, 250_003)]
    [InlineData(700_000, 700_001, -1)]
    public void Solve_LargeInput_ReadsFewElements(int shift, int target, int expected)
    {
        var nums = new ReadCountingList(Rotated(Large, shift), MaxReads);
        Assert.Equal(expected, GuardedRun.Run(() => SearchRotatedArray.Solve(nums, target)));
    }
}
