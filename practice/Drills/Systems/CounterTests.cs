using System.Diagnostics;

namespace Drills.Systems;

[Trait("Phase", "7")]
public class CounterTests
{
    private static void Times(int count, Action step)
    {
        for (var i = 0; i < count; i++) step();
    }

    private static Action[] Threads(int count, Action body) => Enumerable.Repeat(body, count).ToArray();

    [Fact]
    public void NewCounter_HoldsItsStartingValue()
    {
        Assert.Equal(0, new Counter().Value);
        Assert.Equal(41, new Counter(41).Value);
    }

    [Fact]
    public void OneThread_IncrementsThreeTimes()
    {
        var counter = new Counter();
        Times(3, counter.Increment);
        Assert.Equal(3, counter.Value);
    }

    [Fact]
    public void Add_NegativeNumbersAndZero()
    {
        var counter = new Counter(10);
        counter.Add(-25);
        counter.Add(0);
        counter.Add(7);
        Assert.Equal(-8, counter.Value);
    }

    [Fact]
    public void TryIncrement_StopsAtTheLimit()
    {
        var counter = new Counter();
        Assert.True(counter.TryIncrement(2));
        Assert.True(counter.TryIncrement(2));
        Assert.False(counter.TryIncrement(2));
        Assert.False(counter.TryIncrement(1));
        Assert.Equal(2, counter.Value);
    }

    [Fact]
    public void TwoThreads_OneIncrementEach()
    {
        for (var round = 0; round < 200; round++)
        {
            var counter = new Counter();
            RigThread.RunAll(counter.Increment, counter.Increment);
            Assert.Equal(2, counter.Value);
        }
    }

    [Fact]
    public void EightThreads_ManyIncrements()
    {
        var counter = new Counter();
        RigThread.RunAll(Threads(8, () => Times(200_000, counter.Increment)));
        Assert.Equal(1_600_000, counter.Value);
    }

    [Fact]
    public void AddingAndSubtractingAtTheSameTime()
    {
        var counter = new Counter();
        RigThread.RunAll(
            () => Times(200_000, () => counter.Add(10)),
            () => Times(200_000, () => counter.Add(-3)),
            () => Times(200_000, counter.Increment),
            () => Times(200_000, () => counter.Add(10)),
            () => Times(200_000, () => counter.Add(-3)),
            () => Times(200_000, counter.Increment));
        Assert.Equal(3_200_000, counter.Value);
    }

    [Fact]
    public void TryIncrement_ManyThreads_NeverPassesTheLimit()
    {
        var counter = new Counter();
        var won = 0;
        RigThread.RunAll(Threads(8, () => Times(200_000, () =>
        {
            if (counter.TryIncrement(500_000)) Interlocked.Increment(ref won);
        })));
        Assert.Equal(500_000, won);
        Assert.Equal(500_000, counter.Value);
    }

    [Fact]
    public void TryIncrement_ManyShortRacesForTheLastPlace()
    {
        // Batches until the time is up, so a busy machine runs fewer races instead of timing out.
        var clock = Stopwatch.StartNew();
        for (var batch = 0; batch < 100 && clock.Elapsed < TimeSpan.FromSeconds(3); batch++)
            RaceForTheLastPlace(rounds: 500);
    }

    private static void RaceForTheLastPlace(int rounds)
    {
        var threads = Math.Clamp(Environment.ProcessorCount, 2, 4);
        var counters = Enumerable.Range(0, rounds).Select(_ => new Counter()).ToArray();
        var won = new int[rounds];
        var arrived = new int[rounds];
        var clock = Stopwatch.StartNew();

        RigThread.RunAll(Threads(threads, () =>
        {
            for (var round = 0; round < rounds; round++)
            {
                // Spin, not sleep, until everyone is here: then they all call at the same instant.
                Interlocked.Increment(ref arrived[round]);
                var spin = new SpinWait();
                while (Volatile.Read(ref arrived[round]) < threads)
                {
                    Assert.True(clock.Elapsed < RigThread.Patience, "a thread never arrived");
                    spin.SpinOnce(sleep1Threshold: -1);
                }
                if (counters[round].TryIncrement(1)) Interlocked.Increment(ref won[round]);
            }
        }));

        for (var round = 0; round < rounds; round++)
        {
            Assert.Equal(1, won[round]);
            Assert.Equal(1, counters[round].Value);
        }
    }

    [Fact]
    public void ReadingWhileOthersIncrement_NeverGoesBackwards()
    {
        var counter = new Counter();
        RigThread.RunAll(
            () => Times(200_000, counter.Increment),
            () => Times(200_000, counter.Increment),
            () =>
            {
                var last = 0;
                Times(100_000, () =>
                {
                    var seen = counter.Value;
                    Assert.InRange(seen, last, 400_000);
                    last = seen;
                });
            });
        Assert.Equal(400_000, counter.Value);
    }
}
