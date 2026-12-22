namespace Drills.Systems;

/// <summary>
/// Parse without allocating.
///
/// A line holds entries separated by ';', each written key=value. SumFor returns the sum of the
/// values of every entry whose key is exactly name (ordinal, case-sensitive), WITHOUT allocating
/// anything on the heap. The tests measure the bytes allocated by the call.
///
/// - A key is one or more characters other than ';' and '='.
/// - A value is an optional '-' followed by one or more digits, and fits in an int.
/// - Empty entries (as in "a=1;;a=2;") are skipped.
/// - Any other entry makes the whole line invalid, whether or not its key matches:
///   throw FormatException.
///
/// Examples: SumFor("cpu=4;mem=16;cpu=2", "cpu") is 6. SumFor("a=-5;;b=1;", "a") is -5.
/// SumFor("a=1;b=x", "a") throws.
///
/// The biggest test has 200,000 entries.
///
/// Before coding, answer in chat: which of the string methods you would normally reach for create
/// new strings or arrays? What can you learn about an entry without any of them?
/// </summary>
public static class RecordSum
{
    public static long SumFor(ReadOnlySpan<char> line, ReadOnlySpan<char> name) => throw new NotImplementedException();
}
