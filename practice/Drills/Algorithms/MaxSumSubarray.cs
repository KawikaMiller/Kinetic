using System.Numerics;

namespace Drills.Algorithms;

/// <summary>
/// Day 1, Drill 3: Maximum Sum of a Subarray of Size K (fixed sliding window)
///
/// Given an array <paramref name="nums"/> and a window size <paramref name="k"/>,
/// return the largest sum of any <paramref name="k"/> consecutive elements.
///
/// - [2, 1, 5, 1, 3, 2], k = 3 -> 9   (5 + 1 + 3)
/// - nums may contain negatives.
/// - If k &lt;= 0 or k &gt; nums.Length, throw ArgumentOutOfRangeException.
///
/// Constraint: O(n) time, O(1) extra space.
///
/// Before coding: what is the brute-force time? When the window moves one step right,
/// what leaves, what enters, and how much of the old sum can you reuse?
/// </summary>
public static class MaxSumSubarray
{
    public static int Solve(int[] nums, int k)
    {
        if(k > nums.Length || k <= 0) throw new ArgumentOutOfRangeException(nameof(k), "The window size, `k`, cannot be larger than the array length OR less than or equal to 0.");

        int currentSum = 0;

        // initialize the starting sum values based on the first window size
        for (var i = 0; i < k; i++)
        {
            currentSum += nums[i];
        }

        // initialize the largestSum to the only sum that we have encountered so far.
        int largestSum = currentSum;

        int right = k; // end of window is k

        while(right < nums.Length)
        {
            currentSum -= nums[right - k]; //remove the previous left value from the sum
            currentSum += nums[right]; //add the current right value to the sum

            // set the `largestSum` to whichever value is bigger
            largestSum = Math.Max(currentSum, largestSum);

            // slide the window
            right++;
        }

        return largestSum;

    }
}
