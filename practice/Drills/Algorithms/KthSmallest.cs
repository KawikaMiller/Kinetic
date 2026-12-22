namespace Drills.Algorithms;

/// <summary>
/// Kth Smallest Element
///
/// Return the k-th smallest value in nums: the one that would sit at position k (counting from
/// 1) if the array were in ascending order. Repeated values each take their own position.
///
/// - [3, 2, 1, 5, 6, 4], k = 2          -> 2
/// - [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4 -> 3
/// - [7, 7, 7], k = 2                   -> 7
/// - k &lt; 1 or k > nums.Length           -> throw ArgumentOutOfRangeException
///
/// Constraints:
/// - You may rearrange nums, but not add, remove or change values.
/// - Aim for O(n) average time and no copy of the array. (A test measures what you allocate.)
/// - It must stay fast on sorted, reversed, all-equal and mostly repeated input of 100,000.
/// - Do not use a library sort or a priority queue: write the selection yourself.
///
/// Before coding, answer in chat: what does sorting everything give you that the question never
/// asks for? If you knew one value's final sorted position, what would that tell you?
/// </summary>
public static class KthSmallest
{
    public static int Solve(int[] nums, int k) => throw new NotImplementedException();
}
