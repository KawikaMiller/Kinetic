namespace Drills.Systems;

/// <summary>
/// Run an async piece of work for every item, with no more than limit calls unfinished at once.
///
/// MapAsync(items, limit, work) completes with the results in the same order as the items.
///
/// - Calls start in item order.
/// - Whenever a call finishes and items are left, the next starts without waiting for the others.
/// - If a call fails, the returned task fails with that exception (at once, or after the calls
///   already running have finished) and no further calls are started.
/// - limit below 1: ArgumentOutOfRangeException.
/// - Don't modify items. Don't block a thread while waiting.
///
/// Example: MapAsync([1, 2, 3], 2, work) starts calls for 1 and 2; 3 starts when either finishes.
/// Example: MapAsync([], 3, work) completes with an empty array and never calls work.
///
/// Don't use Parallel.ForEachAsync or a dataflow library: the limiting is the exercise.
///
/// Before coding, answer in chat: after one call finishes, what decides which item runs next,
/// and who starts it? What happens to the other calls when one fails?
/// </summary>
public static class FanOut
{
    public static Task<TResult[]> MapAsync<T, TResult>(IReadOnlyList<T> items, int limit, Func<T, Task<TResult>> work) =>
        throw new NotImplementedException();
}
