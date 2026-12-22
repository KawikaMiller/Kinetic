namespace Drills.Algorithms;

/// <summary>
/// Phase 4: Kth Largest Element
///
/// Return the <paramref name="k"/>th largest value in <paramref name="nums"/>: the one in position k
/// (counting from 1) if the array were sorted from largest to smallest. Repeated values each take
/// their own position (it is not the kth largest distinct value).
///
/// - [3, 2, 1, 5, 6, 4], k = 2          -> 5
/// - [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4 -> 4
/// - [7], k = 1                         -> 7
///
/// - Throw ArgumentOutOfRangeException when k is below 1 or above the length.
/// - Don't modify nums. Values are any int.
///
/// Constraint: the biggest test has 1,000,000 numbers with k in the middle; some large ones are already
/// in order.
///
/// Before coding, answer in chat: what does the simplest correct approach cost, and which of its work
/// does the question not ask for? How does your plan's cost change with a tiny k versus k = n / 2?
/// </summary>
public static class KthLargest
{
    public static int Solve(int[] nums, int k) => throw new NotImplementedException();
}
