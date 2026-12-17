namespace Drills.Algorithms;

/// <summary>
/// Day 2, Drill 2: Subarray Sum Equals K (prefix sums + hash map)
///
/// Return the NUMBER of contiguous, non-empty subarrays of <paramref name="nums"/>
/// whose elements sum to <paramref name="k"/>.
///
/// - [1, 1, 1], k = 2   -> 2   ([1,1] at indices 0-1 and 1-2)
/// - [1, 2, 3], k = 3   -> 2   ([1,2] and [3])
/// - nums may contain negatives and zeros, and k may be negative or zero.
///   (So a sliding window will NOT work here. Why not?)
/// - Subarrays that cover the same values at different positions count separately.
///
/// Constraint: O(n) time. O(n) extra space is fine.
///
/// Before coding, answer in chat:
/// 1. Brute force: what is the time (state it) and the space? You can get O(n^2)
///    time without even building a prefix array. How?
/// 2. Using what you learned in Range Sum Query: if P[j] - P[i] is the sum of
///    nums[i..j-1], and you want that to equal k, what must P[i] equal for a
///    given j?
/// 3. Which data structure answers "how many earlier prefix sums equal X?" in O(1)?
/// 4. What does your structure contain BEFORE you look at the first element, and
///    why? (Hint: think about [3], k = 3.)
/// 5. Order of operations at each step: do you look up first, or insert the
///    current prefix first? What breaks with k = 0 if you get it wrong?
/// </summary>
public static class SubarraySumEqualsK
{
    public static int Solve(int[] nums, int k)
    {
        // Keeps track of how many occurences we've seen the value of various prefix values
        var tallyBoard = new Dictionary<int, int>();

        // single total running value representing P[j] without having to make a prefix array
        var runningTotalPrefixSum = 0;

        // how many times we have a subarray who's sum equals `k`
        var runningTally = 0;

        tallyBoard[0] = 1;

        for(var i = 0; i < nums.Length; i++)
        {
            runningTotalPrefixSum += nums[i];
            var lookupKey = runningTotalPrefixSum - k;

            tallyBoard.TryGetValue(lookupKey, out int lookupOccurences);

            runningTally += lookupOccurences;

            tallyBoard.TryGetValue(runningTotalPrefixSum, out int prefixSumOccurences);

            tallyBoard[runningTotalPrefixSum] = prefixSumOccurences + 1;
        }

        return runningTally;
    }
}
