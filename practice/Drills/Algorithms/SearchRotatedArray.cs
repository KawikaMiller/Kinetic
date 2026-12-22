namespace Drills.Algorithms;

/// <summary>
/// Search in a Rotated Array
///
/// An array of distinct integers was sorted ascending, then some elements (possibly none) were
/// moved from the front to the back, keeping their order. Return the index of `target` in that
/// array, or -1. You are not told how far it was rotated.
///
/// - [4, 5, 6, 7, 0, 1, 2], 0 -> 4
/// - [4, 5, 6, 7, 0, 1, 2], 3 -> -1
/// - [1, 3, 5, 7], 7          -> 3   (rotated by zero)
/// - [], 5                    -> -1
///
/// Constraint: must be O(log n). The large tests count element reads.
///
/// Before coding, answer in chat:
/// 1. Draw the values as a graph. What shape is it?
/// 2. What changes, and what stays the same, compared with an array that was never rotated?
/// 3. Which rotations would be easy to get wrong?
/// </summary>
public static class SearchRotatedArray
{
    public static int Solve(IReadOnlyList<int> nums, int target) =>
        throw new NotImplementedException();
}
