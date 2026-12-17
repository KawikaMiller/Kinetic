namespace Drills.Algorithms;

/// <summary>
/// Day 1, Drill 1: Two Sum
///
/// Given an array of integers <paramref name="nums"/> and an integer <paramref name="target"/>,
/// return the indices of the two numbers that add up to target.
///
/// - Exactly one valid answer exists.
/// - You may not use the same element twice.
/// - Return the indices in ascending order, e.g. [0, 2].
/// - nums may contain negatives and duplicates.
///
/// Before coding: what is the brute-force complexity? What would you trade to beat it?
/// </summary>
public static class TwoSum
{
    public static int[] Solve(int[] nums, int target)
    {
        var map = new Dictionary<int, int>();
 

        for(int i = 0; i < nums.Length; i++)
        {
            var diff = target - nums[i];
            
            bool foundValue = map.TryGetValue(diff, out int value);

            if (foundValue)
            {
                return [value, i];
            }
            else
            {
                map.TryAdd(nums[i], i);
            }
        }

        throw new InvalidOperationException("Unable to solve with the given arguments.");
    }
}
