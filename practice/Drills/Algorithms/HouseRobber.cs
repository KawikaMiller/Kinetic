namespace Drills.Algorithms;

/// <summary>
/// House Robber
///
/// Houses stand in a row and nums[i] is the money in house i. Take from any houses you like,
/// but never from two neighbours. Return the largest total you can take.
///
/// - [1, 2, 3, 1]    -> 4    (1 + 3)
/// - [2, 7, 9, 3, 1] -> 12   (2 + 9 + 1)
/// - [2, 1, 1, 2]    -> 4    (the two ends)
/// - []              -> 0
/// - a negative amount -> throw ArgumentOutOfRangeException
///
/// Constraints: up to 5,000 houses, each holding 0 to 1,000,000,000 (totals need a long).
/// Do not change the input. Work that grows exponentially will not finish.
///
/// Before coding, answer in chat: roughly how many selections exist for 40 houses? Find a small
/// row where taking every other house is not the best.
/// </summary>
public static class HouseRobber
{
    public static long Solve(int[] nums) => throw new NotImplementedException();
}
