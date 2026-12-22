using static Drills.LinkedListTestKit;

namespace Drills.Algorithms;

[Trait("Phase", "3")]
public class LinkedListCycleTests
{
    private const int Large = 200_000;

    /// <summary>Builds the list; a <paramref name="cycleAt"/> of -1 leaves it ending in null.</summary>
    private static (ListNode? Head, List<ListNode> Nodes) BuildLinked(int[] values, int cycleAt)
    {
        var head = LinkedListTestKit.Build(values);
        var nodes = Nodes(head, values.Length);
        if (cycleAt >= 0)
            nodes[^1].Next = nodes[cycleAt];
        return (head, nodes);
    }

    private static void Check(int[] values, int cycleAt)
    {
        var (head, nodes) = BuildLinked(values, cycleAt);
        var links = nodes.Select(n => n.Next).ToArray();

        Assert.Equal(cycleAt >= 0, GuardedRun.RunLean(() => LinkedListCycle.HasCycle(head)));

        Assert.Equal(links, nodes.Select(n => n.Next), ReferenceEqualityComparer.Instance);
        Assert.Equal(values, nodes.Select(n => n.Val));
    }

    [Theory]
    [InlineData(new[] { 3, 2, 0, -4 }, 1)]
    [InlineData(new[] { 1, 2 }, 0)]
    [InlineData(new[] { 1 }, 0)]
    [InlineData(new[] { 1, 2, 3 }, 2)]
    [InlineData(new int[0], -1)]
    [InlineData(new[] { 1 }, -1)]
    [InlineData(new[] { 1, 2, 3, 4, 5 }, -1)]
    [InlineData(new[] { 7, 7, 7, 7 }, -1)]
    public void HasCycle_AnswersAndLeavesTheListAlone(int[] values, int cycleAt) => Check(values, cycleAt);

    [Fact]
    public void HasCycle_EveryTailLink()
    {
        for (var length = 1; length <= 10; length++)
        for (var cycleAt = -1; cycleAt < length; cycleAt++)
            Check(new int[length], cycleAt);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(Large - 2)]
    [InlineData(Large / 2)]
    public void HasCycle_LargeList_IsQuickAndLean(int cycleAt) => Check(Enumerable.Range(0, Large).ToArray(), cycleAt);

    [Fact]
    public void HasCycle_VeryLargeListWithoutOne_IsQuickAndLean() => Check(Enumerable.Range(0, 300_000).ToArray(), -1);
}
