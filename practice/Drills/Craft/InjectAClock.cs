namespace Drills.Craft;

/// <summary>
/// Inject a Clock: a stopwatch whose tests never have to wait. It never looks at the system clock:
/// the TimeProvider it is given (the standard .NET abstraction) is its only source of time.
///
/// - Start() begins timing, Stop() pauses it. IsRunning says whether it is going.
/// - Elapsed: total time spent running, including the current run.
/// - Lap(): records and returns the running time since the previous lap (or since the beginning).
///   Time spent stopped does not count.
/// - Laps(): the recorded laps, oldest first, as a copy the caller may change.
/// - Reset(): back to how it was when new.
/// - InvalidOperationException for Start() while running, and Stop() or Lap() while stopped.
///
///   Start(); 300 ms pass; Stop(); 5 s pass      -> Elapsed is 300 ms
///   Start(); 100 ms; Lap(); 50 ms; Lap()        -> Laps() is [100 ms, 50 ms]
///
/// Constraints: no DateTime.Now, Stopwatch or timers. The clock may start at any time, including zero.
///
/// Before coding, answer in chat:
/// - How long would a test of a one-hour run take if this read the system clock itself?
/// - What must be remembered so that Elapsed can be worked out whenever someone asks?
/// </summary>
public class ClockedStopwatch
{
    public ClockedStopwatch(TimeProvider time) => throw new NotImplementedException();

    public bool IsRunning => throw new NotImplementedException();

    public TimeSpan Elapsed => throw new NotImplementedException();

    public void Start() => throw new NotImplementedException();

    public void Stop() => throw new NotImplementedException();

    public TimeSpan Lap() => throw new NotImplementedException();

    public List<TimeSpan> Laps() => throw new NotImplementedException();

    public void Reset() => throw new NotImplementedException();
}
