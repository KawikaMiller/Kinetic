namespace Drills.Algorithms;

[Trait("Phase", "5")]
public class ConnectedComponentsTests
{
    // Each expected group is written as a comma-separated string, members ascending.
    [Theory]
    [InlineData(5, new[] { 0, 1, 1, 2, 3, 4 }, new[] { "0,1,2", "3,4" })]
    [InlineData(0, new int[0], new string[0])]
    [InlineData(1, new int[0], new[] { "0" })]
    [InlineData(3, new int[0], new[] { "0", "1", "2" })]
    [InlineData(2, new[] { 1, 1 }, new[] { "0", "1" })]                               // linked to itself
    [InlineData(3, new[] { 0, 1, 1, 0, 0, 1 }, new[] { "0,1", "2" })]                 // repeated links
    [InlineData(4, new[] { 0, 1, 1, 2, 2, 0 }, new[] { "0,1,2", "3" })]               // a loop of cables
    [InlineData(6, new[] { 0, 1, 2, 3, 4, 5, 1, 2 }, new[] { "0,1,2,3", "4,5" })]     // a later link joins two groups
    [InlineData(3, new[] { 0, 1, 0, 2 }, new[] { "0,1,2" })]
    [InlineData(4, new[] { 0, 1, 2, 1, 0, 3 }, new[] { "0,1,2,3" })]
    [InlineData(5, new[] { 4, 0, 3, 4, 2, 1 }, new[] { "0,3,4", "1,2" })]
    public void Find_ReturnsGroups(int n, int[] flatLinks, string[] expected) =>
        Assert.Equal(expected.Order(), Canonical(ConnectedComponents.Find(n, Links(flatLinks))));

    [Theory]
    [InlineData(-1, new int[0])]
    [InlineData(3, new[] { 0, 3 })]
    [InlineData(3, new[] { -1, 0 })]
    [InlineData(3, new[] { 3, 0 })]
    [InlineData(3, new[] { 0, -1 })]
    public void Find_InvalidInput_Throws(int n, int[] flatLinks) =>
        Assert.ThrowsAny<ArgumentException>(() => ConnectedComponents.Find(n, Links(flatLinks)));

    [Fact]
    public void Find_DoesNotMutateInput()
    {
        int[][] links = [[3, 2], [1, 0], [2, 0]];
        Assert.Equal(new[] { "0,1,2,3" }, Canonical(ConnectedComponents.Find(4, links)));
        Assert.Equal(new int[][] { [3, 2], [1, 0], [2, 0] }, links);
    }

    [Fact]
    public void LargeInput_LongChains()
    {
        const int chains = 100, length = 2_000;
        var links = new List<int[]>();
        for (var start = 0; start < chains * length; start += length)
            for (var i = length - 1; i > 0; i--)
                links.Add([start + i, start + i - 1]);

        int[][] input = [.. links];
        var groups = Phase5Run.Timed(() => ConnectedComponents.Find(chains * length, input));

        var sorted = groups.Select(g => g.Order().ToArray()).OrderBy(g => g[0]).ToArray();
        Assert.Equal(chains, sorted.Length);
        for (var g = 0; g < chains; g++)
            Assert.Equal(Enumerable.Range(g * length, length), sorted[g]);
    }

    [Fact]
    public void LargeInput_EveryoneOnOneComputer()
    {
        const int size = 100_000;
        var links = Enumerable.Range(0, size - 1).Select(i => new[] { i, size - 1 }).ToArray();

        var group = Assert.Single(Phase5Run.Timed(() => ConnectedComponents.Find(size, links)));
        Assert.Equal(Enumerable.Range(0, size), group.Order());
    }

    private static int[][] Links(int[] flat) => flat.Chunk(2).ToArray();

    private static IEnumerable<string> Canonical(int[][] groups) =>
        groups.Select(g => string.Join(",", g.Order())).Order();
}
