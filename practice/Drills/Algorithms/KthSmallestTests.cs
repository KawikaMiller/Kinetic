namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class KthSmallestTests
{
    private const int Large = 100_000;
    private const int Half = Large / 2;
    private const int Stride = 7919; // coprime with Large: visits every value once, out of order
    private const int AllocationAllowance = 10_000; // bytes; far less than a copy of the input

    [Theory]
    [InlineData(new[] { 3, 2, 1, 5, 6, 4 }, 2, 2)]
    [InlineData(new[] { 3, 2, 3, 1, 2, 4, 5, 5, 6 }, 4, 3)]
    [InlineData(new[] { 1 }, 1, 1)]
    [InlineData(new[] { 2, 1 }, 1, 1)]
    [InlineData(new[] { 2, 1 }, 2, 2)]
    [InlineData(new[] { 7, 7, 7 }, 2, 7)]
    [InlineData(new[] { -5, 3, -10, 0 }, 1, -10)]
    [InlineData(new[] { -5, 3, -10, 0 }, 4, 3)]
    [InlineData(new[] { int.MaxValue, 0, int.MinValue }, 1, int.MinValue)]
    public void Solve_ReturnsKthSmallest(int[] nums, int k, int expected) =>
        Assert.Equal(expected, KthSmallest.Solve(nums, k));

    [Fact]
    public void KeepsTheSameValuesInTheArray()
    {
        var nums = new[] { 9, 4, 4, -2, 7, 0, 9 };
        Assert.Equal(7, KthSmallest.Solve(nums, 5));
        Assert.Equal(new[] { -2, 0, 4, 4, 7, 9, 9 }, nums.Order().ToArray());
    }

    [Theory]
    [InlineData(new[] { 1, 2, 3 }, 0)]
    [InlineData(new[] { 1, 2, 3 }, -1)]
    [InlineData(new[] { 1, 2, 3 }, 4)]
    [InlineData(new int[0], 1)]
    public void KOutOfRange_Throws(int[] nums, int k) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => KthSmallest.Solve(nums, k));

    [Theory]
    [InlineData("shuffled", Half - 1)]
    [InlineData("all equal", 4)]
    [InlineData("reversed", Half - 1)]
    [InlineData("sorted", Half - 1)]
    [InlineData("three values", 1)]
    public void LargeInput_IsFast(string shape, int expected)
    {
        var nums = Build(shape);
        Assert.Equal(expected, Phase6Run.Within(1.5, () => KthSmallest.Solve(nums, Half)));
    }

    [Fact]
    public void LargeInput_DoesNotCopyTheArray()
    {
        KthSmallest.Solve([3, 1, 2], 2); // one-off setup costs stay out of the measurement
        var nums = Build("shuffled");
        var (result, allocated) = Phase6Run.Measured(1.5, () => KthSmallest.Solve(nums, Half));
        Assert.Equal(Half - 1, result);
        Assert.True(allocated < AllocationAllowance, $"Allocated {allocated:N0} bytes; extra space must not grow with the input.");
    }

    private static int[] Build(string shape) =>
        Enumerable.Range(0, Large).Select(i => shape switch
        {
            "shuffled" => (int)((long)i * Stride % Large),
            "sorted" => i,
            "reversed" => Large - 1 - i,
            "all equal" => 4,
            _ => i % 3,
        }).ToArray();
}
