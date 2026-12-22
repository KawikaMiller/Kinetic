using System.Diagnostics;
using System.Runtime.ExceptionServices;

namespace Drills;

/// <summary>Runs learner code on its own thread, so that an endless loop fails one test instead of hanging the run.</summary>
internal static class GuardedRun
{
    private const int StackBytes = 256 * 1024 * 1024;
    private static readonly TimeSpan GiveUpAfter = TimeSpan.FromSeconds(5);

    /// <summary>
    /// Runs <paramref name="body"/> with a time limit. The roomy stack lets deep recursion over a long input
    /// finish. Unbounded recursion still overflows, and that crashes the whole test host.
    /// </summary>
    public static T Run<T>(Func<T> body, TimeSpan? giveUpAfter = null)
    {
        var limit = giveUpAfter ?? GiveUpAfter;
        T result = default!;
        ExceptionDispatchInfo? failure = null;
        var thread = new Thread(() =>
        {
            try
            {
                result = body();
            }
            catch (Exception e)
            {
                failure = ExceptionDispatchInfo.Capture(e);
            }
        }, StackBytes)
        { IsBackground = true };
        thread.Start();
        Assert.True(thread.Join(limit), $"Still running after {limit.TotalSeconds} seconds: does every loop end?");
        failure?.Throw();
        return result;
    }

    /// <summary>As <see cref="Run{T}"/>, and also checks the call was quick and allocated next to nothing.</summary>
    public static T RunLean<T>(Func<T> body, TimeSpan? quickerThan = null)
    {
        var (result, allocated, elapsed) = Run(() =>
        {
            var clock = Stopwatch.StartNew();
            var before = GC.GetAllocatedBytesForCurrentThread();
            var value = body();
            return (value, GC.GetAllocatedBytesForCurrentThread() - before, clock.Elapsed);
        });
        Assert.True(elapsed < (quickerThan ?? TimeSpan.FromSeconds(3)), $"Took {elapsed.TotalMilliseconds:F0} ms: is something doing more work than it needs to?");
        Assert.True(allocated < 64 * 1024, $"Allocated {allocated} bytes: the extra memory must not grow with the input.");
        return result;
    }
}
