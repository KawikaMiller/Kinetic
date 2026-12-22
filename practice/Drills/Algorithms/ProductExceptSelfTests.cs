using System.Diagnostics;

namespace Drills.Algorithms;

[Trait("Phase", "1")]
public class ProductExceptSelfTests
{
    private const int Large = 200_000;
    private const int BudgetMs = 3000;

    [Theory]
    [InlineData(new[] { 1, 2, 3, 4 }, new[] { 24, 12, 8, 6 })]
    [InlineData(new[] { 2, 3 }, new[] { 3, 2 })]
    [InlineData(new[] { 5 }, new[] { 1 })]
    [InlineData(new int[0], new int[0])]
    [InlineData(new[] { -1, 1, 0, -3, 3 }, new[] { 0, 0, 9, 0, 0 })]     // one zero
    [InlineData(new[] { 0, 4 }, new[] { 4, 0 })]                         // zero first
    [InlineData(new[] { 1, 0, 2, 0, 3 }, new[] { 0, 0, 0, 0, 0 })]       // two zeros
    [InlineData(new[] { 0, 0 }, new[] { 0, 0 })]
    [InlineData(new[] { -2, -3, -4 }, new[] { 12, 8, 6 })]
    [InlineData(new[] { 3, 3, 3 }, new[] { 9, 9, 9 })]
    [InlineData(new[] { 46340, 46340, 1 }, new[] { 46340, 46340, 2147395600 })] // near int.MaxValue
    public void Solve_ReturnsProducts(int[] nums, int[] expected) =>
        Assert.Equal(expected, ProductExceptSelf.Solve(nums));

    [Fact]
    public void Solve_DoesNotMutateInput()
    {
        var nums = new[] { 1, 2, 3, 4 };
        Assert.Equal(new[] { 24, 12, 8, 6 }, ProductExceptSelf.Solve(nums));
        Assert.Equal(new[] { 1, 2, 3, 4 }, nums);
    }

    [Fact]
    public void LargeInput_MustNotBeQuadratic()
    {
        var nums = Sparse(1, (0, 2), (100, 3), (Large - 1, -1));
        AssertFast(nums, Sparse(-6, (0, -3), (100, -2), (Large - 1, 6)));
    }

    [Fact]
    public void LargeInput_WithOneZero() =>
        AssertFast(Sparse(1, (7, 0), (8, 5)), Sparse(0, (7, 5)));

    /// <summary>An array of <paramref name="fill"/> with a few other values dotted in.</summary>
    private static int[] Sparse(int fill, params (int Index, int Value)[] specials)
    {
        var result = Enumerable.Repeat(fill, Large).ToArray();
        foreach (var (index, value) in specials) result[index] = value;
        return result;
    }

    private static void AssertFast(int[] nums, int[] expected)
    {
        var clock = Stopwatch.StartNew();
        var actual = ProductExceptSelf.Solve(nums);
        clock.Stop();
        Assert.Equal(expected, actual);
        Assert.True(clock.ElapsedMilliseconds < BudgetMs, $"took {clock.ElapsedMilliseconds} ms");
    }
}
