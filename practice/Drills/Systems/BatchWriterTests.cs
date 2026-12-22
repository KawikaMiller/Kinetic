namespace Drills.Systems;

[Trait("Phase", "7")]
public class BatchWriterTests
{
    private sealed class FakeSink : IBatchSink
    {
        private int _failures;

        /// <summary>A copy of every batch that was accepted.</summary>
        public List<string[]> Batches { get; } = [];

        /// <summary>The very lists that were handed to Send.</summary>
        public List<IReadOnlyList<string>> Held { get; } = [];

        public int Disposals { get; private set; }

        public void FailSends(int count) => _failures = count;

        public void Send(IReadOnlyList<string> lines)
        {
            ObjectDisposedException.ThrowIf(Disposals > 0, this);
            if (_failures > 0)
            {
                _failures--;
                throw new IOException("The sink could not be reached.");
            }
            Batches.Add([.. lines]);
            Held.Add(lines);
        }

        public void Dispose() => Disposals++;

        public IEnumerable<string> Lines => Batches.SelectMany(b => b);
    }

    private static void AddAll(BatchWriter writer, params string[] lines)
    {
        foreach (var line in lines) writer.Add(line);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void Constructor_BatchSizeBelowOne_ThrowsAndLeavesTheSinkAlone(int batchSize)
    {
        var sink = new FakeSink();
        Assert.Throws<ArgumentOutOfRangeException>(() => new BatchWriter(sink, batchSize));
        Assert.Equal(0, sink.Disposals);
        Assert.Empty(sink.Batches);
    }

    [Fact]
    public void Lines_AreSentWhenABatchIsFull()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 2);
        writer.Add("a");
        Assert.Empty(sink.Batches);
        writer.Add("b");
        Assert.Equal([["a", "b"]], sink.Batches);
        AddAll(writer, "c", "d", "e");
        Assert.Equal([["a", "b"], ["c", "d"]], sink.Batches);
    }

    [Fact]
    public void Dispose_SendsTheRest_ThenReleasesTheSink()
    {
        var sink = new FakeSink();
        using (var writer = new BatchWriter(sink, 3))
            AddAll(writer, "a", "b", "c", "d");

        Assert.Equal([["a", "b", "c"], ["d"]], sink.Batches);
        Assert.Equal(1, sink.Disposals);
    }

    [Fact]
    public void WhenTheUsingBlockThrows_TheSinkIsStillReleased()
    {
        var sink = new FakeSink();
        Action body = () =>
        {
            using var writer = new BatchWriter(sink, 3);
            writer.Add("a");
            throw new InvalidOperationException("something else went wrong");
        };
        Assert.Throws<InvalidOperationException>(body);
        Assert.Equal([["a"]], sink.Batches);
        Assert.Equal(1, sink.Disposals);
    }

    [Fact]
    public void DisposingAnUnusedWriter_ReleasesAndSendsNothing()
    {
        var sink = new FakeSink();
        new BatchWriter(sink, 3).Dispose();
        Assert.Empty(sink.Batches);
        Assert.Equal(1, sink.Disposals);
    }

    [Fact]
    public void DisposeTwice_ReleasesOnce()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 5);
        writer.Add("a");
        writer.Dispose();
        writer.Dispose();
        Assert.Equal([["a"]], sink.Batches);
        Assert.Equal(1, sink.Disposals);
    }

    [Fact]
    public void UsingADisposedWriter_Throws()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 1);
        writer.Dispose();
        Assert.Throws<ObjectDisposedException>(() => writer.Add("a"));
        Assert.Throws<ObjectDisposedException>(writer.Flush);
        Assert.Empty(sink.Batches);
        Assert.Equal(1, sink.Disposals);
    }

    [Fact]
    public void Flush_SendsAPartBatch_AndNothingWhenThereIsNothing()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 10);
        writer.Flush();
        AddAll(writer, "a", "a", "");
        writer.Flush();
        writer.Flush();
        Assert.Equal([["a", "a", ""]], sink.Batches);
        writer.Add("b");
        writer.Dispose();
        Assert.Equal([["a", "a", ""], ["b"]], sink.Batches);
    }

    [Fact]
    public void AFailedFlush_KeepsTheLines()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 10);
        AddAll(writer, "a", "b");
        sink.FailSends(1);
        Assert.Throws<IOException>(writer.Flush);
        writer.Add("c");
        writer.Flush();
        Assert.Equal(["a", "b", "c"], sink.Lines);
    }

    [Fact]
    public void AFailedSendDuringAdd_KeepsEveryLine()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 2);
        writer.Add("a");
        sink.FailSends(1);
        Assert.Throws<IOException>(() => writer.Add("b"));
        writer.Add("c");
        // Sent by that Add, before any Dispose.
        Assert.Equal(["a", "b", "c"], sink.Lines);
        writer.Dispose();
        Assert.Equal(["a", "b", "c"], sink.Lines);
        Assert.Equal(1, sink.Disposals);
    }

    [Fact]
    public void TheSinkIsReleased_EvenWhenTheLastSendFails()
    {
        var sink = new FakeSink();
        var writer = new BatchWriter(sink, 10);
        writer.Add("a");
        sink.FailSends(1);
        Assert.Throws<IOException>(writer.Dispose);
        Assert.Equal(1, sink.Disposals);
        writer.Dispose();
        Assert.Equal(1, sink.Disposals);
        Assert.Throws<ObjectDisposedException>(() => writer.Add("b"));
    }

    [Fact]
    public void SentBatches_AreNotChangedAfterwards_AndEveryLineArrives()
    {
        var sink = new FakeSink();
        var lines = Enumerable.Range(0, 10_000).Select(i => $"line {i}").ToArray();
        using (var writer = new BatchWriter(sink, 7))
            AddAll(writer, lines);

        Assert.All(sink.Batches, b => Assert.InRange(b.Length, 1, 7));
        Assert.Equal(lines, sink.Lines);
        Assert.Equal(lines, sink.Held.SelectMany(b => b));
    }
}
