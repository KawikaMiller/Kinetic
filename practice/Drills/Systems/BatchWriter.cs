namespace Drills.Systems;

/// <summary>Where batches go. Disposing it releases it.</summary>
public interface IBatchSink : IDisposable
{
    /// <summary>Takes one batch. May throw.</summary>
    void Send(IReadOnlyList<string> lines);
}

/// <summary>
/// Collects lines and sends them to a sink in batches. The writer owns the sink: disposing the
/// writer disposes the sink, so nothing is leaked and nothing is lost.
///
/// - Add(line):  keeps the line; sends the waiting lines whenever there are batchSize or more.
/// - Flush():    sends whatever is waiting now (nothing if nothing is waiting).
/// - Dispose():  sends what is waiting and disposes the sink.
///
/// - If a send fails, the exception reaches the caller and the unsent lines are kept, so a later
///   send includes them, in order.
/// - The sink is disposed exactly once, even when the last send inside Dispose() fails (that
///   exception still reaches the caller, and those lines are lost). Disposing again does nothing.
/// - Add and Flush after Dispose: ObjectDisposedException.
/// - Constructor: batchSize must be >= 1, otherwise throw ArgumentOutOfRangeException and leave
///   the sink alone.
/// - No empty batches. A batch holds at most batchSize lines unless earlier sends failed.
///
/// Example (batchSize 2): Add a, b, c sends [a, b]. Dispose() then sends [c] and disposes the sink.
///
/// Before coding, answer in chat: in how many ways can Dispose() end, and is the sink released on
/// each? What state does a failed send leave behind?
/// </summary>
public sealed class BatchWriter : IDisposable
{
    public BatchWriter(IBatchSink sink, int batchSize)
    {
        throw new NotImplementedException();
    }

    public void Add(string line) => throw new NotImplementedException();

    public void Flush() => throw new NotImplementedException();

    public void Dispose() => throw new NotImplementedException();
}
