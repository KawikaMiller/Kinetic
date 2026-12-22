using Lists = Drills.Algorithms.ReverseLinkedListTests;

namespace Drills.Algorithms;

[Trait("Phase", "3")]
public class RemoveNthFromEndTests
{
    private const int Large = 200_000;

    private static void Check(int[] values, int n)
    {
        var head = Lists.Build(values);
        var survivors = Lists.Nodes(head, values.Length);
        survivors.RemoveAt(values.Length - n);
        var kept = survivors.Select(node => node.Val).ToArray();

        var result = Lists.Nodes(Lists.RunLean(() => RemoveNthFromEnd.Solve(head, n)), values.Length);

        Assert.Equal(survivors, result, ReferenceEqualityComparer.Instance);
        Assert.Equal(kept, result.Select(node => node.Val));
    }

    [Theory]
    [InlineData(new[] { 1, 2, 3, 4, 5 }, 2)]
    [InlineData(new[] { 1, 2, 3 }, 1)]
    [InlineData(new[] { 1, 2, 3 }, 3)]
    [InlineData(new[] { 1 }, 1)]
    [InlineData(new[] { 1, 2 }, 2)]
    [InlineData(new[] { 1, 2 }, 1)]
    [InlineData(new[] { 4, 4, 4, 4 }, 3)]
    [InlineData(new[] { -1, -2, -3 }, 2)]
    public void Solve_RemovesTheNthFromTheEnd(int[] values, int n) => Check(values, n);

    [Theory]
    [InlineData(new[] { 1, 2, 3 }, 0)]
    [InlineData(new[] { 1, 2, 3 }, -1)]
    [InlineData(new[] { 1, 2, 3 }, 4)]
    [InlineData(new int[0], 1)]
    public void Solve_OutOfRange_Throws(int[] values, int n) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => RemoveNthFromEnd.Solve(Lists.Build(values), n));

    [Theory]
    [InlineData(1)]
    [InlineData(Large)]
    [InlineData(Large / 2)]
    public void Solve_LargeList_IsQuickAndLean(int n) => Check(Enumerable.Range(0, Large).ToArray(), n);
}
