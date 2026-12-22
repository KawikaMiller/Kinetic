namespace Drills.Craft;

/// <summary>
/// Index or Not? Build the part of a database that decides how to reach rows, and feel what an index
/// costs as well as what it saves. The tests count every row read and every index write.
///
/// The store holds the rows (ids 0, 1, 2 ...). makeIndex(column) hands you an empty index for one
/// column. Lookup returns row ids in no particular order.
///
/// - Insert(row): stores the row and returns its id.
/// - Update(rowId, changes): changes some columns. ArgumentOutOfRangeException for a missing id
///   (nothing written). A column whose value does not change costs no index writes.
/// - Find(column, value): the matching rows, oldest id first. On an indexed column: one Lookup and
///   only the matching rows are read. On any other column: every row is read.
/// - CreateIndex(column): may be called when rows exist; reads each once.
///   InvalidOperationException if that column is already indexed.
///
///   1,000 rows, 2 in "Oslo", no index:  Find("city", "Oslo")  -> 2 rows, 1,000 reads
///   after CreateIndex("city"):          Find("city", "Oslo")  -> 2 rows, 2 reads
///
/// Constraints: don't keep your own copy of the rows. Every row has every column that is used.
///
/// Before coding, answer in chat:
/// - Predict row reads and index writes per operation with no index, one index and three.
/// - When would an index make things worse overall?
/// </summary>
public class IndexedTable
{
    public interface IRowStore
    {
        int Count { get; }
        int Append(IReadOnlyDictionary<string, string> row);
        /// <summary>A copy of the row. Every call is counted.</summary>
        Dictionary<string, string> Read(int rowId);
        void Write(int rowId, IReadOnlyDictionary<string, string> row);
    }

    public interface IColumnIndex
    {
        void Add(string value, int rowId);
        void Remove(string value, int rowId);
        IEnumerable<int> Lookup(string value);
    }

    public IndexedTable(IRowStore store, Func<string, IColumnIndex> makeIndex) => throw new NotImplementedException();

    public int Insert(IReadOnlyDictionary<string, string> row) => throw new NotImplementedException();

    public void Update(int rowId, IReadOnlyDictionary<string, string> changes) => throw new NotImplementedException();

    public IReadOnlyList<IReadOnlyDictionary<string, string>> Find(string column, string value) =>
        throw new NotImplementedException();

    public void CreateIndex(string column) => throw new NotImplementedException();
}
