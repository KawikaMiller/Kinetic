namespace Drills.Algorithms;

public class ValidPalindromeTests
{
    [Theory]
    [InlineData("A man, a plan, a canal: Panama")]
    [InlineData("racecar")]
    [InlineData("abba")]
    [InlineData("Was it a car or a cat I saw?")]
    public void Palindromes_ReturnTrue(string s) =>
        Assert.True(ValidPalindrome.Solve(s));

    [Theory]
    [InlineData("race a car")]
    [InlineData("ab")]
    [InlineData("0P")]          // '0' and 'p' must not be treated as equal
    [InlineData("abca")]
    public void NonPalindromes_ReturnFalse(string s) =>
        Assert.False(ValidPalindrome.Solve(s));

    [Theory]
    [InlineData("")]
    [InlineData("a")]
    [InlineData(" ")]
    [InlineData(".,")]
    [InlineData("!!a!!")]
    [InlineData("a$")]
    public void EdgeCases_ReturnTrue(string s) =>
        Assert.True(ValidPalindrome.Solve(s));

    [Fact]
    public void PunctuationBetweenMatchingChars() =>
        Assert.True(ValidPalindrome.Solve("a.,,b,.b,a"));

    [Fact]
    public void LargeInput_Works()
    {
        var half = new string('a', 500_000);
        Assert.True(ValidPalindrome.Solve(half + "x" + half));
        Assert.False(ValidPalindrome.Solve(half + "xy" + half));
    }
}
