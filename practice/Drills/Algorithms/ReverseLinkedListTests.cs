using System.Diagnostics;
using System.Runtime.ExceptionServices;

namespace Drills.Algorithms;

[Trait("Phase", "3")]
public class ReverseLinkedListTests
{
    private const int Large = 100_000;

    internal static ListNode? Build(params int[] values)
    {
        ListNode? head = null;
        for (var i = values.Length - 1; i >= 0; i--)
            head = new ListNode(values[i], head);
        return head;
    }

    /// <summary>The nodes along a list. Gives up past <paramref name="limit"/>, so a loop fails instead of hanging.</summary>
    internal static List<ListNode> Nodes(ListNode? head, int limit)
    {
        var nodes = new List<ListNode>();
        for (var node = head; node is not null; node = node.Next)
        {
            Assert.True(nodes.Count < limit, $"The list is longer than {limit} nodes: does a node point back to an earlier one?");
            nodes.Add(node);
        }
        return nodes;
    }

    /// <summary>
    /// Runs <paramref name="body"/> and checks it was quick and allocated next to nothing. It gets a roomy
    /// stack so that very deep recursion fails a test instead of killing the whole test run, and a time
    /// limit so that an endless loop does the same.
    /// </summary>
    internal static T RunLean<T>(Func<T> body)
    {
        T result = default!;
        long allocated = 0;
        var elapsed = TimeSpan.Zero;
        ExceptionDispatchInfo? failure = null;
        var thread = new Thread(() =>
        {
            try
            {
                var clock = Stopwatch.StartNew();
                var before = GC.GetAllocatedBytesForCurrentThread();
                result = body();
                allocated = GC.GetAllocatedBytesForCurrentThread() - before;
                elapsed = clock.Elapsed;
            }
            catch (Exception e)
            {
                failure = ExceptionDispatchInfo.Capture(e);
            }
        }, 256 * 1024 * 1024);
        thread.IsBackground = true;
        thread.Start();
        Assert.True(thread.Join(TimeSpan.FromSeconds(20)), "Still running after 20 seconds: does the loop ever end?");
        failure?.Throw();
        Assert.True(elapsed < TimeSpan.FromSeconds(3), $"Took {elapsed.TotalMilliseconds:F0} ms: is something doing more work than it needs to?");
        Assert.True(allocated < 64 * 1024, $"Allocated {allocated} bytes: the extra memory must not grow with the list.");
        return result;
    }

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
        var result = Nodes(ReverseLinkedList.Solve(head), values.Length);
        original.Reverse();
        Assert.Equal(original, result, ReferenceEqualityComparer.Instance);
        Assert.Equal(values.Reverse(), result.Select(n => n.Val));
    }

    [Fact]
    public void Solve_LargeList_IsQuickAndLean()
    {
        var head = Build(Enumerable.Range(0, Large).ToArray());
        var original = Nodes(head, Large);
        var result = Nodes(RunLean(() => ReverseLinkedList.Solve(head)), Large);
        original.Reverse();
        Assert.Equal(original, result, ReferenceEqualityComparer.Instance);
        Assert.Equal(Enumerable.Range(0, Large).Reverse(), result.Select(n => n.Val));
    }
}
