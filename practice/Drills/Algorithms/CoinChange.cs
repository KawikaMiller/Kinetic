namespace Drills.Algorithms;

/// <summary>
/// Coin Change
///
/// You have an unlimited supply of each coin value in coins. Return the fewest coins that add
/// up to exactly amount, or -1 if no combination does.
///
/// - [1, 2, 5], 11 -> 3    (5 + 5 + 1)
/// - [2], 3        -> -1
/// - [1, 3, 4], 6  -> 2    (3 + 3)
/// - [], 0         -> 0    (amount 0 needs no coins)
/// - amount &lt; 0, or a coin of 0 or less -> throw ArgumentOutOfRangeException
///
/// Constraints: amount &lt;= 5,000; at most 100 coin values, in any order, possibly repeated,
/// each any positive int. Do not change the input. Work that grows exponentially with amount
/// will not finish.
///
/// Before coding, answer in chat: give coins where always taking the biggest one that fits is
/// not the best. What running time do you think is possible?
/// </summary>
public static class CoinChange
{
    public static int Solve(int[] coins, int amount) => throw new NotImplementedException();
}
