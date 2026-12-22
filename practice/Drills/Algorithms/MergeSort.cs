namespace Drills.Algorithms;

/// <summary>
/// Merge Sort from Scratch
///
/// Return a new array holding `items` in the order given by `compare` (negative: a before b,
/// positive: a after b, zero: a tie). Items that tie keep their original order.
///
/// - [5, 2, 4, 1], ascending        -> [1, 2, 4, 5]
/// - [2, 9, 4], descending          -> [9, 4, 2]
/// - ["bb", "a", "cc"], by length   -> ["a", "bb", "cc"]
///
/// Constraints:
/// - No built-in sorting (Array.Sort, List.Sort, OrderBy, Order, SortedSet and friends).
///   The tests cannot see this, so it is on your honour.
/// - Must be O(n log n) on every input. The large tests count calls to `compare`.
/// - Do not change `items`.
///
/// Before coding, answer in chat:
/// 1. Comparing every item with every other costs what? What work is repeated?
/// 2. Given two piles that are each already sorted, how cheaply can you combine them?
/// 3. When two items tie, which must come out first?
/// </summary>
public static class MergeSort
{
    public static T[] Solve<T>(IReadOnlyList<T> items, Comparison<T> compare) =>
        throw new NotImplementedException();
}
