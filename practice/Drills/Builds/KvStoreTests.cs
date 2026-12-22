using System.Diagnostics;

namespace Drills.Builds;

[Trait("Phase", "7")]
public sealed class KvStoreTests : IDisposable
{
    private readonly string _folder = Directory.CreateTempSubdirectory("kv-drill-").FullName;
    private int _files;

    public void Dispose()
    {
        try
        {
            Directory.Delete(_folder, recursive: true);
        }
        catch (IOException)
        {
            // A store the test left open still holds its file (Windows). The temp folder can stay.
        }
    }

    private string NewPath() => Path.Combine(_folder, $"store-{_files++}.log");

    /// <summary>The file's bytes as another program sees them, even while a store has it open.</summary>
    private static byte[] BytesOf(string path)
    {
        if (!File.Exists(path)) return [];
        using var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        using var all = new MemoryStream();
        file.CopyTo(all);
        return all.ToArray();
    }

    private string PathHolding(byte[] bytes)
    {
        var path = NewPath();
        File.WriteAllBytes(path, bytes);
        return path;
    }

    private static string? Get(KvStore store, string key) => store.TryGet(key, out var value) ? value : null;

    private static string?[] Snapshot(KvStore store, string[] keys) => [.. keys.Select(key => Get(store, key))];

    [Fact]
    public void ANewStore_IsEmpty()
    {
        using var store = new KvStore(NewPath());
        Assert.Equal(0, store.Count);
        Assert.False(store.TryGet("a", out _));
        Assert.False(store.Delete("a"));
    }

    [Fact]
    public void SetOverwriteAndDelete()
    {
        using var store = new KvStore(NewPath());
        store.Set("a", "1");
        store.Set("b", "2");
        store.Set("a", "3");
        Assert.Equal("3", Get(store, "a"));
        Assert.Equal("2", Get(store, "b"));
        Assert.Equal(2, store.Count);
        Assert.True(store.Delete("a"));
        Assert.False(store.Delete("a"));
        Assert.Null(Get(store, "a"));
        Assert.Equal(1, store.Count);
    }

    [Fact]
    public void Changes_SurviveReopening()
    {
        var path = NewPath();
        using (var store = new KvStore(path))
            store.Set("a", "1");

        using (var store = new KvStore(path))
        {
            Assert.Equal("1", Get(store, "a"));
            store.Set("b", "2");
            store.Set("a", "changed");
            store.Set("c", "3");
            store.Delete("c");
        }

        using var again = new KvStore(path);
        Assert.Equal<IEnumerable<string?>>(["changed", "2", null], Snapshot(again, ["a", "b", "c"]));
        Assert.Equal(2, again.Count);
    }

    [Fact]
    public void ReturnedChanges_AreInTheFileWhileTheStoreIsStillOpen()
    {
        var path = NewPath();
        using var store = new KvStore(path);
        store.Set("a", "1");
        store.Set("b", "2");
        store.Delete("a");

        // What a crash right now would leave behind.
        using var revived = new KvStore(PathHolding(BytesOf(path)));
        Assert.Equal<IEnumerable<string?>>([null, "2"], Snapshot(revived, ["a", "b"]));
    }

    [Fact]
    public void AwkwardKeysAndValues_ComeBackExactly()
    {
        (string Key, string Value)[] pairs =
        [
            ("", "empty key"),
            ("empty value", ""),
            ("line\nbreak", "a\r\nb\n"),
            ("k=v;,|\t", "\"quoted\" \\ {json: [1]}"),
            ("nul\0", "\0\0"),
            ("ünïcode ☕ 𝄞", "é日本語 😀"),
            ("long", new string('x', 70_000)),
        ];
        var path = NewPath();
        using (var store = new KvStore(path))
            foreach (var (key, value) in pairs) store.Set(key, value);

        using var revived = new KvStore(path);
        foreach (var (key, value) in pairs) Assert.Equal(value, Get(revived, key));
        Assert.Equal(pairs.Length, revived.Count);
    }

    [Fact]
    public void TheFileOnlyGrowsByAppending()
    {
        var path = NewPath();
        using var store = new KvStore(path);
        var earlier = BytesOf(path);
        Action[] steps = [() => store.Set("a", "1"), () => store.Set("a", "2"), () => store.Delete("a"), () => store.Set("b", "3")];
        foreach (var step in steps)
        {
            step();
            var now = BytesOf(path);
            Assert.True(now.Length > earlier.Length, "each change should add to the end of the file");
            Assert.Equal(earlier, now[..earlier.Length]);
            earlier = now;
        }
    }

    /// <summary>
    /// Cuts the file at every length between "before the change" and "after it". Each cut must
    /// give the old state or the new one, keep it through another restart, and accept writes.
    /// </summary>
    private void CrashEverywhere(Action<KvStore> setUp, Action<KvStore> change, string[] keys, string?[] before, string?[] after)
    {
        var path = NewPath();
        byte[] start, full;
        using (var store = new KvStore(path))
        {
            setUp(store);
            start = BytesOf(path);
            change(store);
            full = BytesOf(path);
        }
        Assert.True(full.Length > start.Length, "the change should add to the end of the file");
        Assert.Equal(start, full[..start.Length]);

        for (var length = start.Length; length <= full.Length; length++)
        {
            var cut = PathHolding(full[..length]);
            var label = $"file cut to {length} bytes (the change ran from {start.Length} to {full.Length})";
            string?[] state;
            using (var revived = new KvStore(cut))
            {
                state = Snapshot(revived, keys);
                Assert.True(
                    state.SequenceEqual(after) || (length < full.Length && state.SequenceEqual(before)),
                    $"{label}: got [{string.Join(", ", state.Select(v => v ?? "absent"))}]");
                revived.Set("later", "still works");
            }

            using var again = new KvStore(cut);
            Assert.True(Get(again, "later") == "still works", $"{label}: a write made after restarting was lost on the next restart");
            Assert.Equal<IEnumerable<string?>>(state, Snapshot(again, keys));
        }
    }

    [Fact]
    public void ACrashWhileAddingAKey() =>
        CrashEverywhere(
            s => s.Set("a", "1"),
            s => s.Set("b", "two\nlines ☕"),
            ["a", "b"],
            ["1", null],
            ["1", "two\nlines ☕"]);

    [Fact]
    public void ACrashWhileOverwritingAKey() =>
        CrashEverywhere(
            s =>
            {
                s.Set("a", "old value");
                s.Set("b", "keep");
            },
            s => s.Set("a", "new"),
            ["a", "b"],
            ["old value", "keep"],
            ["new", "keep"]);

    [Fact]
    public void ACrashWhileDeletingAKey() =>
        CrashEverywhere(
            s =>
            {
                s.Set("a", "1");
                s.Set("b", "2");
            },
            s => s.Delete("a"),
            ["a", "b"],
            ["1", "2"],
            [null, "2"]);

    [Fact]
    public void ACrashDuringTheVeryFirstWrite() =>
        CrashEverywhere(_ => { }, s => s.Set("first", "value"), ["first"], [null], ["value"]);

    [Fact]
    public void RestoringManyChanges()
    {
        // Fewer than the TypeScript twin: every change here really does go to the disk.
        var path = NewPath();
        using (var store = new KvStore(path))
            for (var i = 0; i < 2_000; i++) store.Set($"key{i % 500}", $"value {i}");

        var clock = Stopwatch.StartNew();
        using var revived = new KvStore(path);
        Assert.True(clock.Elapsed < TimeSpan.FromSeconds(3), $"reopening took {clock.ElapsedMilliseconds} ms");
        Assert.Equal(500, revived.Count);
        Assert.Equal("value 1542", Get(revived, "key42"));
    }
}
