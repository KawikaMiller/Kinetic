using static Drills.LinkedListTestKit;

namespace Drills.Algorithms;

[Trait("Phase", "3")]
public class ReverseLinkedListTests
{
    private const int Large = 100_000;

    [Theory]
    [InlineData(new[] { 1, 2, 3, 4, 5 })]
    [InlineData(new[] { 1, 2 })]
    [InlineData(new[] { 7 })]
    [InlineData(new int[0])]
    [InlineData(new[] { 3, 1, 3, 3 })]
    [InlineData(new[] { -2, 0, -9 })]
    public void Solve_RelinksTheSameNodesInReverse(int[] values)
    {
        var head = Build(values);
        var original = Nodes(head, values.Length);
        var result = Nodes(GuardedRun.RunLean(() => ReverseLinkedList.Solve(head)), values.Length);
        original.Reverse();
        Assert.Equal(original, result, ReferenceEqualityComparer.Instance);
        Assert.Equal(values.Reverse(), result.Select(n => n.Val));
    }

    [Fact]
    public void Solve_LargeList_IsQuickAndLean()
    {
        var head = Build(Enumerable.Range(0, Large).ToArray());
        var original = Nodes(head, Large);
        var result = Nodes(GuardedRun.RunLean(() => ReverseLinkedList.Solve(head)), Large);
        original.Reverse();
        Assert.Equal(original, result, ReferenceEqualityComparer.Instance);
        Assert.Equal(Enumerable.Range(0, Large).Reverse(), result.Select(n => n.Val));
    }
}
