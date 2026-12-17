namespace Drills.Algorithms;

public class DailyTemperaturesTests
{
    [Theory]
    [InlineData(new[] { 73, 74, 75, 71, 69, 72, 76, 73 }, new[] { 1, 1, 4, 2, 1, 1, 0, 0 })]
    [InlineData(new[] { 30, 40, 50, 60 }, new[] { 1, 1, 1, 0 })]
    [InlineData(new[] { 30, 60, 90 }, new[] { 1, 1, 0 })]
    [InlineData(new[] { 90, 80, 70 }, new[] { 0, 0, 0 })]
    [InlineData(new[] { 50, 50, 50 }, new[] { 0, 0, 0 })]        // equal is not warmer
    [InlineData(new[] { 50, 50, 60 }, new[] { 2, 1, 0 })]        // both 50s resolve on the 60
    [InlineData(new[] { 60, 50, 60 }, new[] { 0, 1, 0 })]        // 60 is not warmer than 60
    [InlineData(new[] { 70, 60, 50, 80 }, new[] { 3, 2, 1, 0 })] // one day resolves several
    [InlineData(new[] { 55 }, new[] { 0 })]
    [InlineData(new int[0], new int[0])]
    [InlineData(new[] { -10, -20, -5 }, new[] { 2, 1, 0 })]      // negatives
    public void Solve_ReturnsDaysUntilWarmer(int[] temps, int[] expected) =>
        Assert.Equal(expected, DailyTemperatures.Solve(temps));

    [Fact]
    public void Solve_DoesNotMutateInput()
    {
        var temps = new[] { 73, 74, 75, 71, 69, 72, 76, 73 };
        var copy = (int[])temps.Clone();
        DailyTemperatures.Solve(temps);
        Assert.Equal(copy, temps);
    }

    [Fact]
    public void LargeInput_Descending_IsFast()
    {
        // Never resolves until the end: stresses a lazy O(n^2) scan.
        var temps = Enumerable.Range(0, 200_000).Select(i => 200_000 - i).ToArray();
        var result = DailyTemperatures.Solve(temps);
        Assert.All(result, d => Assert.Equal(0, d));
    }

    [Fact]
    public void LargeInput_Ascending_IsFast()
    {
        var temps = Enumerable.Range(0, 200_000).ToArray();
        var result = DailyTemperatures.Solve(temps);
        Assert.Equal(0, result[^1]);
        Assert.All(result.Take(result.Length - 1), d => Assert.Equal(1, d));
    }

    [Fact]
    public void LargeInput_ValleyThenPeak_ResolvesWholeStackAtOnce()
    {
        // 100k descending, then one hotter day: every earlier day resolves on the last day.
        var temps = Enumerable.Range(0, 100_000).Select(i => 200_000 - i)
            .Append(300_000).ToArray();
        var result = DailyTemperatures.Solve(temps);
        for (var i = 0; i < 100_000; i++)
            Assert.Equal(100_000 - i, result[i]);
        Assert.Equal(0, result[^1]);
    }
}
