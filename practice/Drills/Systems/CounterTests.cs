using System.Diagnostics;

namespace Drills.Systems;

[Trait("Phase", "7")]
public class CounterTests
{
    private static void Times(int count, Action step)
    {
        for (var i = 0; i < count; i++) step();
    }

    // Calls made from the test thread get a time limit too: a lock left held would block them for ever.
    private static void Guarded(Action step) => GuardedRun.Run(() =>
    {
        step();
        return true;
    });

    private static int ValueOf(Counter counter) => GuardedRun.Run(() => counter.Value);

    private static Action[] Threads(int count, Action body) => Enumerable.Repeat(body, count).ToArray();

    [Fact]
    public void NewCounter_HoldsItsStartingValue()
    {
        Assert.Equal(0, ValueOf(new Counter()));
        Assert.Equal(41, ValueOf(new Counter(41)));
    }

    [Fact]
    public void OneThread_IncrementsThreeTimes()
    {
        var counter = new Counter();
        Guarded(() => Times(3, counter.Increment));
        Assert.Equal(3, ValueOf(counter));
    }

    [Fact]
    public void Add_NegativeNumbersAndZero()
    {
        var counter = new Counter(10);
        Guarded(() =>
        {
            counter.Add(-25);
            counter.Add(0);
            counter.Add(7);
        });
        Assert.Equal(-8, ValueOf(counter));
    }

    [Fact]
    public void TryIncrement_StopsAtTheLimit()
    {
        var counter = new Counter();
        Guarded(() =>
        {
            Assert.True(counter.TryIncrement(2));
            Assert.True(counter.TryIncrement(2));
            Assert.False(counter.TryIncrement(2));
            Assert.False(counter.TryIncrement(1));
        });
        Assert.Equal(2, ValueOf(counter));
    }

    [Fact]
    public void TwoThreads_OneIncrementEach()
    {
        for (var round = 0; round < 200; round++)
        {
            var counter = new Counter();
            RigThread.RunAll(counter.Increment, counter.Increment);
            Assert.Equal(2, ValueOf(counter));
        }
    }

    [Fact]
    public void EightThreads_ManyIncrements()
    {
        var counter = new Counter();
        RigThread.RunAll(Threads(8, () => Times(50_000, counter.Increment)));
        Assert.Equal(400_000, ValueOf(counter));
    }

    [Fact]
    public void AddingAndSubtractingAtTheSameTime()
    {
        var counter = new Counter();
        RigThread.RunAll(
            () => Times(50_000, () => counter.Add(10)),
            () => Times(50_000, () => counter.Add(-3)),
            () => Times(50_000, counter.Increment),
            () => Times(50_000, () => counter.Add(10)),
            () => Times(50_000, () => counter.Add(-3)),
            () => Times(50_000, counter.Increment));
        Assert.Equal(800_000, ValueOf(counter));
    }

    [Fact]
    public void TryIncrement_ManyThreads_NeverPassesTheLimit()
    {
        var counter = new Counter();
        var won = 0;
        RigThread.RunAll(Threads(8, () => Times(50_000, () =>
        {
            if (counter.TryIncrement(125_000)) Interlocked.Increment(ref won);
        })));
        Assert.Equal(125_000, won);
        Assert.Equal(125_000, ValueOf(counter));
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
            Assert.Equal(1, ValueOf(counters[round]));
        }
    }

    [Fact]
    public void ReadingWhileOthersIncrement_NeverGoesBackwards()
    {
        var counter = new Counter();
        RigThread.RunAll(
            () => Times(100_000, counter.Increment),
            () => Times(100_000, counter.Increment),
            () =>
            {
                var last = 0;
                Times(50_000, () =>
                {
                    var seen = counter.Value;
                    Assert.InRange(seen, last, 200_000);
                    last = seen;
                });
            });
        Assert.Equal(200_000, ValueOf(counter));
    }
}
