using System.Diagnostics;

namespace Drills.Systems;

[Trait("Phase", "7")]
public class RingBufferTests
{
    private static RingBuffer<int> Filled(int capacity, params int[] items)
    {
        var ring = new RingBuffer<int>(capacity);
        foreach (var item in items) ring.Push(item);
        return ring;
    }

    private static int Pop(RingBuffer<int> ring)
    {
        Assert.True(ring.TryPop(out var item), "expected an item to pop");
        return item;
    }

    private static int Peek(RingBuffer<int> ring)
    {
        Assert.True(ring.TryPeek(out var item), "expected an item to peek at");
        return item;
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-3)]
    public void Constructor_CapacityBelowOne_Throws(int capacity) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => new RingBuffer<int>(capacity));

    [Fact]
    public void NewBuffer_IsEmpty()
    {
        var ring = new RingBuffer<int>(3);
        Assert.Equal(0, ring.Count);
        Assert.Equal(3, ring.Capacity);
        Assert.False(ring.TryPop(out _));
        Assert.False(ring.TryPeek(out _));
        Assert.Empty(ring.ToArray());
        Assert.Equal(0, ring.Count);
    }

    [Fact]
    public void Items_ComeOutOldestFirst()
    {
        var ring = Filled(3, 1, 2, 3);
        Assert.Equal(1, Pop(ring));
        Assert.Equal(2, Pop(ring));
        Assert.Equal(3, Pop(ring));
        Assert.False(ring.TryPop(out _));
        Assert.Equal(0, ring.Count);
    }

    [Fact]
    public void Push_WhenFull_DropsTheOldest()
    {
        var ring = Filled(3, 1, 2, 3, 4);
        Assert.Equal([2, 3, 4], ring.ToArray());
        Assert.Equal(3, ring.Count);
        Assert.Equal(2, Pop(ring));
        ring.Push(5);
        Assert.Equal([3, 4, 5], ring.ToArray());
    }

    [Fact]
    public void Peek_DoesNotRemove()
    {
        var ring = Filled(2, 7, 8);
        Assert.Equal(7, Peek(ring));
        Assert.Equal(7, Peek(ring));
        Assert.Equal(2, ring.Count);
    }

    [Fact]
    public void CapacityOne_KeepsOnlyTheNewest()
    {
        var ring = Filled(1, 1, 2, 3);
        Assert.Equal([3], ring.ToArray());
        Assert.Equal(3, Pop(ring));
        Assert.False(ring.TryPop(out _));
        ring.Push(4);
        Assert.Equal(4, Peek(ring));
    }

    [Fact]
    public void DuplicatesZeroAndNegatives() => Assert.Equal([-1, -1, 0, 0], Filled(4, 0, -1, -1, 0, 0).ToArray());

    [Fact]
    public void EmptiedAndRefilled_ManyTimes()
    {
        var ring = new RingBuffer<int>(3);
        for (var round = 0; round < 10; round++)
        {
            ring.Push(round);
            ring.Push(round + 100);
            Assert.Equal([round, round + 100], ring.ToArray());
            Assert.Equal(round, Pop(ring));
            Assert.Equal(round + 100, Pop(ring));
            Assert.False(ring.TryPop(out _));
        }
    }

    [Fact]
    public void ToArray_ReturnsACopy()
    {
        var ring = Filled(3, 1, 2);
        var copy = ring.ToArray();
        copy[0] = 99;
        Assert.Equal([1, 2], ring.ToArray());
    }

    [Fact]
    public void LongMixOfPushesAndPops_MatchesASimpleModel()
    {
        var ring = new RingBuffer<int>(7);
        var model = new List<int>();
        for (var i = 0; i < 2_000; i++)
        {
            if (i * 7919 % 13 < 8)
            {
                ring.Push(i);
                model.Add(i);
                if (model.Count > 7) model.RemoveAt(0);
            }
            else if (model.Count == 0)
            {
                Assert.False(ring.TryPop(out _));
            }
            else
            {
                Assert.Equal(model[0], Pop(ring));
                model.RemoveAt(0);
            }
            Assert.Equal(model.Count, ring.Count);
            if (model.Count > 0) Assert.Equal(model[0], Peek(ring));
        }
        Assert.Equal(model, ring.ToArray());
    }

    [Fact]
    public void ThreeMillionPushes_StayFast()
    {
        var ring = new RingBuffer<int>(1_000_000);
        var clock = Stopwatch.StartNew();
        for (var i = 0; i < 3_000_000; i++)
        {
            ring.Push(i);
            if (i % 5 == 0) ring.TryPop(out _);
            // Checked often, so a slow answer is stopped soon instead of running for minutes.
            if (i % 64 == 0) Assert.True(clock.Elapsed < TimeSpan.FromSeconds(3), $"only {i} pushes done in 3 s");
        }
        Assert.Equal(1_000_000, ring.Count);
        Assert.Equal(2_000_000, Peek(ring));
    }
}
