namespace Drills.Algorithms;

/// <summary>
/// Jump Game
///
/// You start on the first element of nums. From position i you may move forward any number of
/// positions from 1 up to nums[i]. Return whether you can reach the last position.
///
/// - [2, 3, 1, 1, 4] -> true
/// - [3, 2, 1, 0, 4] -> false   (every route ends on the 0)
/// - [0]             -> true    (already on the last position)
/// - []              -> throw ArgumentException
///
/// Constraints: values are 0 to int.MaxValue. Do not change the input.
/// Must be O(n) time and O(1) extra space; the biggest tests have 100,000 positions.
/// (The large tests also measure what your method allocates.)
///
/// Before coding, answer in chat: what must be true for the answer to be false? Make up two
/// long arrays, one for each answer, that look alike at a glance. How do you tell them apart?
/// </summary>
public static class JumpGame
{
    public static bool Solve(int[] nums) => throw new NotImplementedException();
}
