using Row = System.Collections.Generic.Dictionary<string, string>;

namespace Drills.Craft;

[Trait("Phase", "8")]
public class IndexOrNotTests
{
    private sealed class Cost
    {
        public int Reads, RowWrites, Lookups, Adds, Removes;
        public List<string> Indexes { get; } = [];
        public void Reset() => Reads = RowWrites = Lookups = Adds = Removes = 0;
    }

    private sealed class CountingStore(Cost cost) : IndexedTable.IRowStore
    {
        public List<Row> Rows { get; } = [];
        public int Count => Rows.Count;

        public int Append(IReadOnlyDictionary<string, string> row)
        {
            cost.RowWrites++;
            Rows.Add(new Row(row));
            return Rows.Count - 1;
        }

        public Row Read(int rowId)
        {
            cost.Reads++;
            return new Row(Rows[rowId]);
        }

        public void Write(int rowId, IReadOnlyDictionary<string, string> row)
        {
            cost.RowWrites++;
            Rows[rowId] = new Row(row);
        }
    }

    private sealed class CountingIndex(Cost cost) : IndexedTable.IColumnIndex
    {
        private readonly Dictionary<string, HashSet<int>> _entries = [];

        public void Add(string value, int rowId)
        {
            cost.Adds++;
            if (!_entries.TryGetValue(value, out var ids)) _entries[value] = ids = [];
            ids.Add(rowId);
        }

        public void Remove(string value, int rowId)
        {
            cost.Removes++;
            if (_entries.TryGetValue(value, out var ids)) ids.Remove(rowId);
        }

        public IEnumerable<int> Lookup(string value)
        {
            cost.Lookups++;
            return _entries.TryGetValue(value, out var ids) ? ids.Reverse().ToArray() : [];
        }
    }

    private static (IndexedTable Table, Cost Cost, CountingStore Store) Setup()
    {
        var cost = new Cost();
        var store = new CountingStore(cost);
        var table = new IndexedTable(store, column =>
        {
            cost.Indexes.Add(column);
            return new CountingIndex(cost);
        });
        return (table, cost, store);
    }

    private static Row Person(string name, string city, string plan = "free") =>
        new() { ["name"] = name, ["city"] = city, ["plan"] = plan };

    private static (IndexedTable Table, Cost Cost, CountingStore Store) ThreePeople()
    {
        var s = Setup();
        s.Table.Insert(Person("Ada", "Oslo"));
        s.Table.Insert(Person("Bo", "Rome"));
        s.Table.Insert(Person("Cy", "Oslo"));
        return s;
    }

    private static string[] Names(IEnumerable<IReadOnlyDictionary<string, string>> rows) => rows.Select(r => r["name"]).ToArray();

    /// <summary>n people, of whom ids 10 and 20 live in Oslo.</summary>
    private static void Fill(IndexedTable table, int n)
    {
        for (var i = 0; i < n; i++) table.Insert(Person($"p{i}", i is 10 or 20 ? "Oslo" : "Rome"));
    }

    [Fact]
    public void Find_InEmptyTable() => Assert.Empty(Setup().Table.Find("city", "Oslo"));

    [Fact]
    public void Insert_ReturnsIds_AndFindReturnsOldestFirst()
    {
        var (table, _, _) = Setup();
        Assert.Equal(0, table.Insert(Person("Ada", "Oslo")));
        Assert.Equal(1, table.Insert(Person("Bo", "Rome")));
        Assert.Equal(2, table.Insert(Person("Cy", "Oslo")));
        Assert.Equal(new[] { "Ada", "Cy" }, Names(table.Find("city", "Oslo")));
        Assert.Empty(table.Find("city", "Lima"));
    }

    [Fact]
    public void WithoutIndex_EveryRowIsRead()
    {
        var (table, cost, _) = Setup();
        Fill(table, 1000);
        cost.Reset();
        Assert.Equal(new[] { "p10", "p20" }, Names(table.Find("city", "Oslo")));
        Assert.Equal(1000, cost.Reads);
        Assert.Empty(cost.Indexes);
    }

    [Fact]
    public void WithIndex_OnlyMatchingRowsAreRead()
    {
        var (table, cost, _) = Setup();
        table.CreateIndex("city");
        Fill(table, 1000);
        cost.Reset();
        Assert.Equal(new[] { "p10", "p20" }, Names(table.Find("city", "Oslo")));
        Assert.Equal((2, 1), (cost.Reads, cost.Lookups));
        Assert.Equal(new[] { "city" }, cost.Indexes);
    }

    [Fact]
    public void MissingValue_CostsNoReads_WhenIndexed()
    {
        var (table, cost, _) = ThreePeople();
        table.CreateIndex("city");
        cost.Reset();
        Assert.Empty(table.Find("city", "Lima"));
        Assert.Equal(0, cost.Reads);
    }

    [Fact]
    public void IndexOnOneColumn_DoesNotHelpAnother()
    {
        var (table, cost, _) = ThreePeople();
        table.CreateIndex("city");
        cost.Reset();
        Assert.Equal(new[] { "Bo" }, Names(table.Find("name", "Bo")));
        Assert.Equal((3, 0), (cost.Reads, cost.Lookups));
    }

    [Fact]
    public void ColumnWithOneValue_IndexSavesNoReads()
    {
        var (table, cost, _) = ThreePeople();
        table.CreateIndex("plan");
        cost.Reset();
        Assert.Equal(new[] { "Ada", "Bo", "Cy" }, Names(table.Find("plan", "free")));
        Assert.Equal((3, 1), (cost.Reads, cost.Lookups));
    }

    [Fact]
    public void CreateIndex_OnExistingRows_ReadsEachOnce()
    {
        var (table, cost, _) = ThreePeople();
        cost.Reset();
        table.CreateIndex("city");
        Assert.Equal((3, 3, 0, 0), (cost.Reads, cost.Adds, cost.Removes, cost.RowWrites));
        Assert.Equal(new[] { "Ada", "Cy" }, Names(table.Find("city", "Oslo")));
    }

    [Fact]
    public void CreateIndex_Twice_Throws()
    {
        var (table, _, _) = ThreePeople();
        table.CreateIndex("city");
        Assert.Throws<InvalidOperationException>(() => table.CreateIndex("city"));
    }

    [Theory]
    [InlineData("")]
    [InlineData("city")]
    [InlineData("city,name,plan")]
    public void EveryIndex_IsWrittenOnEveryInsert(string indexed)
    {
        var columns = indexed.Split(',', StringSplitOptions.RemoveEmptyEntries);
        var (table, cost, _) = Setup();
        foreach (var column in columns) table.CreateIndex(column);
        Fill(table, 100);
        Assert.Equal((100 * columns.Length, 0), (cost.Adds, cost.Reads));
    }

    [Fact]
    public void Update_IndexedColumn_MovesTheEntry()
    {
        var (table, cost, _) = ThreePeople();
        table.CreateIndex("city");
        cost.Reset();
        table.Update(0, new Row { ["city"] = "Rome" });
        Assert.Equal((1, 1), (cost.Removes, cost.Adds));
        Assert.Equal(new[] { "Cy" }, Names(table.Find("city", "Oslo")));
        Assert.Equal(new[] { "Ada", "Bo" }, Names(table.Find("city", "Rome")));
    }

    [Fact]
    public void Update_UnindexedColumn_WritesNoIndex()
    {
        var (table, cost, _) = ThreePeople();
        table.CreateIndex("city");
        cost.Reset();
        table.Update(1, new Row { ["plan"] = "pro" });
        Assert.Equal((0, 0), (cost.Removes, cost.Adds));
        Assert.Equal(Person("Bo", "Rome", "pro"), Assert.Single(table.Find("city", "Rome")));
    }

    [Fact]
    public void Update_SameValue_WritesNoIndex()
    {
        var (table, cost, _) = ThreePeople();
        table.CreateIndex("city");
        cost.Reset();
        table.Update(0, new Row { ["city"] = "Oslo", ["plan"] = "pro" });
        Assert.Equal((0, 0), (cost.Removes, cost.Adds));
        Assert.Equal(new[] { "Ada" }, Names(table.Find("plan", "pro")));
    }

    [Theory]
    [InlineData(3)]
    [InlineData(-1)]
    public void Update_MissingRow_Throws_AndWritesNothing(int rowId)
    {
        var (table, cost, store) = ThreePeople();
        table.CreateIndex("city");
        cost.Reset();
        Assert.Throws<ArgumentOutOfRangeException>(() => table.Update(rowId, new Row { ["city"] = "Lima" }));
        Assert.Equal((0, 0, 0, 3), (cost.RowWrites, cost.Adds, cost.Removes, store.Count));
    }

    [Fact]
    public void ManyIndexedLookups()
    {
        var (table, cost, _) = Setup();
        table.CreateIndex("name");
        Fill(table, 20_000);
        cost.Reset();
        var found = 0;
        for (var i = 0; i < 2000; i++) found += table.Find("name", $"p{i * 10}").Count;
        Assert.Equal((2000, 2000), (found, cost.Reads));
    }
}
