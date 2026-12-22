using System.Diagnostics;

namespace Drills.Systems;

[Trait("Phase", "7")]
public class FanOutTests
{
    private static readonly TimeSpan Patience = RigThread.Patience;

    /// <summary>How long to watch for a call that should not start.</summary>
    private static readonly TimeSpan Quiet = TimeSpan.FromMilliseconds(100);

    /// <summary>Slow work faked: each call stays unfinished until the test finishes it.</summary>
    private sealed class Run
    {
        private readonly List<(string Item, TaskCompletionSource<string> Done)> _calls = [];

        public Task<string[]> Result { get; }

        public Run(string[] items, int limit)
        {
            // Off the test thread, so an answer that blocks cannot hang the test.
            Result = Task.Run(() => FanOut.MapAsync(items, limit, Work));
        }

        private Task<string> Work(string item)
        {
            var done = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
            lock (_calls) _calls.Add((item, done));
            return done.Task;
        }

        public string[] Started
        {
            get { lock (_calls) return [.. _calls.Select(c => c.Item)]; }
        }

        private List<TaskCompletionSource<string>> Unfinished(string? item = null)
        {
            lock (_calls) return [.. _calls.Where(c => !c.Done.Task.IsCompleted && (item is null || c.Item == item)).Select(c => c.Done)];
        }

        /// <summary>Waits for exactly these calls to have started, and for no more to follow.</summary>
        public async Task ExpectStarted(params string[] items)
        {
            var clock = Stopwatch.StartNew();
            while (Started.Length < items.Length && !Result.IsFaulted && clock.Elapsed < Patience) await Task.Delay(1);
            if (Result.IsFaulted) await Result;
            await Task.Delay(Quiet);
            Assert.Equal(items, Started);
        }

        /// <summary>For after the run has failed: these calls and no others, ever.</summary>
        public async Task ExpectStartedAfterFailure(params string[] items)
        {
            await Task.Delay(Quiet);
            Assert.Equal(items, Started);
        }

        public void Finish(string item) => Unfinished(item)[0].SetResult(item.ToUpperInvariant());

        public void Fail(string item, Exception error) => Unfinished(item)[0].SetException(error);

        public void FinishOldest(string result) => Unfinished()[0].SetResult(result);

        public void FinishAll()
        {
            foreach (var call in Unfinished()) call.TrySetResult("late");
        }

        public Task<string[]> Results() => Result.WaitAsync(Patience);
    }

    [Fact]
    public async Task NoItems_CompletesEmpty_WithoutCallingWork()
    {
        var run = new Run([], 3);
        Assert.Empty(await run.Results());
        Assert.Empty(run.Started);
    }

    [Fact]
    public async Task MapAsync_ReturnsItsTask_WhileCallsAreStillUnfinished()
    {
        var slow = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
        Task<string[]>? returned = null;
        var call = RigThread.Start(() => returned = FanOut.MapAsync(["a", "b", "c"], 2, _ => slow.Task));
        Assert.True(call.FinishesWithin(TimeSpan.FromSeconds(5)), "MapAsync did not return while its calls were unfinished: is it blocking?");

        slow.SetResult("done");
        Assert.Equal(["done", "done", "done"], await returned!.WaitAsync(Patience));
    }

    [Fact]
    public async Task OneItem()
    {
        var run = new Run(["a"], 3);
        await run.ExpectStarted("a");
        Assert.False(run.Result.IsCompleted);
        run.Finish("a");
        Assert.Equal(["A"], await run.Results());
    }

    [Fact]
    public async Task OnlyLimitCallsStartAtFirst()
    {
        var run = new Run(["a", "b", "c", "d", "e"], 2);
        await run.ExpectStarted("a", "b");
    }

    [Fact]
    public async Task AFinishedCall_IsReplacedAtOnce()
    {
        var run = new Run(["a", "b", "c", "d", "e"], 2);
        await run.ExpectStarted("a", "b");
        run.Finish("b");
        await run.ExpectStarted("a", "b", "c");
        run.Finish("c");
        await run.ExpectStarted("a", "b", "c", "d");
        run.Finish("d");
        await run.ExpectStarted("a", "b", "c", "d", "e");
        run.Finish("e");
        await Task.Delay(Quiet);
        Assert.False(run.Result.IsCompleted, "a is still running");
        run.Finish("a");
        Assert.Equal(["A", "B", "C", "D", "E"], await run.Results());
    }

    [Fact]
    public async Task Results_AreInItemOrder_HoweverCallsFinish()
    {
        var run = new Run(["x", "y", "z"], 3);
        await run.ExpectStarted("x", "y", "z");
        foreach (var item in new[] { "z", "y", "x" })
        {
            run.Finish(item);
            await Task.Delay(10);
        }
        Assert.Equal(["X", "Y", "Z"], await run.Results());
    }

    [Fact]
    public async Task LimitOne_RunsOneAtATime()
    {
        var run = new Run(["a", "b", "c"], 1);
        await run.ExpectStarted("a");
        run.Finish("a");
        await run.ExpectStarted("a", "b");
        run.Finish("b");
        await run.ExpectStarted("a", "b", "c");
        run.Finish("c");
        Assert.Equal(["A", "B", "C"], await run.Results());
    }

    [Fact]
    public async Task LimitLargerThanTheItems_StartsThemAll()
    {
        var run = new Run(["a", "b"], 10);
        await run.ExpectStarted("a", "b");
    }

    [Fact]
    public async Task DuplicateItems_EachGetACall_AndItemsAreNotModified()
    {
        string[] items = ["a", "a", "b", "a"];
        var run = new Run(items, 2);
        await run.ExpectStarted("a", "a");
        run.FinishOldest("0");
        await run.ExpectStarted("a", "a", "b");
        run.FinishOldest("1");
        await run.ExpectStarted("a", "a", "b", "a");
        run.FinishOldest("2");
        run.FinishOldest("3");
        Assert.Equal(["0", "1", "2", "3"], await run.Results());
        Assert.Equal(["a", "a", "b", "a"], items);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-2)]
    public async Task LimitBelowOne_IsRefused(int limit) =>
        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(
            () => FanOut.MapAsync(["a"], limit, Task.FromResult).WaitAsync(Patience));

    [Fact]
    public async Task AFailedCall_FailsTheRun_AndNothingNewStarts()
    {
        var run = new Run(["a", "b", "c", "d", "e"], 2);
        await run.ExpectStarted("a", "b");
        var boom = new InvalidOperationException("boom");
        run.Fail("a", boom);
        await Task.Delay(Quiet);
        // b may still be running: a correct answer may wait for it or not.
        run.FinishAll();

        Assert.Same(boom, await Assert.ThrowsAsync<InvalidOperationException>(run.Results));
        await run.ExpectStartedAfterFailure("a", "b");
    }

    [Fact]
    public async Task AFailureOfTheLastCall_StillFails()
    {
        var run = new Run(["a"], 4);
        await run.ExpectStarted("a");
        var boom = new InvalidOperationException("boom");
        run.Fail("a", boom);
        Assert.Same(boom, await Assert.ThrowsAsync<InvalidOperationException>(run.Results));
    }

    [Fact]
    public async Task TenThousandQuickCalls()
    {
        var items = Enumerable.Range(0, 10_000).ToArray();
        var running = 0;
        var over = 0;
        var results = await Task.Run(() => FanOut.MapAsync(items, 64, async n =>
        {
            if (Interlocked.Increment(ref running) > 64) Interlocked.Increment(ref over);
            await Task.Yield();
            Interlocked.Decrement(ref running);
            return n * 2;
        })).WaitAsync(Patience);

        Assert.Equal(items.Select(n => n * 2), results);
        Assert.Equal(0, over);
    }
}
