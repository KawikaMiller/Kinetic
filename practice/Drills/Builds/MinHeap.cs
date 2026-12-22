namespace Drills.Builds;

/// <summary>
/// Phase 4 build: a min-heap of ints, written from scratch.
///
/// A collection you can keep adding numbers to, which always hands back the smallest it holds.
///
/// - Push(value): add a number. Equal numbers are kept separately.
/// - Pop(): remove and return the smallest.
/// - Peek(): return the smallest without removing it.
/// - Count: how many numbers are held.
/// - Pop and Peek on an empty heap throw InvalidOperationException; the heap stays usable.
///
/// - Push 5, 2, 8: Peek() -> 2 (Count 3), then Pop() -> 2, Pop() -> 5
///
/// Constraints: Push and Pop are O(log n); Peek and Count are O(1). No PriorityQueue, SortedSet or
/// anything else that keeps order for you.
///
/// Before coding, answer in chat: what would Push cost if you kept everything sorted, and Pop if you
/// kept it in any order? How much order do you really need to keep?
/// </summary>
public class MinHeap
{
    public MinHeap() => throw new NotImplementedException();

    public int Count => throw new NotImplementedException();

    public void Push(int value) => throw new NotImplementedException();

    public int Pop() => throw new NotImplementedException();

    public int Peek() => throw new NotImplementedException();
}
