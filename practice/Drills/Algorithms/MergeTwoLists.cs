namespace Drills.Algorithms;

/// <summary>
/// Merge Two Sorted Lists
///
/// Combine two ascending linked lists into one ascending list and return its head. Build it from
/// the original nodes: each appears exactly once, and no new node holds a value.
///
/// - 1->2->4 and 1->3->4  -> 1->1->2->3->4->4
/// - null and 0           -> 0
/// - null and null        -> null
///
/// Constraints:
/// - O(n + m) time, O(1) extra memory. Recursion uses memory too and counts, though the
///   tests cannot detect it.
/// - Each list can be 100,000 nodes long. On equal values either node may come first.
///
/// Before coding, answer in chat:
/// 1. Which node can be the head of the result?
/// 2. At each step, what are the only candidates for the next node?
/// 3. What happens when one list runs out first?
/// </summary>
public static class MergeTwoLists
{
    public static ListNode? Solve(ListNode? a, ListNode? b) =>
        throw new NotImplementedException();
}
