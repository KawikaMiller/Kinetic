namespace Drills.Builds;

[Trait("Phase", "5")]
public class ExpressionParserTests
{
    private const double Tolerance = 1e-9;

    [Theory]
    [InlineData("-12 + (3.50)", new[] { "-", "12", "+", "(", "3.50", ")" })]
    [InlineData("1+2*3/4^5", new[] { "1", "+", "2", "*", "3", "/", "4", "^", "5" })]
    [InlineData("\t1 +\n2\r\n", new[] { "1", "+", "2" })]
    [InlineData("", new string[0])]
    [InlineData("  \n ", new string[0])]
    [InlineData("007", new[] { "007" })]
    [InlineData("1 2", new[] { "1", "2" })]
    [InlineData(") ( + *", new[] { ")", "(", "+", "*" })]       // order is not checked
    public void Tokenize_SplitsIntoPieces(string source, string[] expected) =>
        Assert.Equal(expected, ExpressionParser.Tokenize(source));

    [Theory]
    [InlineData("2 x 3")]
    [InlineData(".5")]
    [InlineData("1. + 2")]
    [InlineData("1.2.3")]
    [InlineData("1,5")]
    [InlineData("1 +\f2")]                  // form feed
    [InlineData("1\u00a0+ 2")]              // non-breaking space
    [InlineData("1 + \u0662")]              // Arabic-Indic digit
    [InlineData("\uff11 + 2")]              // full-width digit
    public void Tokenize_BadText_Throws(string source) =>
        Assert.Throws<FormatException>(() => ExpressionParser.Tokenize(source));

    [Theory]
    [InlineData("42", 42)]
    [InlineData("1 + 2", 3)]
    [InlineData("2 + 3 * 4", 14)]
    [InlineData("2 * 3 + 4", 10)]
    [InlineData("(2 + 3) * 4", 20)]
    [InlineData("10 - 4 - 3", 3)]
    [InlineData("100 / 10 / 5", 2)]
    [InlineData("8 / 2 * 4", 16)]
    [InlineData("1 + 2 * 3 - 4 / 8", 6.5)]
    [InlineData("7 / 2", 3.5)]
    [InlineData("1.5 * 4 + 0.25", 6.25)]
    [InlineData("0.1 + 0.2", 0.3)]
    [InlineData("010 + 1", 11)]
    [InlineData("2 ^ 3", 8)]
    [InlineData("2 ^ 3 ^ 2", 512)]
    [InlineData("(2 ^ 3) ^ 2", 64)]
    [InlineData("2 * 3 ^ 2", 18)]
    [InlineData("9 ^ 0.5", 3)]
    [InlineData("-2 ^ 2", -4)]
    [InlineData("(-2) ^ 2", 4)]
    [InlineData("-3 ^ 2 + 1", -8)]
    [InlineData("2 ^ -2", 0.25)]
    [InlineData("2 ^ -2 ^ 2", 0.0625)]
    [InlineData("2 ^ -1 * 4", 2)]
    [InlineData("2 ^ --2", 4)]
    [InlineData("2 * --3", 6)]
    [InlineData("-2 * 3", -6)]
    [InlineData("2 * -3", -6)]
    [InlineData("4 / -2", -2)]
    [InlineData("2 - -3", 5)]
    [InlineData("2--1", 3)]
    [InlineData("--3", 3)]
    [InlineData("---3", -3)]
    [InlineData("-(1 + 2) * 3", -9)]
    [InlineData("(((5)))", 5)]
    [InlineData("\t( 1 +\n2 )\r\n", 3)]
    public void Evaluate_ReturnsValue(string source, double expected) =>
        Assert.Equal(expected, ExpressionParser.Evaluate(source), Tolerance);

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("1 +")]
    [InlineData("* 2")]
    [InlineData("-")]
    [InlineData("2 ^")]
    [InlineData("+3")]
    [InlineData("1 + + 2")]
    [InlineData("2 ** 3")]
    [InlineData("(1 + 2")]
    [InlineData("1 + 2)")]
    [InlineData("()")]
    [InlineData(")1(")]
    [InlineData("1 2")]
    [InlineData("2(3)")]
    [InlineData("(1)(2)")]
    [InlineData("1e3")]
    [InlineData("abs(1)")]
    [InlineData(".5 + 1")]
    [InlineData("1 +\f2")]
    [InlineData("1\u00a0+ 2")]
    [InlineData("1 + \u0662")]
    public void Evaluate_Malformed_ThrowsFormatException(string source) =>
        Assert.Throws<FormatException>(() => ExpressionParser.Evaluate(source));

    [Theory]
    [InlineData("1 / 0")]
    [InlineData("1 / (2 - 2)")]
    [InlineData("0 / 0")]
    [InlineData("5 / -0")]
    [InlineData("1 / (1 / 0)")]        // hidden by a later step
    [InlineData("0 ^ -1")]
    [InlineData("(-8) ^ 0.5")]
    [InlineData("10 ^ 400")]
    public void Evaluate_NotFinite_ThrowsArithmeticException(string source) =>
        Assert.ThrowsAny<ArithmeticException>(() => ExpressionParser.Evaluate(source));

    [Fact]
    public void Evaluate_NumberTooLargeToHold_ThrowsArithmeticException() =>
        Assert.ThrowsAny<ArithmeticException>(() => ExpressionParser.Evaluate("1" + new string('0', 399)));

    [Fact]
    public void Evaluate_MalformedAndNotFinite_ThrowsEitherException()
    {
        var error = Record.Exception(() => ExpressionParser.Evaluate("1 / 0 +"));
        Assert.True(error is FormatException or ArithmeticException, $"Got {error?.GetType().Name ?? "no exception"}");
    }

    [Fact]
    public void Evaluate_StillWorksAfterAnError()
    {
        Assert.Throws<FormatException>(() => ExpressionParser.Evaluate("(1 +"));
        Assert.Equal(2, ExpressionParser.Evaluate("1 + 1"), Tolerance);
    }

    [Fact]
    public void Evaluate_DeeplyNestedBrackets()
    {
        var source = new string('(', 1_000) + "1" + new string(')', 1_000);
        Assert.Equal(1, ExpressionParser.Evaluate(source), Tolerance);
    }

    [Fact]
    public void Evaluate_LongRunOfLeadingMinuses() =>
        Assert.Equal(1, ExpressionParser.Evaluate(new string('-', 1_000) + "1"), Tolerance);

    [Fact]
    public void Evaluate_LargeExpression()
    {
        var group = "(" + string.Join("+", Enumerable.Repeat("1", 500)) + ")";
        var source = string.Join("+", Enumerable.Repeat(group, 200));
        Assert.Equal(100_000, Drills.Algorithms.Phase5Run.Timed(() => ExpressionParser.Evaluate(source)), Tolerance);
    }

    [Fact]
    public void Evaluate_LargeRunsOfMixedOperators()
    {
        // 15 bracketed runs of 1,500 copies of "1+2*3-4/2", each worth 5.
        var run = "(" + string.Join("+", Enumerable.Repeat("1+2*3-4/2", 1_500)) + ")";
        var source = string.Join("+", Enumerable.Repeat(run, 15));
        Assert.Equal(112_500, Drills.Algorithms.Phase5Run.Timed(() => ExpressionParser.Evaluate(source)), Tolerance);
    }
}
