namespace Drills.Systems;

/// <summary>
/// Keeps the most recent Capacity items of a stream.
///
/// - Push(item):          adds one; when full, the oldest item is dropped to make room.
/// - TryPop(out item):    removes the oldest item. False when empty.
/// - TryPeek(out item):   the oldest item without removing it. False when empty.
/// - Count, Capacity:     items held now, and the most that can be held.
/// - ToArray():           a new array of the items, oldest first.
///
/// Constructor: capacity must be >= 1, otherwise throw ArgumentOutOfRangeException.
///
/// Example (capacity 3): push 1, 2, 3, 4: ToArray() is [2, 3, 4].
///
/// Storage is sized once, in the constructor. Push, TryPop and TryPeek must each be O(1).
/// Use an array of your own, not Queue&lt;T&gt; or another collection that does this for you.
///
/// Before coding, answer in chat: removing the oldest item must cost the same however many items
/// there are; what does that rule out? How do you tell a full buffer from an empty one?
/// </summary>
public class RingBuffer<T>
{
    public RingBuffer(int capacity)
    {
        throw new NotImplementedException();
    }

    public int Count => throw new NotImplementedException();

    public int Capacity => throw new NotImplementedException();

    public void Push(T item) => throw new NotImplementedException();

    public bool TryPop(out T item) => throw new NotImplementedException();

    public bool TryPeek(out T item) => throw new NotImplementedException();

    public T[] ToArray() => throw new NotImplementedException();
}
