using System.Diagnostics;

namespace Drills.Builds;

[Trait("Phase", "4")]
public class MinHeapTests
{
    private const int Large = 200_000;
    private const int Huge = 1_000_000;

    private static MinHeap Holding(params int[] values)
    {
        var heap = new MinHeap();
        foreach (var value in values) heap.Push(value);
        return heap;
    }

    /// <summary>Pops everything, checking Count on the way down.</summary>
    private static int[] Drain(MinHeap heap)
    {
        var result = new List<int>();
        for (var left = heap.Count; left > 0; left--)
        {
            Assert.Equal(left, heap.Count);
            result.Add(heap.Pop());
        }
        Assert.Equal(0, heap.Count);
        return [.. result];
    }

    [Fact]
    public void NewHeapIsEmpty() => Assert.Equal(0, new MinHeap().Count);

    [Fact]
    public void PopOnEmpty_Throws()
    {
        var heap = new MinHeap();
        Assert.Throws<InvalidOperationException>(() => heap.Pop());
    }

    [Fact]
    public void PeekOnEmpty_Throws()
    {
        var heap = new MinHeap();
        Assert.Throws<InvalidOperationException>(() => heap.Peek());
    }

    [Fact]
    public void OneNumber()
    {
        var heap = Holding(7);
        Assert.Equal(1, heap.Count);
        Assert.Equal(7, heap.Peek());
        Assert.Equal(7, heap.Pop());
        Assert.Equal(0, heap.Count);
    }

    [Fact]
    public void PeekLeavesTheSmallest()
    {
        var heap = Holding(5, 2, 8);
        Assert.Equal(2, heap.Peek());
        Assert.Equal(2, heap.Peek());
        Assert.Equal(3, heap.Count);
    }

    [Fact]
    public void SmallerNumberIsNextOut()
    {
        var heap = Holding(5);
        Assert.Equal(5, heap.Peek());
        heap.Push(9);
        Assert.Equal(5, heap.Peek());
        heap.Push(1);
        Assert.Equal(1, heap.Peek());
    }

    [Theory]
    [InlineData(new[] { 1, 2, 3, 4, 5, 6, 7 })]                   // rising
    [InlineData(new[] { 7, 6, 5, 4, 3, 2, 1 })]                   // falling
    [InlineData(new[] { 5, 3, 9, 1, 7, 2, 8, 4, 6 })]             // mixed
    [InlineData(new[] { 4, 1, 4, 1, 4, 2 })]                      // duplicates
    [InlineData(new[] { 3, 3, 3, 3 })]
    [InlineData(new[] { 0, -5, 3, -1, -5, 2 })]
    [InlineData(new[] { 0, int.MaxValue, int.MinValue, int.MaxValue, int.MinValue })]
    public void ComesBackSmallestFirst(int[] values) =>
        Assert.Equal(values.Order().ToArray(), Drain(Holding(values)));

    [Fact]
    public void WorksAfterBeingEmptiedAndAfterAnError()
    {
        var heap = Holding(2, 1);
        Drain(heap);
        Assert.Throws<InvalidOperationException>(() => heap.Pop());
        Assert.Throws<InvalidOperationException>(() => heap.Peek());
        heap.Push(9);
        heap.Push(4);
        Assert.Equal(2, heap.Count);
        Assert.Equal(new[] { 4, 9 }, Drain(heap));
    }

    [Fact]
    public void TwoHeapsAreIndependent()
    {
        var first = Holding(5);
        var second = Holding(1);
        Assert.Equal(5, first.Peek());
        Assert.Equal(1, second.Peek());
    }

    [Fact]
    public void EverySizeUpTo60ComesBackInOrder()
    {
        var random = new Random(11);
        for (var size = 0; size <= 60; size++)
        {
            var values = Enumerable.Range(0, size).Select(_ => random.Next(-10, 10)).ToArray();
            Assert.Equal(values.Order().ToArray(), Drain(Holding(values)));
        }
    }

    [Fact]
    public void RandomOperationsAgreeWithAPlainList()
    {
        var random = new Random(2024);
        for (var round = 0; round < 50; round++)
        {
            var heap = new MinHeap();
            // The plain list is slow but obviously right: its smallest is Min() of what it holds.
            var held = new List<int>();
            for (var step = 0; step < 200; step++)
            {
                var choice = random.Next(10);
                if (choice < 5 || held.Count == 0)
                {
                    var value = random.Next(-25, 25);
                    heap.Push(value);
                    held.Add(value);
                }
                else if (choice < 8)
                {
                    var smallest = held.Min();
                    Assert.Equal(smallest, heap.Pop());
                    held.Remove(smallest);
                }
                else
                {
                    Assert.Equal(held.Min(), heap.Peek());
                }
                Assert.Equal(held.Count, heap.Count);
            }
        }
    }

    private static void CheckLarge(int count, Func<int, int> valueAt)
    {
        var heap = new MinHeap();
        var wrong = 0;
        var clock = Stopwatch.StartNew();
        // checked now and then, so work that is far too slow ends with a message instead of running on
        void InTime(int i)
        {
            if (i % 1_000 == 0) Assert.True(clock.ElapsedMilliseconds < 3000, "still going after 3000 ms");
        }
        for (var i = 0; i < count; i++)
        {
            heap.Push(valueAt(i));
            InTime(i);
        }
        for (var i = 0; i < count; i++)
        {
            if (heap.Pop() != i) wrong++;
            InTime(i);
        }
        Assert.True(clock.ElapsedMilliseconds < 3000, $"took {clock.ElapsedMilliseconds} ms");
        Assert.Equal(0, wrong);
        Assert.Equal(0, heap.Count);
    }

    // 7919 shares no factor with 1,000,000, so this is every number from 0 to 999,999 once, out of order.
    // The product needs a long: it passes int.MaxValue.
    [Fact]
    public void HugeShuffled_IsFast() => CheckLarge(Huge, i => (int)(i * 7919L % Huge));

    [Fact]
    public void LargeRising_IsFast() => CheckLarge(Large, i => i);

    [Fact]
    public void LargeFalling_IsFast() => CheckLarge(Large, i => Large - 1 - i);
}
