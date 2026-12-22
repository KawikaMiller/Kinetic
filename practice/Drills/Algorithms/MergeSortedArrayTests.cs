using System.Diagnostics;

namespace Drills.Algorithms;

[Trait("Phase", "1")]
public class MergeSortedArrayTests
{
    private const int Large = 600_000;
    /// <summary>Far less than a copy of either array, which would be millions of bytes.</summary>
    private const int MaxAllocatedBytes = 100_000;
    private const int BudgetMs = 3000;

    [Theory]
    [InlineData(new[] { 1, 2, 3, 0, 0, 0 }, 3, new[] { 2, 5, 6 }, new[] { 1, 2, 2, 3, 5, 6 })]
    [InlineData(new[] { 0 }, 0, new[] { 1 }, new[] { 1 })]                       // nums1 has no values
    [InlineData(new[] { 1 }, 1, new int[0], new[] { 1 })]                        // nums2 is empty
    [InlineData(new int[0], 0, new int[0], new int[0])]
    [InlineData(new[] { 4, 5, 6, 0, 0, 0 }, 3, new[] { 1, 2, 3 }, new[] { 1, 2, 3, 4, 5, 6 })]
    [InlineData(new[] { 1, 2, 3, 0, 0, 0 }, 3, new[] { 4, 5, 6 }, new[] { 1, 2, 3, 4, 5, 6 })]
    [InlineData(new[] { 2, 2, 2, 0, 0 }, 3, new[] { 2, 2 }, new[] { 2, 2, 2, 2, 2 })]
    [InlineData(new[] { -3, 0, 0, 0, 0, 0 }, 3, new[] { -2, 0, 7 }, new[] { -3, -2, 0, 0, 0, 7 })]
    [InlineData(new[] { 1, 3, 99, 99 }, 2, new[] { 2, 4 }, new[] { 1, 2, 3, 4 })] // slots hold anything
    [InlineData(new[] { 5, 0, 0, 0, 0 }, 1, new[] { 1, 4, 6, 8 }, new[] { 1, 4, 5, 6, 8 })]
    [InlineData(new[] { int.MaxValue, 0 }, 1, new[] { int.MinValue }, new[] { int.MinValue, int.MaxValue })]
    public void Merge_FillsNums1(int[] nums1, int m, int[] nums2, int[] expected)
    {
        // xUnit can reuse attribute arrays, so work on copies.
        var target = (int[])nums1.Clone();
        var source = (int[])nums2.Clone();

        MergeSortedArray.Merge(target, m, source, source.Length);

        Assert.Equal(expected, target);
        Assert.Equal(nums2, source);
    }

    [Fact]
    public void Large_AllOfNums2GoesFirst() =>
        AssertFast(i => Large + i, i => i);

    [Fact]
    public void Large_ValuesAlternate() =>
        AssertFast(i => 2 * i, i => 2 * i + 1);

    /// <summary>Both large cases are built so that the merged result is 0, 1, 2, ...</summary>
    private static void AssertFast(Func<int, int> first, Func<int, int> second)
    {
        var nums1 = new int[2 * Large];
        for (var i = 0; i < Large; i++) nums1[i] = first(i);
        var nums2 = Enumerable.Range(0, Large).Select(second).ToArray();
        var original2 = (int[])nums2.Clone();

        var allocatedBefore = GC.GetAllocatedBytesForCurrentThread();
        var clock = Stopwatch.StartNew();
        MergeSortedArray.Merge(nums1, Large, nums2, Large);
        clock.Stop();
        var allocated = GC.GetAllocatedBytesForCurrentThread() - allocatedBefore;

        Assert.Equal(Enumerable.Range(0, 2 * Large), nums1);
        Assert.Equal(original2, nums2);
        Assert.True(clock.ElapsedMilliseconds < BudgetMs, $"took {clock.ElapsedMilliseconds} ms");
        Assert.True(allocated < MaxAllocatedBytes, $"allocated {allocated} bytes: the merge should need O(1) extra space");
    }
}
