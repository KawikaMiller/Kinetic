using Drills.Craft;

namespace Drills.Builds;

[Trait("Phase", "8")]
public class TokenBucketTests
{
    private static (CraftManualTime Time, TokenBucket Bucket) Setup(int capacity, double rate)
    {
        var time = new CraftManualTime();
        return (time, new TokenBucket(time, capacity, rate));
    }

    [Fact]
    public void New_IsFull() => Assert.Equal(3, Setup(3, 1).Bucket.Available);

    [Fact]
    public void Burst_UpToCapacity_ThenRefusal()
    {
        var (_, bucket) = Setup(3, 1);
        Assert.True(bucket.TryTake());
        Assert.True(bucket.TryTake());
        Assert.True(bucket.TryTake());
        Assert.False(bucket.TryTake());
        Assert.Equal(0, bucket.Available);
    }

    [Fact]
    public void Tokens_ComeBackWithTime()
    {
        var (time, bucket) = Setup(2, 10);
        bucket.TryTake(2);
        time.Advance(99);
        Assert.False(bucket.TryTake());
        time.Advance(401);
        Assert.Equal(2, bucket.Available);
    }

    [Fact]
    public void OnlyWholeTokens_AreReported()
    {
        var (time, bucket) = Setup(5, 10);
        bucket.TryTake(5);
        time.Advance(90);
        Assert.Equal(0, bucket.Available);   // 0.9 of a token
        time.Advance(180);
        Assert.Equal(2, bucket.Available);   // 2.7 tokens
    }

    [Fact]
    public void PartTokens_AddUpAcrossCalls()
    {
        var (time, bucket) = Setup(5, 10);
        bucket.TryTake(5);
        time.Advance(50);
        Assert.False(bucket.TryTake());
        time.Advance(50);
        Assert.True(bucket.TryTake());
        Assert.False(bucket.TryTake());
    }

    [Fact]
    public void RefusedRequest_SpendsNothing()
    {
        var (_, bucket) = Setup(5, 1);
        bucket.TryTake(3);
        Assert.False(bucket.TryTake(3));
        Assert.Equal(2, bucket.Available);
        Assert.True(bucket.TryTake(2));
    }

    [Fact]
    public void NeverOverfills()
    {
        var (time, bucket) = Setup(4, 100);
        bucket.TryTake(1);
        time.Advance(60_000);
        Assert.Equal(4, bucket.Available);
        Assert.True(bucket.TryTake(4));
        Assert.False(bucket.TryTake());
    }

    [Fact]
    public void MoreThanCapacity_IsAlwaysRefused()
    {
        var (time, bucket) = Setup(2, 5);
        time.Advance(10_000);
        Assert.False(bucket.TryTake(3));
        Assert.Equal(2, bucket.Available);
    }

    [Fact]
    public void SlowRate_TakesWholeSeconds()
    {
        var (time, bucket) = Setup(1, 0.5);
        Assert.True(bucket.TryTake());
        time.Advance(1000);
        Assert.False(bucket.TryTake());
        time.Advance(1000);
        Assert.True(bucket.TryTake());
    }

    [Fact]
    public void HammeringEveryMillisecond_HoldsTheSteadyRate()
    {
        var (time, bucket) = Setup(5, 125);
        var allowed = bucket.TryTake() ? 1 : 0;
        for (var ms = 0; ms < 8000; ms++)
        {
            time.Advance(1);
            if (bucket.TryTake()) allowed++;
        }
        Assert.Equal(1005, allowed);   // the burst of 5 plus 8 seconds at 125 per second
    }

    [Fact]
    public async Task WeekOfQuiet_AnswersAtOnce()
    {
        var work = Task.Run(() =>
        {
            var (time, bucket) = Setup(3, 1000);
            bucket.TryTake(3);
            time.Advance(7L * 86_400_000);
            return bucket.Available;
        });
        Assert.Equal(3, await work.WaitAsync(TimeSpan.FromMilliseconds(500)));
    }

    [Theory]
    [InlineData(0, 1)]
    [InlineData(-1, 1)]
    [InlineData(1, 0)]
    [InlineData(1, -2)]
    public void BadCapacityOrRate_Throws(int capacity, double rate) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => new TokenBucket(new CraftManualTime(), capacity, rate));

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void BadRequestSize_Throws_AndSpendsNothing(int n)
    {
        var (_, bucket) = Setup(3, 1);
        Assert.Throws<ArgumentOutOfRangeException>(() => bucket.TryTake(n));
        Assert.Equal(3, bucket.Available);
    }
}
