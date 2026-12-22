using System.Diagnostics;

namespace Drills.Builds;

[Trait("Phase", "4")]
public class TrieTests
{
    private const int Words = 100_000;
    private const int Misses = 80_000;

    private static Trie Store(params string[] words)
    {
        var trie = new Trie();
        foreach (var word in words) trie.Insert(word);
        return trie;
    }

    [Fact]
    public void NewTrieHoldsNothing()
    {
        var trie = Store();
        Assert.False(trie.Search("a"));
        Assert.False(trie.StartsWith("a"));
        Assert.False(trie.Search(""));
        Assert.False(trie.StartsWith(""));
    }

    [Fact]
    public void InsertedWordIsFound()
    {
        var trie = Store("apple");
        Assert.True(trie.Search("apple"));
        Assert.True(trie.StartsWith("apple"));
    }

    [Fact]
    public void BeginningOfAWordIsNotAWord()
    {
        var trie = Store("apple");
        Assert.False(trie.Search("app"));
        Assert.True(trie.StartsWith("app"));
        Assert.True(trie.StartsWith("a"));
    }

    [Fact]
    public void BecomesAWordOnceInserted()
    {
        var trie = Store("apple", "app");
        Assert.True(trie.Search("app"));
        Assert.True(trie.Search("apple"));
        Assert.False(trie.Search("appl"));
    }

    [Fact]
    public void LongerThanTheStoredWord()
    {
        var trie = Store("app");
        Assert.False(trie.Search("apple"));
        Assert.False(trie.StartsWith("apple"));
    }

    [Fact]
    public void MiddleOrEndDoesNotCount()
    {
        var trie = Store("apple");
        Assert.False(trie.Search("ple"));
        Assert.False(trie.StartsWith("ple"));
        Assert.False(trie.StartsWith("pp"));
    }

    [Fact]
    public void WordsThatShareABeginning()
    {
        var trie = Store("car", "cart", "cat");
        Assert.True(trie.Search("car"));
        Assert.True(trie.Search("cart"));
        Assert.True(trie.Search("cat"));
        Assert.False(trie.Search("ca"));
        Assert.True(trie.StartsWith("ca"));
        Assert.False(trie.Search("cab"));
        Assert.False(trie.StartsWith("cab"));
    }

    [Fact]
    public void LettersFromTwoWordsDoNotCombine()
    {
        var trie = Store("ab", "cd");
        Assert.False(trie.Search("ad"));
        Assert.False(trie.StartsWith("cb"));
    }

    [Fact]
    public void SameWordTwice()
    {
        var trie = Store("dog", "dog");
        Assert.True(trie.Search("dog"));
        Assert.False(trie.Search("do"));
    }

    [Fact]
    public void TheEmptyWord()
    {
        var trie = Store("");
        Assert.True(trie.Search(""));
        Assert.True(trie.StartsWith(""));
        Assert.False(trie.Search("a"));
        Assert.False(trie.StartsWith("a"));
    }

    [Fact]
    public void EmptyTextAgainstAStoredWord()
    {
        var trie = Store("a");
        Assert.False(trie.Search(""));
        Assert.True(trie.StartsWith(""));
    }

    [Fact]
    public void CaseMatters()
    {
        var trie = Store("Apple");
        Assert.False(trie.Search("apple"));
        Assert.False(trie.StartsWith("a"));
        Assert.True(trie.Search("Apple"));
    }

    [Fact]
    public void SpacesDigitsAndPunctuation()
    {
        var trie = Store("new york", "a1-b2", "é!");
        Assert.True(trie.Search("new york"));
        Assert.True(trie.StartsWith("new "));
        Assert.True(trie.Search("a1-b2"));
        Assert.True(trie.Search("é!"));
        Assert.False(trie.Search("newyork"));
    }

    [Theory]
    [InlineData("$")]
    [InlineData("*")]
    [InlineData("#")]
    [InlineData(".")]
    [InlineData("\0")]
    public void SymbolsNeverAppearOutOfNowhere(string symbol)
    {
        var trie = Store("a");
        Assert.False(trie.Search("a" + symbol));
        Assert.False(trie.StartsWith("a" + symbol));
    }

    [Fact]
    public void StoredSymbolIsJustACharacter()
    {
        var trie = Store("a$", "a*", "a#", "a.");
        Assert.False(trie.Search("a"));
        Assert.True(trie.Search("a$"));
        Assert.True(trie.Search("a*"));
    }

    [Fact]
    public void TwoTriesAreIndependent()
    {
        var first = Store("one");
        var second = Store("two");
        Assert.False(first.Search("two"));
        Assert.False(second.Search("one"));
    }

    [Fact]
    public void VeryLongWord()
    {
        var word = string.Concat(Enumerable.Repeat("ab", 2_500));
        var trie = Store(word);
        Assert.True(trie.Search(word));
        Assert.True(trie.StartsWith(word[..^1]));
        Assert.False(trie.Search(word[..^1]));
    }

    [Fact]
    public void ManyWordsAndQuestions_StayFast()
    {
        var words = Enumerable.Range(0, Words).Select(WordFor).ToArray();
        var clock = Stopwatch.StartNew();
        var trie = Store(words);
        var found = words.Count(trie.Search);
        var wrong = 0;
        for (var i = 0; i < Misses; i++)
        {
            if (trie.StartsWith(WordFor(i) + "!")) wrong++;
            // give up early, with a message, instead of running on for a long time
            if (i % 1_000 == 0) Assert.True(clock.ElapsedMilliseconds < 3000, "the questions are taking too long");
        }
        Assert.True(clock.ElapsedMilliseconds < 3000, $"took {clock.ElapsedMilliseconds} ms");
        Assert.Equal(Words, found);
        Assert.Equal(0, wrong);
    }

    /// <summary>A different five-letter word for every number below 26^5.</summary>
    private static string WordFor(int n)
    {
        var letters = new char[5];
        for (var i = 0; i < letters.Length; i++, n /= 26)
            letters[i] = (char)('a' + n % 26);
        return new string(letters);
    }
}
