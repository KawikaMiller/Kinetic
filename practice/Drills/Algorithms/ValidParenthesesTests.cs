namespace Drills.Algorithms;

public class ValidParenthesesTests
{
    [Theory]
    [InlineData("()")]
    [InlineData("()[]{}")]
    [InlineData("([{}])")]
    [InlineData("{[()()]}")]
    [InlineData("((((()))))")]
    [InlineData("")]
    public void Valid_ReturnTrue(string s) =>
        Assert.True(ValidParentheses.Solve(s));

    [Theory]
    [InlineData("(]")]
    [InlineData("([)]")]       // right types, wrong order
    [InlineData("(")]          // opener never closed
    [InlineData("((")]
    [InlineData(")")]          // closer with nothing open
    [InlineData("]()")]        // closer first
    [InlineData("())")]        // extra closer at the end
    [InlineData("(()")]        // extra opener at the end
    [InlineData("{[}")]
    [InlineData("(])")]        // mismatched closer must fail immediately, not be skipped
    public void Invalid_ReturnFalse(string s) =>
        Assert.False(ValidParentheses.Solve(s));

    [Fact]
    public void LargeInput_ValidNesting_ReturnsTrue()
    {
        var s = new string('(', 100_000) + new string(')', 100_000);
        Assert.True(ValidParentheses.Solve(s));
    }

    [Fact]
    public void LargeInput_OneMissingCloser_ReturnsFalse()
    {
        var s = new string('(', 100_000) + new string(')', 99_999);
        Assert.False(ValidParentheses.Solve(s));
    }
}
