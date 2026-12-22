namespace Drills.Algorithms;

[Trait("Phase", "5")]
public class SubsetsPermutationsTests
{
    // Each expected result is written as a comma-separated string.
    [Theory]
    [InlineData(new[] { 1, 2, 3 }, new[] { "", "1", "2", "3", "1,2", "1,3", "2,3", "1,2,3" })]
    [InlineData(new int[0], new[] { "" })]
    [InlineData(new[] { 7 }, new[] { "", "7" })]
    [InlineData(new[] { 0, -5, 4 }, new[] { "", "0", "-5", "4", "-5,0", "0,4", "-5,4", "-5,0,4" })]
    public void Subsets_ReturnsEverySelection(int[] nums, string[] expected) =>
        Assert.Equal(expected.Order(StringComparer.Ordinal), Selections(SubsetsPermutations.Subsets(nums)));

    [Theory]
    [InlineData(new[] { 1, 2, 3 }, new[] { "1,2,3", "1,3,2", "2,1,3", "2,3,1", "3,1,2", "3,2,1" })]
    [InlineData(new int[0], new[] { "" })]
    [InlineData(new[] { 7 }, new[] { "7" })]
    [InlineData(new[] { 2, 1 }, new[] { "1,2", "2,1" })]
    [InlineData(new[] { 0, -5, 4 }, new[] { "0,-5,4", "0,4,-5", "-5,0,4", "-5,4,0", "4,0,-5", "4,-5,0" })]
    public void Permutations_ReturnsEveryRow(int[] nums, string[] expected) =>
        Assert.Equal(expected.Order(StringComparer.Ordinal), Rows(SubsetsPermutations.Permutations(nums)));

    [Fact]
    public void Subsets_DoesNotMutateInput()
    {
        int[] nums = [3, 1, 2];
        SubsetsPermutations.Subsets(nums);
        Assert.Equal(new[] { 3, 1, 2 }, nums);
    }

    [Fact]
    public void Permutations_DoesNotMutateInput()
    {
        int[] nums = [3, 1, 2];
        SubsetsPermutations.Permutations(nums);
        Assert.Equal(new[] { 3, 1, 2 }, nums);
    }

    [Fact]
    public void Subsets_ResultsAreNewArrays() => AssertFreshResults(SubsetsPermutations.Subsets);

    [Fact]
    public void Permutations_ResultsAreNewArrays() => AssertFreshResults(SubsetsPermutations.Permutations);

    [Fact]
    public void Permutations_OfOneNumber_IsANewArray() => AssertFreshResults(SubsetsPermutations.Permutations, 7);

    private static void AssertFreshResults(Func<int[], int[][]> method, params int[] input)
    {
        int[] nums = input.Length > 0 ? [.. input] : [1, 2, 3];
        int[] original = [.. nums];
        var first = method(nums);
        var expected = Rows(first);

        Assert.All(first, r => Assert.NotSame(nums, r));
        Assert.Equal(first.Length, first.Distinct(ReferenceEqualityComparer.Instance).Count());
        foreach (var row in first) Array.Fill(row, 99);
        Assert.Equal(original, nums);
        Assert.Equal(expected, Rows(method(nums)));
    }

    [Fact]
    public void CanBeCalledAgain()
    {
        SubsetsPermutations.Subsets([1, 2, 3]);
        SubsetsPermutations.Permutations([1, 2, 3]);
        Assert.Equal(new[] { "", "4", "4,5", "5" }, Selections(SubsetsPermutations.Subsets([4, 5])));
        Assert.Equal(new[] { "4,5", "5,4" }, Rows(SubsetsPermutations.Permutations([4, 5])));
    }

    [Fact]
    public void Subsets_SixteenNumbers()
    {
        var nums = Spread(16);
        var input = Spread(16);
        var results = Phase5Run.Timed(() => SubsetsPermutations.Subsets(input));

        Assert.Equal(1 << 16, results.Length);
        var allowed = nums.ToHashSet();
        Assert.All(results, r => Assert.True(r.Distinct().Count() == r.Length && r.All(allowed.Contains)));
        Assert.Equal(results.Length, Selections(results).Distinct().Count());
    }

    [Fact]
    public void Permutations_EightNumbers()
    {
        var nums = Spread(8);
        var input = Spread(8);
        var results = Phase5Run.Timed(() => SubsetsPermutations.Permutations(input));

        Assert.Equal(40_320, results.Length);
        Assert.All(results, r => Assert.Equal(nums, r.Order()));
        Assert.Equal(results.Length, Rows(results).Distinct().Count());
    }

    private static int[] Spread(int n) => Enumerable.Range(0, n).Select(i => i * 3 - 10).ToArray();

    private static string[] Selections(int[][] results) =>
        results.Select(r => string.Join(",", r.Order())).Order(StringComparer.Ordinal).ToArray();

    private static string[] Rows(int[][] results) =>
        results.Select(r => string.Join(",", r)).Order(StringComparer.Ordinal).ToArray();
}
