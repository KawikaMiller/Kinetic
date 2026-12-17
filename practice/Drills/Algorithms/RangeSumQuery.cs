namespace Drills.Algorithms;

/// <summary>
/// Day 2, Drill 1: Range Sum Query, Immutable (prefix sums)
///
/// Build an object from an array once, then answer many queries:
/// SumRange(left, right) returns the sum of nums[left..right], both ends INCLUSIVE.
///
/// - nums = [-2, 0, 3, -5, 2, -1]
///   SumRange(0, 2) -> 1   (-2 + 0 + 3)
///   SumRange(2, 5) -> -1  (3 + -5 + 2 + -1)
///   SumRange(0, 5) -> -3
/// - If left &lt; 0, right &gt;= nums.Length, or left &gt; right, throw ArgumentOutOfRangeException.
/// - Sums can exceed int range: return long.
///
/// Constraint: constructor O(n), each SumRange O(1), O(n) extra space.
///
/// Before coding, answer in chat:
/// 1. Brute force: what is the cost of Q queries on an array of n elements?
/// 2. What could you precompute so any range sum becomes one subtraction?
/// 3. What should the answer be for left = 0, and how do you avoid an `if` for it?
/// </summary>
public class RangeSumQuery
{
    private readonly long[] _prefixSums;
    public RangeSumQuery(int[] nums)
    {
        if(nums == null) throw new ArgumentNullException(nameof(nums), "`nums` cannot be null");

        _prefixSums = new long[nums.Length + 1];

        for(var i = 1; i <= nums.Length; i++)
        {
            _prefixSums[i] = _prefixSums[i - 1] + nums[i - 1];
        }
    }

    public long SumRange(int left, int right)
    {
        if(left < 0 || left > right) throw new ArgumentOutOfRangeException(nameof(left), "`left` must be greater than or equal to 0 and less than or equal to `right`.");
        if(right >= (_prefixSums.Length - 1)) throw new ArgumentOutOfRangeException(nameof(right),"`right` must be less than length of `nums`");

        return _prefixSums[right + 1] - _prefixSums[left];
    }
}
