namespace Drills.Builds;

/// <summary>
/// Build: a token-bucket rate limiter. It allows short bursts but holds callers to a steady rate.
/// The bucket holds at most `capacity` tokens, starts full, and refills at `refillPerSecond`.
///
/// - TryTake(n): spends n tokens and returns true, or returns false and spends nothing.
/// - Available: the number of whole tokens there right now.
///
/// Time comes only from the given TimeProvider. Refilling is continuous: after half a second at
/// 2 per second there is one more token, and fractions are never thrown away.
///
/// ArgumentOutOfRangeException when capacity &lt; 1, refillPerSecond &lt;= 0, or n &lt; 1.
///
///   capacity 3, 1 per second: TryTake() four times   -> true, true, true, false
///   ... 1 second passes; TryTake()                   -> true
///
/// Constraints: no timers. A call after a week of quiet must answer as fast as any other.
/// Asking for more than the capacity is allowed and always refused.
///
/// Before coding, answer in chat:
/// - Does anything need to happen between two calls?
/// - A caller asks every 50 ms at 10 tokens a second. What if each call drops the part-token?
/// </summary>
public class TokenBucket
{
    public TokenBucket(TimeProvider time, int capacity, double refillPerSecond) => throw new NotImplementedException();

    public bool TryTake(int n = 1) => throw new NotImplementedException();

    public int Available => throw new NotImplementedException();
}
