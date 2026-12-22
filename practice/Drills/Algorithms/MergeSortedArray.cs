namespace Drills.Algorithms;

/// <summary>
/// Merge Sorted Array.
///
/// nums1 and nums2 are each sorted in non-decreasing order. nums1 has length m + n: its first m
/// elements are real values and the last n are empty slots. nums2 has exactly n elements.
///
/// Merge nums2 into nums1 so that nums1 holds all m + n values in sorted order.
/// Change nums1 in place.
///
/// - [1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3  ->  nums1 is [1, 2, 2, 3, 5, 6]
/// - [0], 0, [1], 1                       ->  nums1 is [1]
/// - [1], 1, [], 0                        ->  nums1 is [1]
///
/// - Whatever sits in the empty slots is meaningless: often 0, but do not rely on that.
/// - Real values may be negative, zero or repeated.
/// - Do not change nums2.
/// - It has to be O(m + n): the biggest tests have m = n = 600,000. The tests cannot tell O(m + n)
///   from sorting everything: check it yourself, or ask for a code review.
/// - Use O(1) extra space, so no copies of either array.
///
/// Before coding, answer in chat: what is the simplest correct solution, and what does it cost in
/// time and space? Since you write into nums1, which values are at risk of being lost?
/// </summary>
public static class MergeSortedArray
{
    public static void Merge(int[] nums1, int m, int[] nums2, int n)
    {
        throw new NotImplementedException();
    }
}
