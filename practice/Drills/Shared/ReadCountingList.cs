using System.Collections;

namespace Drills;

/// <summary>Counts element reads and fails as soon as there are too many, so slow code is stopped early.</summary>
internal sealed class ReadCountingList(IReadOnlyList<int> values, int limit) : IReadOnlyList<int>
{
    private int _reads;

    public int this[int index]
    {
        get
        {
            if (++_reads > limit)
                Assert.Fail($"Read more than {limit} elements of {values.Count}: too many for the required complexity.");
            return values[index];
        }
    }

    public int Count => values.Count;

    public IEnumerator<int> GetEnumerator()
    {
        for (var i = 0; i < Count; i++)
            yield return this[i];
    }

    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
}
