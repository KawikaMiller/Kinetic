namespace Drills.Craft;

[Trait("Phase", "8")]
public class TtlCacheTests
{
    private static TimeSpan Ms(double milliseconds) => TimeSpan.FromMilliseconds(milliseconds);

    private static (CraftManualTime Time, TtlCache<string, int> Cache) Setup(int ttlMs = 100)
    {
        var time = new CraftManualTime();
        return (time, new TtlCache<string, int>(time, Ms(ttlMs)));
    }

    private static int? Read(TtlCache<string, int> cache, string key) => cache.TryGet(key, out var value) ? value : null;

    /// <summary>A loader that counts its calls and returns the values given, one per call.</summary>
    private sealed class Source(params int[] values)
    {
        public int Calls { get; private set; }

        public Task<int> Load() => Task.FromResult(values[Calls++]);
    }

    [Fact]
    public void New_IsEmpty()
    {
        var (_, cache) = Setup();
        Assert.Equal(0, cache.Count);
        Assert.Null(Read(cache, "a"));
    }

    [Fact]
    public void SetThenGet()
    {
        var (_, cache) = Setup();
        cache.Set("a", 1);
        cache.Set("b", 2);
        Assert.Equal(1, Read(cache, "a"));
        Assert.Equal(2, Read(cache, "b"));
        Assert.Equal(2, cache.Count);
    }

    [Fact]
    public void Entry_LivesJustShortOfItsTtl()
    {
        var (time, cache) = Setup();
        cache.Set("a", 1);
        time.Advance(99);
        Assert.Equal(1, Read(cache, "a"));
        time.Advance(1);
        Assert.Null(Read(cache, "a"));
    }

    [Fact]
    public void Reading_DoesNotExtendLife()
    {
        var (time, cache) = Setup();
        cache.Set("a", 1);
        time.Advance(60);
        Read(cache, "a");
        time.Advance(60);
        Assert.Null(Read(cache, "a"));
    }

    [Fact]
    public void SettingAgain_ReplacesAndRestarts()
    {
        var (time, cache) = Setup();
        cache.Set("a", 1);
        time.Advance(60);
        cache.Set("a", 2);
        time.Advance(60);
        Assert.Equal(2, Read(cache, "a"));
        Assert.Equal(1, cache.Count);
    }

    [Fact]
    public void Entry_CanHaveItsOwnTtl()
    {
        var (time, cache) = Setup();
        cache.Set("short", 1, Ms(10));
        cache.Set("normal", 2);
        cache.Set("long", 3, Ms(1000));
        time.Advance(10);
        Assert.Null(Read(cache, "short"));
        Assert.Equal(2, Read(cache, "normal"));
        time.Advance(90);
        Assert.Null(Read(cache, "normal"));
        Assert.Equal(3, Read(cache, "long"));
    }

    [Fact]
    public void Count_LeavesOutExpiredEntriesNobodyRead()
    {
        var (time, cache) = Setup();
        cache.Set("a", 1, Ms(10));
        cache.Set("b", 2, Ms(20));
        cache.Set("c", 3, Ms(30));
        time.Advance(20);
        Assert.Equal(1, cache.Count);
    }

    [Fact]
    public void DefaultLookingValues_AreValues()
    {
        var (_, cache) = Setup();
        cache.Set("zero", 0);
        Assert.True(cache.TryGet("zero", out var zero));
        Assert.Equal(0, zero);
        Assert.Equal(1, cache.Count);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-5)]
    public void NonPositiveTtl_Throws(int ttlMs)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new TtlCache<string, int>(new CraftManualTime(), Ms(ttlMs)));
        var (_, cache) = Setup();
        Assert.Throws<ArgumentOutOfRangeException>(() => cache.Set("a", 1, Ms(ttlMs)));
        Assert.Equal(0, cache.Count);
    }

    [Fact]
    public async Task GetOrLoad_LoadsOnce_ThenAnswersFromCache()
    {
        var (_, cache) = Setup();
        var source = new Source(7, 8);
        Assert.Equal(7, await cache.GetOrLoadAsync("a", source.Load));
        Assert.Equal(7, await cache.GetOrLoadAsync("a", source.Load));
        Assert.Equal(7, Read(cache, "a"));
        Assert.Equal(1, source.Calls);
    }

    [Fact]
    public async Task GetOrLoad_PrefersAValueThatWasSet()
    {
        var (_, cache) = Setup();
        cache.Set("a", 0);
        var source = new Source(9);
        Assert.Equal(0, await cache.GetOrLoadAsync("a", source.Load));
        Assert.Equal(0, source.Calls);
    }

    [Fact]
    public async Task GetOrLoad_LoadsAgainAfterExpiry()
    {
        var (time, cache) = Setup();
        var source = new Source(1, 2);
        await cache.GetOrLoadAsync("a", source.Load);
        time.Advance(100);
        Assert.Equal(2, await cache.GetOrLoadAsync("a", source.Load));
        Assert.Equal(2, source.Calls);
    }

    [Fact]
    public async Task LoadedValue_LivesFromWhenTheLoadFinished()
    {
        var (time, cache) = Setup();
        await cache.GetOrLoadAsync("a", () =>
        {
            time.Advance(500);   // a slow source
            return Task.FromResult(5);
        });
        time.Advance(99);
        Assert.Equal(5, Read(cache, "a"));
        time.Advance(1);
        Assert.Null(Read(cache, "a"));
    }

    [Fact]
    public async Task FailedLoad_IsPassedOn_AndNotRemembered()
    {
        var (_, cache) = Setup();
        var failure = new InvalidDataException("source is down");
        var thrown = await Assert.ThrowsAsync<InvalidDataException>(() => cache.GetOrLoadAsync("a", () => Task.FromException<int>(failure)));
        Assert.Same(failure, thrown);
        Assert.Equal(0, cache.Count);
        Assert.Equal(3, await cache.GetOrLoadAsync("a", () => Task.FromResult(3)));
    }

    [Fact]
    public void ManySetsAndGets_StayFast()
    {
        var (_, cache) = Setup(1000);
        var hits = 0;
        var clock = System.Diagnostics.Stopwatch.StartNew();
        for (var i = 0; i < 200_000; i++)
        {
            cache.Set($"k{i}", i);
            if (Read(cache, $"k{i >> 1}") == i >> 1) hits++;
            // Checked as it goes: far too slow a cache is stopped here instead of running for minutes.
            if (i % 1000 == 0) Assert.True(clock.ElapsedMilliseconds < 3000, $"only {i} of 200000 done after 3000 ms");
        }
        Assert.Equal(200_000, hits);
    }
}
