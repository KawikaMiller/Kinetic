namespace Drills.Algorithms;

/// <summary>
/// Subsets and Permutations
///
/// Both methods take an array of different integers.
/// - Subsets(nums) returns every selection of the numbers, including the empty one and all of
///   them. The order of the numbers inside a selection does not matter.
/// - Permutations(nums) returns every way of putting all the numbers in a row. Here the order
///   inside each row is the point.
/// In both, each result appears exactly once, and the results may be listed in any order.
///
/// - Subsets([1,2,3])      -> [[], [1], [2], [3], [1,2], [1,3], [2,3], [1,2,3]]
/// - Permutations([1,2,3]) -> [[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]
/// - Subsets([])           -> [[]]   (Permutations([]) is [[]] too)
///
/// Constraints: the numbers are all different, may be negative and in any order. Each result is
/// its own array. Do not change the input. The biggest tests use 16 numbers for Subsets and 8
/// for Permutations.
///
/// Before coding, answer in chat: how many results should each return for n numbers?
/// What does that mean for the best possible running time?
/// </summary>
public static class SubsetsPermutations
{
    public static int[][] Subsets(int[] nums) => throw new NotImplementedException();

    public static int[][] Permutations(int[] nums) => throw new NotImplementedException();
}
