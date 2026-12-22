namespace Drills.Algorithms;

/// <summary>
/// Linked List Cycle
///
/// Return true if following Next from the head ever returns to a node already visited, false if
/// the list ends. It is about the same node object: different nodes may hold equal values.
///
/// - 3 -> 2 -> 0 -> -4 -> (back to the 2)  -> true
/// - 1 -> (back to itself)                 -> true
/// - 7 -> 7 -> 7 -> null                   -> false
/// - null                                  -> false
///
/// Constraints:
/// - Do not change the list.
/// - O(n) time, O(1) extra memory. Recursion uses memory too and counts, though the tests cannot
///   detect it. The list can be 300,000 nodes long.
///
/// Before coding, answer in chat:
/// 1. The simplest solution remembers something. What, and how much memory is that?
/// 2. On a list with a cycle, can a walk ever reach null?
/// 3. What makes two nodes the same node, rather than two nodes with equal values?
/// </summary>
public static class LinkedListCycle
{
    public static bool HasCycle(ListNode? head) =>
        throw new NotImplementedException();
}
