namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class EditDistanceTests
{
    [Theory]
    [InlineData("horse", "ros", 3)]
    [InlineData("intention", "execution", 5)]
    [InlineData("kitten", "sitting", 3)]
    [InlineData("", "", 0)]
    [InlineData("", "abc", 3)]
    [InlineData("abc", "", 3)]
    [InlineData("same", "same", 0)]
    [InlineData("a", "b", 1)]
    [InlineData("abc", "yabc", 1)]
    [InlineData("ab", "ba", 2)]
    [InlineData("Abc", "abc", 1)]
    [InlineData("aaaa", "aa", 2)]
    [InlineData("flaw", "lawn", 2)]
    [InlineData("abcdef", "azced", 3)]
    public void Solve_ReturnsFewestEdits(string a, string b, int expected) =>
        Assert.Equal(expected, EditDistance.Solve(a, b));

    [Fact]
    public void TwelveLettersWithNothingInCommon_IsFast() =>
        Assert.Equal(12, Phase6Run.Within(3, () => EditDistance.Solve("abcdefghijkl", "mnopqrstuvwx")));

    [Fact]
    public void LongStringsWithNothingInCommon() =>
        Assert.Equal(1000, Phase6Run.Within(5, () => EditDistance.Solve(new string('a', 1000), new string('b', 1000))));

    [Fact]
    public void LongStringsOnePositionOutOfStep()
    {
        var a = string.Concat(Enumerable.Repeat("ab", 500));
        var b = string.Concat(Enumerable.Repeat("ba", 500));
        Assert.Equal(2, Phase6Run.Within(5, () => EditDistance.Solve(a, b)));
    }
}
