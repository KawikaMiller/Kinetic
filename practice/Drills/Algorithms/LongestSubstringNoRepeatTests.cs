using System.Diagnostics;

namespace Drills.Algorithms;

[Trait("Phase", "1")]
public class LongestSubstringNoRepeatTests
{
    private const int Large = 200_000;
    private const int Distinct = 50_000;
    private const int BudgetMs = 3000;

    [Theory]
    [InlineData("abcabcbb", 3)]
    [InlineData("bbbbb", 1)]
    [InlineData("pwwkew", 3)]     // a substring cannot skip characters
    [InlineData("", 0)]
    [InlineData("x", 1)]
    [InlineData("abcdef", 6)]
    [InlineData("dvdf", 3)]       // a repeat that is not at the edge
    [InlineData("abba", 2)]       // an old repeat met again later
    [InlineData("tmmzuxt", 5)]    // longest run is at the end
    [InlineData("aabcdef", 6)]
    [InlineData("a b!a", 4)]      // spaces and punctuation count
    [InlineData(" ", 1)]
    [InlineData("aAbB", 4)]       // upper and lower case differ
    [InlineData("1231245", 5)]
    [InlineData("ñandúñ", 5)]      // letters outside plain English
    public void Solve_ReturnsLength(string s, int expected) =>
        Assert.Equal(expected, LongestSubstringNoRepeat.Solve(s));

    [Fact]
    public void Large_ShortPatternRepeated() =>
        AssertFast(string.Concat(Enumerable.Repeat("abcdefghij", Large / 10)), 10);

    [Fact]
    public void Large_VeryLongAnswer_MustStillBeFast()
    {
        var chars = Enumerable.Range(0, Large).Select(i => (char)(0x100 + i % Distinct)).ToArray();
        AssertFast(new string(chars), Distinct);
    }

    private static void AssertFast(string s, int expected)
    {
        var clock = Stopwatch.StartNew();
        var actual = LongestSubstringNoRepeat.Solve(s);
        clock.Stop();
        Assert.Equal(expected, actual);
        Assert.True(clock.ElapsedMilliseconds < BudgetMs, $"took {clock.ElapsedMilliseconds} ms");
    }
}
