namespace Drills;

/// <summary>Builds and reads back lists for the linked-list tests.</summary>
internal static class LinkedListTestKit
{
    public static ListNode? Build(params int[] values)
    {
        ListNode? head = null;
        for (var i = values.Length - 1; i >= 0; i--)
            head = new ListNode(values[i], head);
        return head;
    }

    /// <summary>The nodes along a list. Gives up past <paramref name="limit"/>, so a loop fails instead of hanging.</summary>
    public static List<ListNode> Nodes(ListNode? head, int limit)
    {
        var nodes = new List<ListNode>();
        for (var node = head; node is not null; node = node.Next)
        {
            Assert.True(nodes.Count < limit, $"The list is longer than {limit} nodes: does a node point back to an earlier one?");
            nodes.Add(node);
        }
        return nodes;
    }
}
