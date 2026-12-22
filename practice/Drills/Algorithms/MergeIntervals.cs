namespace Drills.Algorithms;

/// <summary>
/// Merge Intervals
///
/// Each interval is a pair { start, end } that includes both ends. Given intervals in any order,
/// combine all that overlap or touch, and return the result sorted by start.
///
/// - [[1,3],[2,6],[8,10],[15,18]] -> [[1,6],[8,10],[15,18]]
/// - [[4,5],[1,4]]                -> [[1,5]]          (a shared endpoint touches)
/// - [[1,2],[3,4]]                -> [[1,2],[3,4]]    (a gap keeps them apart)
/// - []                           -> []
/// - a start greater than its end -> throw ArgumentException
///
/// Constraints: ends are any int. Do not change the input, neither the outer array nor the
/// pairs. Must be O(n log n); the biggest test has 100,000 intervals.
///
/// Before coding, answer in chat: list the ways two intervals can sit relative to each other.
/// Which of them combine?
/// </summary>
public static class MergeIntervals
{
    public static int[][] Solve(int[][] intervals) => throw new NotImplementedException();
}
