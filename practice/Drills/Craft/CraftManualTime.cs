namespace Drills.Craft;

/// <summary>
/// The tests' clock: a TimeProvider that only moves when told to, so time-based drills run instantly.
/// Both GetUtcNow() and GetTimestamp() / GetElapsedTime() follow it.
/// </summary>
public sealed class CraftManualTime(long startMilliseconds = 1_000_000) : TimeProvider
{
    private long _ticks = startMilliseconds * TimeSpan.TicksPerMillisecond;

    public override long TimestampFrequency => TimeSpan.TicksPerSecond;

    public override long GetTimestamp() => _ticks;

    public override DateTimeOffset GetUtcNow() => DateTimeOffset.UnixEpoch.AddTicks(_ticks);

    public void Advance(long milliseconds)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(milliseconds);
        _ticks += milliseconds * TimeSpan.TicksPerMillisecond;
    }
}
