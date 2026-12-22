namespace Drills.Craft;

/// <summary>
/// A cache with expiry. Time comes only from the given TimeProvider.
///
/// - Set(key, value, ttl?): the value lives for its own ttl when given, otherwise the cache's.
///   Setting a key again replaces the value and starts its life over.
/// - TryGet(key, out value): false when there is none or it has expired. Reading does not extend life.
/// - Count: entries still alive.
/// - GetOrLoadAsync(key, load): the live value if there is one; otherwise awaits load(), stores the
///   result for the cache's ttl (counted from when the load finished) and returns it. If load fails,
///   the same exception comes out and nothing is stored.
///
/// ArgumentOutOfRangeException for a ttl that is not above zero (constructor and Set).
///
///   ttl 100 ms: Set("a", 1); 99 ms pass; TryGet("a")   -> true, 1
///   ... 1 ms more; TryGet("a")                         -> false
///
/// Constraints: no timers. TryGet and Set must be O(1). Overlapping GetOrLoadAsync calls may each
/// call load; sharing one load is not required.
///
/// Before coding, answer in chat:
/// - When does an expired entry have to be noticed: the moment it expires, or later?
/// - Why would a failed load be a bad thing to remember?
/// </summary>
public class TtlCache<TKey, TValue> where TKey : notnull
{
    public TtlCache(TimeProvider time, TimeSpan ttl) => throw new NotImplementedException();

    public int Count => throw new NotImplementedException();

    public void Set(TKey key, TValue value, TimeSpan? ttl = null) => throw new NotImplementedException();

    public bool TryGet(TKey key, out TValue value) => throw new NotImplementedException();

    public Task<TValue> GetOrLoadAsync(TKey key, Func<Task<TValue>> load) => throw new NotImplementedException();
}
