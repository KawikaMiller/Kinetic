namespace Drills.Systems;

/// <summary>
/// A counter that stays correct when many threads use it at once.
///
/// - Increment():          add one.
/// - Add(amount):          add any integer, which may be negative or zero.
/// - TryIncrement(limit):  add one only if the count is below limit; return whether it did.
/// - Value:                the current count.
///
/// Example: two threads each call Increment() on a new counter: Value is 2, every time.
/// Example: three threads each call TryIncrement(2): Value is 2 and exactly two got true.
///
/// The tests use real threads and repeat each race many times.
///
/// Before coding, answer in chat: what steps does one increment take, and what can another
/// thread do between them? Which members decide something based on what they read?
/// </summary>
public class Counter
{
    public Counter(int start = 0)
    {
        throw new NotImplementedException();
    }

    public int Value => throw new NotImplementedException();

    public void Increment() => throw new NotImplementedException();

    public void Add(int amount) => throw new NotImplementedException();

    public bool TryIncrement(int limit) => throw new NotImplementedException();
}
