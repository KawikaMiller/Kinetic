namespace Drills.Algorithms;

/// <summary>
/// Remove Nth Node From End
///
/// Remove the nth node counting from the end of a linked list (n = 1 is the last node) and return
/// the head. The other nodes stay the same objects, in the same order.
///
/// - 1->2->3->4->5, n = 2  -> 1->2->3->5
/// - 1->2->3, n = 3        -> 2->3
/// - 1, n = 1              -> null
///
/// Constraints:
/// - Throw ArgumentOutOfRangeException when n is less than 1 or greater than the length.
/// - O(length) time, O(1) extra memory. Recursion uses memory too and counts, though the
///   tests cannot detect it.
/// - The list can be 100,000 nodes long.
///
/// Before coding, answer in chat:
/// 1. To remove a node, which other node must you be holding?
/// 2. What is different when the head is the one to remove?
/// 3. How many times does your plan walk the list? Could it be once?
/// </summary>
public static class RemoveNthFromEnd
{
    public static ListNode? Solve(ListNode? head, int n) =>
        throw new NotImplementedException();
}
