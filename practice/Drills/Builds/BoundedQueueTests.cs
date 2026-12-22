using System.Collections.Concurrent;
using Drills.Systems;

namespace Drills.Builds;

[Trait("Phase", "7")]
public class BoundedQueueTests
{
    private static RigThread Run(Action body) => RigThread.Start(body);

    private static void Put<T>(BoundedQueue<T> queue, T item) => Run(() => queue.Put(item)).MustFinish("Put");

    /// <summary>Count, read with a time limit: it may need whatever a waiting Put or Take is holding.</summary>
    private static int CountOf<T>(BoundedQueue<T> queue) => GuardedRun.Run(() => queue.Count);

    private static T Take<T>(BoundedQueue<T> queue)
    {
        T taken = default!;
        Run(() => taken = queue.Take()).MustFinish("Take");
        return taken;
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Constructor_CapacityBelowOne_Throws(int capacity) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => new BoundedQueue<int>(capacity));

    [Fact]
    public void NewQueue_IsEmpty() => Assert.Equal(0, CountOf(new BoundedQueue<int>(3)));

    [Fact]
    public void WithRoom_PutReturnsAtOnce_AndTakeReturnsTheItem()
    {
        var queue = new BoundedQueue<string>(2);
        Put(queue, "a");
        Assert.Equal(1, CountOf(queue));
        Assert.Equal("a", Take(queue));
        Assert.Equal(0, CountOf(queue));
    }

    [Fact]
    public void Items_ComeOutInTheOrderTheyWentIn()
    {
        var queue = new BoundedQueue<int>(5);
        int[] items = [3, -1, 3, 0, 9];
        foreach (var item in items) Put(queue, item);
        Assert.Equal(items, items.Select(_ => Take(queue)).ToArray());
    }

    [Fact]
    public void Take_OnEmptyQueue_WaitsForAPut()
    {
        var queue = new BoundedQueue<string>(1);
        var taken = "";
        var take = Run(() => taken = queue.Take());
        Assert.False(take.FinishesWithin(RigThread.Settle), "Take returned from an empty queue");

        Put(queue, "z");
        take.MustFinish("the waiting Take");
        Assert.Equal("z", taken);
        Assert.Equal(0, CountOf(queue));
    }

    [Fact]
    public void Put_OnFullQueue_WaitsForATake()
    {
        var queue = new BoundedQueue<string>(1);
        Put(queue, "a");
        var second = Run(() => queue.Put("b"));
        Assert.False(second.FinishesWithin(RigThread.Settle), "Put returned on a full queue");
        Assert.Equal(1, CountOf(queue));

        Assert.Equal("a", Take(queue));
        second.MustFinish("the waiting Put");
        Assert.Equal(1, CountOf(queue));
        Assert.Equal("b", Take(queue));
    }

    [Fact]
    public void EachTake_LetsInExactlyOneWaitingPut()
    {
        var queue = new BoundedQueue<string>(1);
        Put(queue, "a");
        RigThread[] puts = [Run(() => queue.Put("b")), Run(() => queue.Put("c"))];
        Thread.Sleep(RigThread.Settle);
        Assert.Equal(0, puts.Count(p => p.FinishesWithin(TimeSpan.Zero)));

        Assert.Equal("a", Take(queue));
        Thread.Sleep(RigThread.Settle);
        Assert.Equal(1, puts.Count(p => p.FinishesWithin(TimeSpan.Zero)));
        Assert.Equal(1, CountOf(queue));

        string[] rest = [Take(queue), Take(queue)];
        Assert.Equal(["b", "c"], rest.Order().ToArray());
        foreach (var put in puts) put.MustFinish("a waiting Put");
    }

    [Fact]
    public void WaitingTakes_EachGetOneItem()
    {
        var queue = new BoundedQueue<string>(2);
        var got = new ConcurrentBag<string>();
        var takes = Enumerable.Range(0, 3).Select(_ => Run(() => got.Add(queue.Take()))).ToArray();
        Thread.Sleep(RigThread.Settle);
        Assert.Empty(got);

        foreach (var item in new[] { "first", "second", "third" }) Put(queue, item);
        foreach (var take in takes) take.MustFinish("a waiting Take");
        Assert.Equal(["first", "second", "third"], got.Order().ToArray());
        Assert.Equal(0, CountOf(queue));
    }

    [Fact]
    public void ZeroAndTheEmptyString_AreOrdinaryItems()
    {
        var queue = new BoundedQueue<object>(1);
        Put<object>(queue, 0);
        Assert.Equal(0, Take(queue));
        Put<object>(queue, "");
        Assert.Equal("", Take(queue));
    }

    [Theory]
    [InlineData(4, 3, 5_000, 5)]
    [InlineData(8, 8, 3_000, 1)]
    public void ManyProducersAndConsumers_EveryItemArrivesOnce(int producers, int consumers, int each, int capacity)
    {
        var queue = new BoundedQueue<int>(capacity);
        var total = producers * each;
        var received = Enumerable.Range(0, consumers).Select(_ => new List<int>()).ToArray();
        var largest = 0;

        var produce = Enumerable.Range(0, producers).Select(p => (Action)(() =>
        {
            for (var i = 0; i < each; i++)
            {
                queue.Put(p * each + i);
                var held = queue.Count;
                if (held > capacity) Volatile.Write(ref largest, held);
            }
        }));
        var consume = Enumerable.Range(0, consumers).Select(c => (Action)(() =>
        {
            var share = total / consumers + (c < total % consumers ? 1 : 0);
            for (var i = 0; i < share; i++) received[c].Add(queue.Take());
        }));
        RigThread.RunAll([.. produce, .. consume]);

        Assert.True(largest <= capacity, $"Count reached {largest} with a capacity of {capacity}");
        Assert.Equal(Enumerable.Range(0, total), received.SelectMany(list => list).Order());
        foreach (var list in received)
        {
            // What one consumer sees from one producer must be in the order it was put.
            foreach (var fromOne in list.GroupBy(n => n / each))
                Assert.Equal(fromOne.Order(), fromOne);
        }
        Assert.Equal(0, CountOf(queue));
    }
}
