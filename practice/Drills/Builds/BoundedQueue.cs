namespace Drills.Builds;

/// <summary>
/// Build: a thread-safe, first-in first-out queue that holds at most capacity items.
///
/// - Put(item): adds the item, blocking the calling thread while the queue is full.
/// - Take():    removes and returns the oldest item, blocking while the queue is empty.
/// - Count:     items held now (items still waiting to get in are not counted).
///
/// Items leave in the order the queue accepted them. When several threads are waiting,
/// which one goes first is up to you.
///
/// Constructor: capacity must be >= 1, otherwise throw ArgumentOutOfRangeException.
///
/// Example (capacity 1): Put("a") returns; Put("b") blocks until another thread calls Take().
///
/// Don't use BlockingCollection&lt;T&gt; or System.Threading.Channels: building one is the exercise.
/// A waiting thread should sleep, not spin.
///
/// Before coding, answer in chat: who can be waiting when the queue is full, and when it is
/// empty? When a thread wakes up, what does it know for sure?
/// </summary>
public class BoundedQueue<T>
{
    public BoundedQueue(int capacity)
    {
        throw new NotImplementedException();
    }

    public int Count => throw new NotImplementedException();

    public void Put(T item) => throw new NotImplementedException();

    public T Take() => throw new NotImplementedException();
}
