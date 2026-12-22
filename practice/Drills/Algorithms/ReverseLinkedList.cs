namespace Drills.Algorithms;

/// <summary>
/// Reverse a Linked List
///
/// Reverse a singly linked list and return its new head. Relink the same node objects: do not
/// create new nodes for the values or change any Val.
///
/// - 1 -> 2 -> 3  becomes  3 -> 2 -> 1
/// - 7            stays    7
/// - null         stays    null
///
/// Constraints:
/// - O(n) time, O(1) extra memory. Recursion uses memory too and counts, though the
///   tests cannot detect it.
/// - The list can be 100,000 nodes long.
///
/// Before coding, answer in chat:
/// 1. Draw three nodes. Which arrows change, and in what order?
/// 2. The moment you change one Next, what can you no longer reach?
/// 3. Which node ends up pointing at null?
/// </summary>
public static class ReverseLinkedList
{
    public static ListNode? Solve(ListNode? head) =>
        throw new NotImplementedException();
}
