namespace Drills.Algorithms;

/// <summary>
/// Binary Search
///
/// `nums` is sorted in ascending order and may repeat values. Return the index of `target`,
/// or -1 if it is not there. If it appears more than once, return the LOWEST index.
///
/// - [-1, 0, 3, 5, 9, 12], 9 -> 4
/// - [-1, 0, 3, 5, 9, 12], 2 -> -1
/// - [1, 2, 2, 2, 3], 2      -> 1
/// - [], 1                   -> -1
///
/// Constraints:
/// - Must be O(log n), even when `target` repeats many times. The large tests count element reads.
/// - Write the search yourself.
///
/// Before coding, answer in chat:
/// 1. After reading one element, what do you know about all the others?
/// 2. The element you read equals `target`. Are you done?
/// 3. On empty, one-element and two-element inputs, does your loop finish?
/// </summary>
public static class BinarySearch
{
    public static int Solve(IReadOnlyList<int> nums, int target) =>
        throw new NotImplementedException();
}
