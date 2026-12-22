namespace Drills.Algorithms;

[Trait("Phase", "5")]
public class ShortestPathGridTests
{
    [Theory]
    [InlineData(new[] { "...", ".#.", "..." }, 4)]
    [InlineData(new[] { "." }, 0)]
    [InlineData(new[] { "#" }, -1)]
    [InlineData(new[] { "..", ".." }, 2)]
    [InlineData(new[] { "....." }, 4)]
    [InlineData(new[] { ".", ".", "." }, 2)]
    [InlineData(new[] { ".#." }, -1)]
    [InlineData(new[] { "#.", ".." }, -1)]                  // wall at the start
    [InlineData(new[] { "..", ".#" }, -1)]                  // wall at the finish
    [InlineData(new[] { ".#", "#." }, -1)]                  // no diagonal moves
    [InlineData(new[] { "..#..", "..#..", "..#.." }, -1)]
    [InlineData(new[] { "....", "....", "...." }, 5)]
    [InlineData(new[] { ".....", "####.", ".....", ".####", "....." }, 16)] // doubles back left
    [InlineData(new[] { ".#...", ".#.#.", ".#.#.", ".#.#.", "...#." }, 16)] // has to go up
    [InlineData(new[] { "....#", ".##.#", ".#...", ".###.", "....." }, 8)]  // dead end along the top
    public void Solve_ReturnsFewestMoves(string[] grid, int expected) =>
        Assert.Equal(expected, ShortestPathGrid.Solve(grid));

    [Fact]
    public void Solve_DoesNotMutateInput()
    {
        string[] grid = ["...", ".#.", "..."];
        var copy = (string[])grid.Clone();
        Assert.Equal(4, ShortestPathGrid.Solve(grid));
        Assert.Equal(copy, grid);
    }

    [Fact]
    public void LargeOpenRoom()
    {
        var maze = Maze(500, (_, _) => false);
        Assert.Equal(998, Phase5Run.Timed(() => ShortestPathGrid.Solve(maze)));
    }

    [Fact]
    public void LargeWindingCorridor()
    {
        // Every other row is a wall with one gap, alternately at the right and left ends.
        var maze = Maze(249, (r, c) => r % 2 == 1 && c != (r % 4 == 1 ? 248 : 0));
        Assert.Equal(31_248, Phase5Run.Timed(() => ShortestPathGrid.Solve(maze)));
    }

    [Fact]
    public void LargeRoom_FinishSealedOff()
    {
        var maze = Maze(500, (r, c) => (r == 499 && c == 498) || (r == 498 && c == 499));
        Assert.Equal(-1, Phase5Run.Timed(() => ShortestPathGrid.Solve(maze)));
    }

    private static string[] Maze(int side, Func<int, int, bool> isWall) =>
        Enumerable.Range(0, side)
            .Select(r => new string(Enumerable.Range(0, side).Select(c => isWall(r, c) ? '#' : '.').ToArray()))
            .ToArray();
}
