using static Drills.LinkedListTestKit;

namespace Drills.Algorithms;

[Trait("Phase", "3")]
public class MergeTwoListsTests
{
    private const int Large = 100_000;

    private static void Check(int[] left, int[] right)
    {
        var a = Build(left);
        var b = Build(right);
        var originals = new HashSet<ListNode>(Nodes(a, left.Length), ReferenceEqualityComparer.Instance);
        originals.UnionWith(Nodes(b, right.Length));

        var result = Nodes(GuardedRun.RunLean(() => MergeTwoLists.Solve(a, b)), left.Length + right.Length);

        Assert.Equal(left.Concat(right).Order(), result.Select(n => n.Val));
        Assert.All(result, n => Assert.True(originals.Remove(n), "each original node must appear exactly once"));
    }

    [Theory]
    [InlineData(new[] { 1, 2, 4 }, new[] { 1, 3, 4 })]
    [InlineData(new int[0], new int[0])]
    [InlineData(new int[0], new[] { 0 })]
    [InlineData(new[] { 2, 5 }, new int[0])]
    [InlineData(new[] { 1, 2 }, new[] { 3, 4 })]
    [InlineData(new[] { 5, 6 }, new[] { 1, 2 })]
    [InlineData(new[] { 5 }, new[] { 1, 2, 3, 6, 7 })]
    [InlineData(new[] { 2, 2, 2 }, new[] { 2, 2 })]
    [InlineData(new[] { -9, -3, 4 }, new[] { -5, -3, 0 })]
    public void Solve_MergesTheOriginalNodes(int[] left, int[] right) => Check(left, right);

    [Fact]
    public void Solve_LargeInterleaved() =>
        Check(Enumerable.Range(0, Large).Select(i => i * 2).ToArray(), Enumerable.Range(0, Large).Select(i => i * 2 + 1).ToArray());

    [Fact]
    public void Solve_LargeOneAfterTheOther() =>
        Check(Enumerable.Range(0, Large).ToArray(), Enumerable.Range(Large, Large).ToArray());
}
