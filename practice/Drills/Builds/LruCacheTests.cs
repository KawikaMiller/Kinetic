namespace Drills.Builds;

public class LruCacheTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Constructor_NonPositiveCapacity_Throws(int capacity) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => new LruCache<int, string>(capacity));

    [Fact]
    public void NewCache_IsEmpty()
    {
        var cache = new LruCache<int, string>(2);
        Assert.Equal(0, cache.Count);
        Assert.False(cache.TryGet(1, out _));
    }

    [Fact]
    public void Put_ThenGet_ReturnsValue()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");

        Assert.True(cache.TryGet(1, out var value));
        Assert.Equal("a", value);
        Assert.Equal(1, cache.Count);
    }

    [Fact]
    public void Get_MissingKey_ReturnsFalse()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        Assert.False(cache.TryGet(2, out _));
    }

    [Fact]
    public void Put_WhenFull_EvictsLeastRecentlyUsed()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.Put(2, "b");
        cache.Put(3, "c");   // evicts 1

        Assert.False(cache.TryGet(1, out _));
        Assert.True(cache.TryGet(2, out var b));
        Assert.Equal("b", b);
        Assert.True(cache.TryGet(3, out var c));
        Assert.Equal("c", c);
        Assert.Equal(2, cache.Count);
    }

    [Fact]
    public void Get_RefreshesRecency()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.Put(2, "b");
        cache.TryGet(1, out _);   // 1 is now most recent
        cache.Put(3, "c");        // evicts 2

        Assert.True(cache.TryGet(1, out _));
        Assert.False(cache.TryGet(2, out _));
        Assert.True(cache.TryGet(3, out _));
    }

    [Fact]
    public void Put_ExistingKey_UpdatesValue_AndDoesNotGrow()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.Put(1, "z");

        Assert.Equal(1, cache.Count);
        Assert.True(cache.TryGet(1, out var value));
        Assert.Equal("z", value);
    }

    [Fact]
    public void Put_ExistingKey_RefreshesRecency()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.Put(2, "b");
        cache.Put(1, "a2");       // 1 is now most recent
        cache.Put(3, "c");        // evicts 2

        Assert.True(cache.TryGet(1, out var v));
        Assert.Equal("a2", v);
        Assert.False(cache.TryGet(2, out _));
    }

    [Fact]
    public void Put_ExistingKey_WhenFull_DoesNotEvict()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.Put(2, "b");
        cache.Put(2, "b2");       // update, not a new key

        Assert.Equal(2, cache.Count);
        Assert.True(cache.TryGet(1, out _));
        Assert.True(cache.TryGet(2, out _));
    }

    [Fact]
    public void CapacityOne_EachPutEvictsThePrevious()
    {
        var cache = new LruCache<string, int>(1);
        cache.Put("x", 1);
        cache.Put("y", 2);

        Assert.False(cache.TryGet("x", out _));
        Assert.True(cache.TryGet("y", out var y));
        Assert.Equal(2, y);
        Assert.Equal(1, cache.Count);
    }

    [Fact]
    public void EvictedKey_CanBeReAdded()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.Put(2, "b");
        cache.Put(3, "c");        // evicts 1
        cache.Put(1, "a-again");  // evicts 2

        Assert.True(cache.TryGet(1, out var v));
        Assert.Equal("a-again", v);
        Assert.False(cache.TryGet(2, out _));
        Assert.True(cache.TryGet(3, out _));
        Assert.Equal(2, cache.Count);
    }

    [Fact]
    public void RepeatedGets_OfSameKey_KeepItAlive()
    {
        var cache = new LruCache<int, int>(3);
        cache.Put(1, 10);
        cache.Put(2, 20);
        cache.Put(3, 30);

        for (var i = 4; i < 10; i++)
        {
            cache.TryGet(1, out _);
            cache.Put(i, i * 10);
        }

        Assert.True(cache.TryGet(1, out var v));
        Assert.Equal(10, v);
        Assert.Equal(3, cache.Count);
    }

    [Fact]
    public void Get_OfOnlyEntry_ThenPut_Works()
    {
        var cache = new LruCache<int, string>(2);
        cache.Put(1, "a");
        cache.TryGet(1, out _);
        cache.TryGet(1, out _);
        cache.Put(2, "b");
        cache.Put(3, "c");        // evicts 1

        Assert.False(cache.TryGet(1, out _));
        Assert.True(cache.TryGet(2, out _));
        Assert.True(cache.TryGet(3, out _));
    }

    [Fact]
    public void Count_NeverExceedsCapacity()
    {
        var cache = new LruCache<int, int>(5);
        for (var i = 0; i < 100; i++)
        {
            cache.Put(i, i);
            Assert.True(cache.Count <= 5);
        }
        Assert.Equal(5, cache.Count);
    }

    [Fact]
    public void ManyOperations_StayFast()
    {
        // 500k mixed operations on a 10k-capacity cache: an O(n) lookup or move would crawl.
        var cache = new LruCache<int, int>(10_000);
        for (var i = 0; i < 500_000; i++)
        {
            cache.Put(i % 20_000, i);
            cache.TryGet((i * 7) % 20_000, out _);
        }
        Assert.Equal(10_000, cache.Count);
    }
}
