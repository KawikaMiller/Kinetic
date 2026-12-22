namespace Drills.Algorithms;

[Trait("Phase", "5")]
public class NumberOfIslandsTests
{
    [Theory]
    [InlineData(new[] { "##...", "##...", "..#..", "...##" }, 3)]
    [InlineData(new string[0], 0)]
    [InlineData(new[] { "" }, 0)]                       // a row with no cells
    [InlineData(new[] { "#" }, 1)]
    [InlineData(new[] { "." }, 0)]
    [InlineData(new[] { "...", "..." }, 0)]
    [InlineData(new[] { "###", "###" }, 1)]
    [InlineData(new[] { "#.", ".#" }, 2)]               // corners do not connect
    [InlineData(new[] { ".#", "#." }, 2)]
    [InlineData(new[] { "#.#", ".#.", "#.#" }, 5)]
    [InlineData(new[] { "#.#", "#.#", "###" }, 1)]      // U shape
    [InlineData(new[] { "###", "#.#", "#.#" }, 1)]      // upside-down U
    [InlineData(new[] { "#####", "#...#", "#.#.#", "#...#", "#####" }, 2)]
    [InlineData(new[] { "##.#..###" }, 3)]
    [InlineData(new[] { "#", ".", "#", "#" }, 2)]
    [InlineData(new[] { "#..#", "....", "#..#" }, 4)]   // no wrapping round the edges
    public void Count_ReturnsNumberOfIslands(string[] grid, int expected) =>
        Assert.Equal(expected, NumberOfIslands.Count(grid));

    [Fact]
    public void Count_DoesNotMutateInput()
    {
        string[] grid = ["##...", "##...", "..#..", "...##"];
        var copy = (string[])grid.Clone();
        Assert.Equal(3, NumberOfIslands.Count(grid));
        Assert.Equal(copy, grid);
    }

    [Fact]
    public void LargeMap_BigSquareIslands()
    {
        var map = Map(400, (r, c) => r % 50 != 49 && c % 50 != 49);
        Assert.Equal(64, Phase5Run.Timed(() => NumberOfIslands.Count(map)));
    }

    [Fact]
    public void LargeMap_ManyTinyIslands()
    {
        var map = Map(500, (r, c) => (r + c) % 2 == 0);
        Assert.Equal(125_000, Phase5Run.Timed(() => NumberOfIslands.Count(map)));
    }

    private static string[] Map(int side, Func<int, int, bool> isLand) =>
        Enumerable.Range(0, side)
            .Select(r => new string(Enumerable.Range(0, side).Select(c => isLand(r, c) ? '#' : '.').ToArray()))
            .ToArray();
}
