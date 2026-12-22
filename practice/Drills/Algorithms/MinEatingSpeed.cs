namespace Drills.Algorithms;

/// <summary>
/// Minimum Eating Speed
///
/// `piles[i]` is the number of bananas in pile i. A monkey eats at a fixed speed of k bananas per
/// hour. Each hour it picks one pile and eats up to k from it; a smaller pile is finished and
/// nothing else is eaten that hour. Return the smallest whole k that finishes within `hours`.
///
/// - [3, 6, 7, 11], 8        -> 4   (1 + 2 + 2 + 3 = 8 hours)
/// - [30, 11, 23, 4, 20], 5  -> 30
/// - [30, 11, 23, 4, 20], 6  -> 23
///
/// Constraints:
/// - Every pile is between 1 and 1,000,000,000.
/// - Throw ArgumentException (or a subclass) if there are no piles or hours is less than the number of piles.
/// - Trying every speed in turn is too slow. The large tests count element reads.
///
/// Before coding, answer in chat:
/// 1. For one particular speed, how do you work out the hours needed, and how large can that get?
/// 2. What are the slowest and fastest speeds that could be the answer?
/// 3. For which inputs can you name the answer without any work at all?
/// </summary>
public static class MinEatingSpeed
{
    public static int Solve(IReadOnlyList<int> piles, int hours) =>
        throw new NotImplementedException();
}
