using System.Diagnostics;
using System.Runtime.ExceptionServices;

namespace Drills.Systems;

/// <summary>
/// Test support for drills that use real threads: every wait has a time limit, so a stuck answer
/// fails instead of hanging the run, and an exception on a thread fails the test that started it.
/// </summary>
internal sealed class RigThread
{
    /// <summary>Far longer than a correct answer needs.</summary>
    public static readonly TimeSpan Patience = TimeSpan.FromSeconds(20);

    /// <summary>How long a call has to stay unfinished for the test to call it "waiting".</summary>
    public static readonly TimeSpan Settle = TimeSpan.FromMilliseconds(200);

    private readonly Thread _thread;
    private Exception? _failure;

    private RigThread(Action body, ManualResetEventSlim? gate)
    {
        _thread = new Thread(() =>
        {
            try
            {
                gate?.Wait();
                body();
            }
            catch (Exception e)
            {
                _failure = e;
            }
        })
        { IsBackground = true };
        _thread.Start();
    }

    public static RigThread Start(Action body) => new(body, null);

    /// <summary>True if the thread ends within <paramref name="time"/>. Rethrows what it threw.</summary>
    public bool FinishesWithin(TimeSpan time)
    {
        if (!_thread.Join(time)) return false;
        Rethrow();
        return true;
    }

    public void MustFinish(string what) =>
        Assert.True(FinishesWithin(Patience), $"{what} did not finish. Is something waiting that nobody will wake?");

    /// <summary>Releases all the bodies at the same moment and waits for every one of them.</summary>
    public static void RunAll(params Action[] bodies)
    {
        using var gate = new ManualResetEventSlim();
        var threads = bodies.Select(body => new RigThread(body, gate)).ToArray();
        gate.Set();

        var clock = Stopwatch.StartNew();
        var allDone = true;
        foreach (var thread in threads)
        {
            var left = Patience - clock.Elapsed;
            allDone &= thread._thread.Join(left > TimeSpan.Zero ? left : TimeSpan.Zero);
        }

        foreach (var thread in threads) thread.Rethrow();
        Assert.True(allDone, "Some threads did not finish. Is something waiting that nobody will wake?");
    }

    private void Rethrow()
    {
        if (_failure is not null) ExceptionDispatchInfo.Throw(_failure);
    }
}
