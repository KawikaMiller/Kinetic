namespace Drills.Craft;

[Trait("Phase", "8")]
public class InjectAClockTests
{
    private static TimeSpan Ms(double milliseconds) => TimeSpan.FromMilliseconds(milliseconds);

    private static (CraftManualTime Time, ClockedStopwatch Watch) Setup(long startAt = 1_000_000)
    {
        var time = new CraftManualTime(startAt);
        return (time, new ClockedStopwatch(time));
    }

    [Fact]
    public void New_IsStoppedAtZero()
    {
        var (time, watch) = Setup();
        time.Advance(500);
        Assert.False(watch.IsRunning);
        Assert.Equal(Ms(0), watch.Elapsed);
        Assert.Empty(watch.Laps());
    }

    [Fact]
    public void Counts_WhileRunning()
    {
        var (time, watch) = Setup();
        watch.Start();
        Assert.True(watch.IsRunning);
        Assert.Equal(Ms(0), watch.Elapsed);
        time.Advance(250);
        Assert.Equal(Ms(250), watch.Elapsed);
        time.Advance(250);
        Assert.Equal(Ms(500), watch.Elapsed);
    }

    [Fact]
    public void StoppedTime_DoesNotCount()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(300);
        watch.Stop();
        time.Advance(5000);
        Assert.False(watch.IsRunning);
        Assert.Equal(Ms(300), watch.Elapsed);
    }

    [Fact]
    public void SeveralRuns_AddUp()
    {
        var (time, watch) = Setup();
        foreach (var ms in new[] { 10, 20, 30 })
        {
            watch.Start();
            time.Advance(ms);
            watch.Stop();
            time.Advance(1000);
        }
        Assert.Equal(Ms(60), watch.Elapsed);
        watch.Start();
        time.Advance(5);
        Assert.Equal(Ms(65), watch.Elapsed);
    }

    [Fact]
    public void ClockStartingAtZero()
    {
        var (time, watch) = Setup(0);
        watch.Start();
        Assert.True(watch.IsRunning);
        Assert.Throws<InvalidOperationException>(() => watch.Start());
        time.Advance(40);
        Assert.Equal(Ms(40), watch.Elapsed);
        watch.Stop();
        Assert.Equal(Ms(40), watch.Elapsed);
    }

    [Fact]
    public void Time_ComesOnlyFromTheGivenClock()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(86_400_000);
        Assert.Equal(TimeSpan.FromDays(1), watch.Elapsed);
    }

    [Fact]
    public void StartingTwice_Throws_AndKeepsCounting()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(100);
        Assert.Throws<InvalidOperationException>(() => watch.Start());
        time.Advance(100);
        Assert.Equal(Ms(200), watch.Elapsed);
    }

    [Fact]
    public void StopAndLap_ThrowWhileStopped()
    {
        var (_, watch) = Setup();
        Assert.Throws<InvalidOperationException>(() => watch.Stop());
        Assert.Throws<InvalidOperationException>(() => watch.Lap());
        watch.Start();
        watch.Stop();
        Assert.Throws<InvalidOperationException>(() => watch.Stop());
        Assert.Throws<InvalidOperationException>(() => watch.Lap());
    }

    [Fact]
    public void Laps_MeasureFromThePreviousLap()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(100);
        Assert.Equal(Ms(100), watch.Lap());
        time.Advance(50);
        Assert.Equal(Ms(50), watch.Lap());
        Assert.Equal(Ms(0), watch.Lap());
        Assert.Equal(new[] { Ms(100), Ms(50), Ms(0) }, watch.Laps());
        Assert.Equal(Ms(150), watch.Elapsed);
    }

    [Fact]
    public void LapAcrossAPause_LeavesThePauseOut()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(100);
        watch.Lap();
        time.Advance(30);
        watch.Stop();
        time.Advance(9999);
        watch.Start();
        time.Advance(20);
        Assert.Equal(Ms(50), watch.Lap());
    }

    [Fact]
    public void ReturnedLaps_AreACopy()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(10);
        watch.Lap();
        watch.Laps().Add(Ms(999));
        Assert.Equal(new[] { Ms(10) }, watch.Laps());
    }

    [Fact]
    public void Reset_MakesItNew_EvenWhileRunning()
    {
        var (time, watch) = Setup();
        watch.Start();
        time.Advance(70);
        watch.Lap();
        watch.Reset();
        time.Advance(70);
        Assert.False(watch.IsRunning);
        Assert.Equal(Ms(0), watch.Elapsed);
        Assert.Empty(watch.Laps());
        watch.Start();
        time.Advance(5);
        Assert.Equal(Ms(5), watch.Lap());
    }

    [Fact]
    public void TwoStopwatches_OnOneClock_AreIndependent()
    {
        var (time, watch) = Setup();
        var other = new ClockedStopwatch(time);
        watch.Start();
        time.Advance(10);
        other.Start();
        time.Advance(10);
        watch.Stop();
        time.Advance(10);
        Assert.Equal(Ms(20), watch.Elapsed);
        Assert.Equal(Ms(20), other.Elapsed);
    }
}
