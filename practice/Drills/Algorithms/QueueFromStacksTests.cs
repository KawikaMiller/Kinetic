namespace Drills.Algorithms;

[Trait("Phase", "2")]
public class QueueFromStacksTests
{
    /// <summary>Generous: the limit is on the total, so it only trips when the cost per item grows.</summary>
    private const int MovesPerItem = 6;
    private const int MaxStacks = 2;

    /// <summary>Stacks handed to one queue, with a shared count of the pushes and pops made on them.</summary>
    private sealed class StackSupply
    {
        private readonly List<CountingStack> _stacks = [];

        public int Moves { get; private set; }
        public int Created => _stacks.Count;
        public int[] Held => _stacks.SelectMany(s => s.Items).Order().ToArray();

        public QueueFromStacks<int>.IStack Create()
        {
            var stack = new CountingStack(this);
            _stacks.Add(stack);
            return stack;
        }

        private sealed class CountingStack(StackSupply supply) : QueueFromStacks<int>.IStack
        {
            private readonly Stack<int> _items = new();

            public IEnumerable<int> Items => _items;
            public int Count => _items.Count;

            public void Push(int item)
            {
                supply.Moves++;
                _items.Push(item);
            }

            public int Pop()
            {
                var item = _items.Pop();
                supply.Moves++;
                return item;
            }

            public int Peek() => _items.Peek();
        }
    }

    private static (QueueFromStacks<int> Queue, StackSupply Supply) Create()
    {
        var supply = new StackSupply();
        return (new QueueFromStacks<int>(supply.Create), supply);
    }

    private static void AssertFewMoves(int moves, int enqueued) =>
        Assert.True(
            moves <= MovesPerItem * enqueued,
            $"{moves} stack pushes and pops for {enqueued} items enqueued is more than a constant amount per item");

    [Fact]
    public void NewQueue_IsEmpty() => Assert.Equal(0, Create().Queue.Count);

    [Fact]
    public void Dequeue_OnEmpty_Throws()
    {
        var (queue, _) = Create();
        Assert.Throws<InvalidOperationException>(() => queue.Dequeue());
    }

    [Fact]
    public void Peek_OnEmpty_Throws()
    {
        var (queue, _) = Create();
        Assert.Throws<InvalidOperationException>(() => queue.Peek());
    }

    [Fact]
    public void OneItem_InThenOut()
    {
        var (queue, _) = Create();
        queue.Enqueue(7);
        Assert.Equal(1, queue.Count);
        Assert.Equal(7, queue.Peek());
        Assert.Equal(7, queue.Dequeue());
        Assert.Equal(0, queue.Count);
    }

    [Fact]
    public void FirstIn_FirstOut()
    {
        var (queue, _) = Create();
        foreach (var v in new[] { 1, 2, 3 }) queue.Enqueue(v);
        Assert.Equal(1, queue.Dequeue());
        Assert.Equal(2, queue.Dequeue());
        Assert.Equal(3, queue.Dequeue());
    }

    [Fact]
    public void EnqueueBetweenDequeues_KeepsTheOrder()
    {
        var (queue, _) = Create();
        queue.Enqueue(1);
        queue.Enqueue(2);
        Assert.Equal(1, queue.Dequeue());
        queue.Enqueue(3);
        queue.Enqueue(4);
        Assert.Equal(2, queue.Dequeue());
        queue.Enqueue(5);
        Assert.Equal(3, queue.Dequeue());
        Assert.Equal(4, queue.Dequeue());
        Assert.Equal(5, queue.Dequeue());
        Assert.Equal(0, queue.Count);
    }

    [Fact]
    public void Peek_DoesNotRemoveOrReorder()
    {
        var (queue, _) = Create();
        queue.Enqueue(1);
        queue.Enqueue(2);
        Assert.Equal(1, queue.Peek());
        Assert.Equal(1, queue.Peek());
        Assert.Equal(2, queue.Count);
        queue.Enqueue(3);
        Assert.Equal(1, queue.Dequeue());
        Assert.Equal(2, queue.Dequeue());
        Assert.Equal(3, queue.Dequeue());
    }

    [Fact]
    public void Duplicates_Zero_AndNegatives()
    {
        var (queue, _) = Create();
        foreach (var v in new[] { 0, -1, 0, -1 }) queue.Enqueue(v);
        Assert.Equal(0, queue.Dequeue());
        Assert.Equal(-1, queue.Dequeue());
        Assert.Equal(0, queue.Dequeue());
        Assert.Equal(-1, queue.Dequeue());
    }

    [Fact]
    public void DrainedQueue_Throws_ThenWorksAgain()
    {
        var (queue, _) = Create();
        queue.Enqueue(1);
        queue.Dequeue();
        Assert.Throws<InvalidOperationException>(() => queue.Dequeue());
        Assert.Throws<InvalidOperationException>(() => queue.Peek());
        Assert.Equal(0, queue.Count);
        queue.Enqueue(2);
        Assert.Equal(2, queue.Dequeue());
    }

    [Fact]
    public void TwoQueues_DoNotShareItems()
    {
        var (first, _) = Create();
        var (second, _) = Create();
        first.Enqueue(1);
        second.Enqueue(2);
        Assert.Equal(1, first.Count);
        Assert.Equal(1, first.Dequeue());
        Assert.Equal(2, second.Dequeue());
    }

    [Fact]
    public void Items_LiveInAtMostTwoStacks()
    {
        var (queue, supply) = Create();
        var queued = new List<int>(); // what the queue should hold, front first

        void Check(string step)
        {
            var expected = queued.Order().ToArray();
            var held = supply.Held;
            Assert.True(
                expected.SequenceEqual(held),
                $"values held in your stacks after {step}: expected [{string.Join(", ", expected)}], got [{string.Join(", ", held)}]");
            Assert.True(supply.Created <= MaxStacks, $"createStack was called {supply.Created} times, at most {MaxStacks} allowed");
        }

        void Enqueue(int value)
        {
            queue.Enqueue(value);
            queued.Add(value);
            Check($"Enqueue({value})");
        }

        void Dequeue()
        {
            var expected = queued[0];
            queued.RemoveAt(0);
            Assert.Equal(expected, queue.Dequeue());
            Check($"Dequeue() of {expected}");
        }

        foreach (var v in new[] { 1, 2, 3, 4 }) Enqueue(v);
        Assert.Equal(1, queue.Peek());
        Check("Peek()");
        Dequeue();
        Enqueue(5);
        Dequeue();
        Enqueue(6);
        while (queued.Count > 0) Dequeue();
    }

    [Fact]
    public void Cost_FillThenDrain()
    {
        var (queue, supply) = Create();
        const int n = 2000;
        for (var i = 0; i < n; i++) queue.Enqueue(i);
        for (var i = 0; i < n; i++) Assert.Equal(i, queue.Dequeue());
        AssertFewMoves(supply.Moves, n);
    }

    [Fact]
    public void Cost_AlternatingWithABacklog()
    {
        var (queue, supply) = Create();
        const int backlog = 1000;
        const int rounds = 4000;
        for (var i = 0; i < backlog; i++) queue.Enqueue(i);
        for (var i = 0; i < rounds; i++)
        {
            queue.Enqueue(backlog + i);
            Assert.Equal(i, queue.Dequeue());
        }
        Assert.Equal(backlog, queue.Count);
        AssertFewMoves(supply.Moves, backlog + rounds);
    }

    [Fact]
    public void Cost_PeekingAgainAndAgain()
    {
        var (queue, supply) = Create();
        const int n = 2000;
        for (var i = 0; i < n; i++) queue.Enqueue(i);
        for (var i = 0; i < n; i++) Assert.Equal(0, queue.Peek());
        AssertFewMoves(supply.Moves, n);
    }
}
