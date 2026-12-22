using System.Diagnostics;

namespace Drills.Systems;

[Trait("Phase", "7")]
public class RecordSumTests
{
    private static void Check(string line, string name, long expected)
    {
        // The first call is a warm-up, so only the call's own allocations are measured.
        Assert.Equal(expected, RecordSum.SumFor(line, name));
        var before = GC.GetAllocatedBytesForCurrentThread();
        var total = RecordSum.SumFor(line, name);
        var allocated = GC.GetAllocatedBytesForCurrentThread() - before;

        Assert.Equal(expected, total);
        Assert.True(allocated == 0, $"allocated {allocated} bytes while reading a {line.Length}-character line");
    }

    [Fact]
    public void AddsTheValuesOfTheMatchingKey() => Check("cpu=4;mem=16;cpu=2", "cpu", 6);

    [Fact]
    public void AnEmptyLine_SumsToZero() => Check("", "a", 0);

    [Fact]
    public void ASingleEntry()
    {
        Check("a=7", "a", 7);
        Check("a=7", "b", 0);
    }

    [Fact]
    public void NegativeValuesAndZero() => Check("a=-5;a=0;a=12;a=-0;b=9", "a", 7);

    [Theory]
    [InlineData("a=1;;a=2;", 3)]
    [InlineData(";;;", 0)]
    [InlineData(";a=4", 4)]
    public void EmptyEntries_AreSkipped(string line, long expected) => Check(line, "a", expected);

    [Theory]
    [InlineData("a", 2)]
    [InlineData("ab", 1)]
    public void Keys_MustMatchExactly(string name, long expected) => Check("ab=1;a=2;abc=4;A=8;b=16", name, expected);

    [Fact]
    public void KeysMayContainSpaces() => Check("user id=3", "user id", 3);

    [Fact]
    public void LargeValues()
    {
        Check("n=2147483647;n=2147483647", "n", 4_294_967_294);
        Check("n=-2147483648", "n", -2_147_483_648);
        Check("n=007", "n", 7);
    }

    [Theory]
    [InlineData("a")]
    [InlineData("a=")]
    [InlineData("=5")]
    [InlineData("a=x")]
    [InlineData("a=-")]
    [InlineData("a=1.5")]
    [InlineData("a=1=2")]
    [InlineData("a=--1")]
    [InlineData("a=3-")]
    [InlineData("a=1;b")]
    [InlineData("a=1;b=12z")]
    [InlineData("a=1,a=2")]
    [InlineData("a=+1")]
    [InlineData("a= 1")]
    [InlineData("a=1 ")]
    public void InvalidEntries_Throw(string line) => Assert.Throws<FormatException>(() => RecordSum.SumFor(line, "a"));

    [Fact]
    public void TwoHundredThousandEntries()
    {
        const int count = 200_000;
        var line = string.Join(';', Enumerable.Range(0, count).Select(i => $"{(i % 2 == 0 ? "hit" : "miss")}={i % 100}"));
        var clock = Stopwatch.StartNew();
        // Even positions hold 0, 2, ..., 98, repeating: 2,450 per 100 entries.
        Check(line, "hit", count / 100 * 2450);
        Assert.True(clock.Elapsed < TimeSpan.FromSeconds(3), $"took {clock.ElapsedMilliseconds} ms");
    }
}
