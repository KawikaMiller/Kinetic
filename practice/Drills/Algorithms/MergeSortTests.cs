namespace Drills.Algorithms;

[Trait("Phase", "2")]
public class MergeSortTests
{
    private const int Large = 20_000;
    /// <summary>About three times what O(n log n) needs here, a small fraction of what O(n^2) needs.</summary>
    private const int MaxComparisons = 1_000_000;

    private static int Ascending(int a, int b) => a.CompareTo(b);

    [Theory]
    [InlineData(new[] { 5, 2, 4, 7, 1, 3, 2, 6 }, new[] { 1, 2, 2, 3, 4, 5, 6, 7 })]
    [InlineData(new int[0], new int[0])]
    [InlineData(new[] { 9 }, new[] { 9 })]
    [InlineData(new[] { 2, 1 }, new[] { 1, 2 })]
    [InlineData(new[] { 3, 1, 2 }, new[] { 1, 2, 3 })]
    [InlineData(new[] { 1, 2, 3, 4, 5 }, new[] { 1, 2, 3, 4, 5 })]
    [InlineData(new[] { 5, 4, 3, 2, 1 }, new[] { 1, 2, 3, 4, 5 })]
    [InlineData(new[] { 7, 7, 7, 7 }, new[] { 7, 7, 7, 7 })]
    [InlineData(new[] { 0, -5, 3, -1, -5 }, new[] { -5, -5, -1, 0, 3 })]
    [InlineData(new[] { 100, 9, 25, 1000, 1 }, new[] { 1, 9, 25, 100, 1000 })]
    public void Solve_SortsWithoutChangingInput(int[] items, int[] expected)
    {
        var copy = (int[])items.Clone();
        Assert.Equal(expected, GuardedRun.Run(() => MergeSort.Solve(items, Ascending)));
        Assert.Equal(copy, items);
    }

    [Fact]
    public void Solve_FollowsTheComparison() =>
        Assert.Equal(new[] { 9, 4, 2 }, GuardedRun.Run(() => MergeSort.Solve(new[] { 2, 9, 4 }, (a, b) => b.CompareTo(a))));

    [Fact]
    public void Solve_TiesKeepOriginalOrder()
    {
        (string Name, int Age)[] people = [("Ana", 30), ("Bo", 25), ("Cy", 30), ("Di", 25), ("Ed", 30)];
        var result = GuardedRun.Run(() => MergeSort.Solve(people, (a, b) => a.Age.CompareTo(b.Age)));
        Assert.Equal(new[] { "Bo", "Di", "Ana", "Cy", "Ed" }, result.Select(p => p.Name));
    }

    [Fact]
    public void Solve_TiesKeepOriginalOrder_ManyItems()
    {
        var items = Enumerable.Range(0, 1000).Select(id => (Id: id, Key: id * 7 % 5)).ToArray();
        var result = GuardedRun.Run(() => MergeSort.Solve(items, (a, b) => a.Key.CompareTo(b.Key)));
        Assert.Equal(items.OrderBy(i => i.Key).ThenBy(i => i.Id), result);
    }

    [Theory]
    [InlineData("scrambled")]
    [InlineData("sorted")]
    [InlineData("reversed")]
    [InlineData("few distinct")]
    public void Solve_LargeInput_StaysWithinComparisonBudget(string shape)
    {
        var items = Enumerable.Range(0, Large).Select(i => shape switch
        {
            "scrambled" => (int)((long)i * 7919 % Large),
            "sorted" => i,
            "reversed" => Large - i,
            _ => i * 31 % 3,
        }).ToArray();
        var comparisons = 0;
        var result = GuardedRun.Run(() => MergeSort.Solve(items, (a, b) =>
        {
            if (++comparisons > MaxComparisons)
                Assert.Fail($"More than {MaxComparisons} comparisons for {Large} items: that is not O(n log n).");
            return a.CompareTo(b);
        }));
        Assert.Equal(items.Order(), result);
    }
}
