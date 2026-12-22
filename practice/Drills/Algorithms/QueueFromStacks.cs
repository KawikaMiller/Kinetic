namespace Drills.Algorithms;

/// <summary>
/// Queue from Two Stacks: a first-in, first-out queue when the only containers you have are stacks.
///
/// The constructor receives createStack, which returns a new empty <see cref="IStack"/>.
/// You may call it at most twice. Every item in the queue must be held in those stacks: no arrays,
/// lists or other collections of your own.
///
/// - Enqueue(item): add to the back.
/// - Dequeue():     remove the front item and return it.
/// - Peek():        return the front item without removing it.
/// - Count:         number of items queued.
///
/// Dequeue and Peek throw InvalidOperationException on an empty queue.
///
/// - Enqueue 1, 2: Dequeue() -> 1. Enqueue 3: Peek() -> 2.
///
/// - Each operation must be amortised O(1): over any run of operations, the total number of stack
///   pushes and pops stays proportional to the number of items enqueued. The tests count them.
/// - Two queues must not share stacks.
///
/// Before coding, answer in chat: in what order does a stack give items back, and in what order
/// must a queue? What does "amortised" allow that "worst case" does not?
/// </summary>
public class QueueFromStacks<T>
{
    /// <summary>The only container you may use. The tests supply it.</summary>
    public interface IStack
    {
        void Push(T item);

        /// <summary>Removes and returns the newest item. Throws InvalidOperationException when empty.</summary>
        T Pop();

        /// <summary>The newest item, left in place. Throws InvalidOperationException when empty.</summary>
        T Peek();

        int Count { get; }
    }

    public QueueFromStacks(Func<IStack> createStack)
    {
        throw new NotImplementedException();
    }

    public int Count => throw new NotImplementedException();

    public void Enqueue(T item)
    {
        throw new NotImplementedException();
    }

    public T Dequeue()
    {
        throw new NotImplementedException();
    }

    public T Peek()
    {
        throw new NotImplementedException();
    }
}
