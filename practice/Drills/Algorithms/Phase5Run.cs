using System.Diagnostics;
using System.Runtime.ExceptionServices;

namespace Drills.Algorithms;

/// <summary>
/// Runs a large Phase 5 test call with a time limit, on a thread with a big stack: a stack
/// overflow would take down the whole test run instead of failing one test.
/// </summary>
internal static class Phase5Run
{
    private const int StackBytes = 256 * 1024 * 1024;
    private static readonly TimeSpan Limit = TimeSpan.FromSeconds(5);

    public static T Timed<T>(Func<T> call)
    {
        T result = default!;
        ExceptionDispatchInfo? failure = null;
        var elapsed = TimeSpan.Zero;
        var thread = new Thread(
            () =>
            {
                var watch = Stopwatch.StartNew();
                try { result = call(); }
                catch (Exception e) { failure = ExceptionDispatchInfo.Capture(e); }
                elapsed = watch.Elapsed;
            },
            StackBytes)
        { IsBackground = true };

        thread.Start();
        // Stop waiting at the limit: slow code fails here rather than running for minutes.
        Assert.True(thread.Join(Limit), $"Still running after {Limit.TotalSeconds:F0}s");
        failure?.Throw();
        Assert.True(elapsed < Limit, $"Took {elapsed.TotalSeconds:F1}s");
        return result;
    }
}
