using System.Runtime.ExceptionServices;

namespace Drills.Algorithms;

/// <summary>
/// Test helper for the large inputs: fails instead of hanging when the work takes too long, and
/// gives it a roomy stack so that one test cannot take the whole test run down.
/// </summary>
internal static class Phase6Run
{
    private const int StackBytes = 64 * 1024 * 1024;

    public static T Within<T>(double seconds, Func<T> body)
    {
        T result = default!;
        ExceptionDispatchInfo? failure = null;
        var thread = new Thread(() =>
        {
            try { result = body(); }
            catch (Exception e) { failure = ExceptionDispatchInfo.Capture(e); }
        }, StackBytes)
        { IsBackground = true };

        thread.Start();
        Assert.True(thread.Join(TimeSpan.FromSeconds(seconds)), $"Still running after {seconds} s on this input.");
        failure?.Throw();
        return result;
    }

    /// <summary>Like <see cref="Within{T}"/>, also reporting the bytes the body allocated on the heap.</summary>
    public static (T Result, long Allocated) Measured<T>(double seconds, Func<T> body) =>
        Within(seconds, () =>
        {
            var before = GC.GetAllocatedBytesForCurrentThread();
            var result = body();
            return (result, GC.GetAllocatedBytesForCurrentThread() - before);
        });
}
