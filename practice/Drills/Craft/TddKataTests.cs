namespace Drills.Craft;

[Trait("Phase", "8")]
public class TddKataTests
{
    [Fact]
    public void Step01_EmptyText_IsZero() => Assert.Equal(0, TddKata.Add(""));

    [Fact]
    public void Step02_OneNumber_IsItself() => Assert.Equal(7, TddKata.Add("7"));

    [Fact]
    public void Step03_TwoNumbers() => Assert.Equal(3, TddKata.Add("1,2"));

    [Fact]
    public void Step04_AnyAmountOfNumbers() => Assert.Equal(15, TddKata.Add("1,2,3,4,5"));

    [Fact]
    public void Step04_LongList() =>
        Assert.Equal(10_000, TddKata.Add(string.Join(",", Enumerable.Repeat("1", 10_000))));

    [Fact]
    public void Step05_NewlinesSeparateToo() => Assert.Equal(6, TddKata.Add("1\n2,3"));

    [Theory]
    [InlineData("//;\n1;2", 3)]
    [InlineData("//.\n2.3.4", 9)]
    [InlineData("//;\n1;2\n3", 6)]
    public void Step06_DeclaredSeparator(string text, int expected) => Assert.Equal(expected, TddKata.Add(text));

    [Theory]
    [InlineData("1,-2,3", new[] { "-2" })]
    [InlineData("1,-2,3,-4\n-5", new[] { "-2", "-4", "-5" })]
    [InlineData("//;\n-1;2", new[] { "-1" })]
    public void Step07_NegativesThrow_AndAreNamed(string text, string[] mentioned)
    {
        var error = Assert.Throws<ArgumentException>(() => TddKata.Add(text));
        foreach (var number in mentioned) Assert.Contains(number, error.Message);
    }

    [Theory]
    [InlineData("2,1001", 2)]
    [InlineData("1000,2", 1002)]
    [InlineData("5000", 0)]
    public void Step08_NumbersAbove1000_AreIgnored(string text, int expected) => Assert.Equal(expected, TddKata.Add(text));

    [Fact]
    public void Step09_LongerSeparator() => Assert.Equal(6, TddKata.Add("//[***]\n1***2***3"));

    [Theory]
    [InlineData("//[*][%]\n1*2%3", 6)]
    [InlineData("//[**][%%%]\n4**5%%%6", 15)]
    [InlineData("//[*][*%]\n1*%2*3", 6)]   // where two separators fit, the longer one is meant
    public void Step10_SeveralSeparators(string text, int expected) => Assert.Equal(expected, TddKata.Add(text));

    [Fact]
    public void AllTheRulesAtOnce() => Assert.Equal(6, TddKata.Add("//[;;][#]\n1;;2#1001\n3"));
}
