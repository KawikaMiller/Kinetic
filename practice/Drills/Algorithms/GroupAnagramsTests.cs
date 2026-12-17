using System.Diagnostics;

namespace Drills.Algorithms;

public class GroupAnagramsTests
{
    // Group/word order is not part of the spec, so normalize before comparing.
    private static string[] Normalize(IEnumerable<IEnumerable<string>> groups) =>
        groups.Select(g => string.Join(",", g.OrderBy(w => w, StringComparer.Ordinal)))
              .OrderBy(g => g, StringComparer.Ordinal)
              .ToArray();

    private static void AssertGroups(string[][] expected, IList<IList<string>> actual) =>
        Assert.Equal(Normalize(expected), Normalize(actual));

    [Fact]
    public void Basic() =>
        AssertGroups(
            new[] { new[] { "eat", "tea", "ate" }, new[] { "tan", "nat" }, new[] { "bat" } },
            GroupAnagrams.Solve(new[] { "eat", "tea", "tan", "ate", "nat", "bat" }));

    [Fact]
    public void EmptyInput_ReturnsNoGroups() =>
        Assert.Empty(GroupAnagrams.Solve(Array.Empty<string>()));

    [Fact]
    public void SingleEmptyString() =>
        AssertGroups(new[] { new[] { "" } }, GroupAnagrams.Solve(new[] { "" }));

    [Fact]
    public void SingleWord() =>
        AssertGroups(new[] { new[] { "a" } }, GroupAnagrams.Solve(new[] { "a" }));

    [Fact]
    public void NoAnagrams_EachWordOwnGroup() =>
        AssertGroups(
            new[] { new[] { "abc" }, new[] { "def" }, new[] { "ghi" } },
            GroupAnagrams.Solve(new[] { "abc", "def", "ghi" }));

    [Fact]
    public void DuplicatesAreKept() =>
        AssertGroups(
            new[] { new[] { "abc", "abc", "bca", "cab" } },
            GroupAnagrams.Solve(new[] { "abc", "bca", "abc", "cab" }));

    [Fact]
    public void SameLettersDifferentCounts_AreNotAnagrams() =>
        AssertGroups(
            new[] { new[] { "aab" }, new[] { "abb" } },
            GroupAnagrams.Solve(new[] { "aab", "abb" }));

    [Fact]
    public void DifferentLengths_AreNotAnagrams() =>
        AssertGroups(
            new[] { new[] { "ab" }, new[] { "abc" }, new[] { "" } },
            GroupAnagrams.Solve(new[] { "ab", "abc", "" }));

    [Fact]
    public void LargeInput_MustNotCompareEveryPair()
    {
        var rng = new Random(12345);
        var words = Enumerable.Range(0, 100_000)
            .Select(_ => new string(Enumerable.Range(0, 6).Select(__ => (char)('a' + rng.Next(26))).ToArray()))
            .ToArray();

        // Reference answer computed independently (sorted-letters key).
        var expectedGroups = words.GroupBy(w => new string(w.OrderBy(c => c).ToArray())).Count();

        var sw = Stopwatch.StartNew();
        var result = GroupAnagrams.Solve(words);
        sw.Stop();

        Assert.Equal(expectedGroups, result.Count);
        Assert.Equal(words.Length, result.Sum(g => g.Count));
        Assert.True(sw.Elapsed < TimeSpan.FromSeconds(5), $"Took {sw.Elapsed.TotalSeconds:F1}s");
    }
}
