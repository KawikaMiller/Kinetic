using Microsoft.Data.Sqlite;

namespace Drills.Craft;

[Trait("Phase", "8")]
public class SqlJoinsTests
{
    private sealed record Customer(int Id, string Name);

    private sealed record Order(int Id, int? CustomerId, int Amount, string Status = "paid");

    private sealed record Row(long Id, string Name, long PaidOrders, long Total);

    private static readonly Customer[] People = [new(1, "Ada"), new(2, "Bo"), new(3, "Cy")];
    private static readonly Order[] Orders = [new(1, 1, 500), new(2, 1, 250), new(3, 2, 900)];

    private static List<Row> Report(IEnumerable<Customer> customers, IEnumerable<Order> orders, int minTotal)
    {
        using var connection = new SqliteConnection("Data Source=:memory:");
        connection.Open();
        // DESC keeps the stored order of customers different from ascending id, so a tie-break the query
        // leaves out cannot pass by luck.
        using (var transaction = connection.BeginTransaction())
        {
            using var schema = connection.CreateCommand();
            schema.Transaction = transaction;
            schema.CommandText = """
                CREATE TABLE customers(id INTEGER PRIMARY KEY DESC, name TEXT NOT NULL);
                CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER NOT NULL, status TEXT NOT NULL);
                CREATE INDEX orders_by_customer ON orders(customer_id);
                """;
            schema.ExecuteNonQuery();
            foreach (var c in customers)
                Insert(connection, transaction, "INSERT INTO customers VALUES ($a, $b)", c.Id, c.Name);
            foreach (var o in orders)
                Insert(connection, transaction, "INSERT INTO orders VALUES ($a, $b, $c, $d)", o.Id, o.CustomerId, o.Amount, o.Status);
            transaction.Commit();
        }

        using var query = connection.CreateCommand();
        query.CommandText = SqlJoins.CustomerReportSql;
        query.CommandTimeout = 5;
        query.Parameters.AddWithValue("@minTotal", minTotal);
        using var reader = query.ExecuteReader();
        Assert.Equal(new[] { "id", "name", "paid_orders", "total" }, Enumerable.Range(0, reader.FieldCount).Select(reader.GetName));
        var rows = new List<Row>();
        while (reader.Read())
        {
            Assert.False(reader.IsDBNull(2) || reader.IsDBNull(3), "paid_orders and total must be 0, not NULL");
            rows.Add(new Row(reader.GetInt64(0), reader.GetString(1), reader.GetInt64(2), reader.GetInt64(3)));
        }
        return rows;
    }

    private static void Insert(SqliteConnection connection, SqliteTransaction transaction, string sql, params object?[] values)
    {
        using var command = connection.CreateCommand();
        command.Transaction = transaction;
        command.CommandText = sql;
        for (var i = 0; i < values.Length; i++)
            command.Parameters.AddWithValue($"${(char)('a' + i)}", values[i] ?? DBNull.Value);
        command.ExecuteNonQuery();
    }

    [Fact]
    public void TotalsPerCustomer_BiggestFirst() =>
        Assert.Equal(new Row[] { new(2, "Bo", 1, 900), new(1, "Ada", 2, 750), new(3, "Cy", 0, 0) }, Report(People, Orders, 0));

    [Fact]
    public void OnlyPaidOrdersCount() =>
        Assert.Equal(new Row[] { new(1, "Ada", 1, 100) },
            Report([new(1, "Ada")], [new(1, 1, 100), new(2, 1, 900, "cancelled"), new(3, 1, 900, "pending")], 0));

    [Fact]
    public void CustomerWithNothingPaid_StillAppears() =>
        Assert.Equal(new Row[] { new(1, "Ada", 1, 100), new(2, "Bo", 0, 0) },
            Report([new(1, "Ada"), new(2, "Bo")], [new(1, 1, 100), new(2, 2, 900, "cancelled")], 0));

    [Fact]
    public void TwoOrdersOfTheSameAmount_BothCount() =>
        Assert.Equal(new Row[] { new(1, "Ada", 2, 600) }, Report([new(1, "Ada")], [new(1, 1, 300), new(2, 1, 300)], 0));

    [Fact]
    public void CustomersWhoShareAName_StayApart() =>
        Assert.Equal(new Row[] { new(1, "Sam", 1, 100), new(2, "Sam", 1, 100) },
            Report([new(2, "Sam"), new(1, "Sam")], [new(1, 1, 100), new(2, 2, 100)], 0));

    [Fact]
    public void Ties_AreOrderedByName() =>
        Assert.Equal(new Row[] { new(2, "Ada", 0, 0), new(3, "Bo", 0, 0), new(1, "Cy", 0, 0) },
            Report([new(1, "Cy"), new(2, "Ada"), new(3, "Bo")], [], 0));

    [Fact]
    public void Names_AreInPlainCharacterOrder() =>
        Assert.Equal(new Row[] { new(2, "Cy", 0, 0), new(1, "bo", 0, 0) }, Report([new(1, "bo"), new(2, "Cy")], [], 0));

    [Fact]
    public void OrdersWithNoMatchingCustomer_AreIgnored() =>
        Assert.Equal(new Row[] { new(1, "Ada", 1, 5) },
            Report([new(1, "Ada")], [new(1, 99, 500), new(2, null, 700), new(3, 1, 5)], 0));

    [Theory]
    [InlineData(750)]
    [InlineData(600)]
    [InlineData(1)]
    public void MinTotal_IsAboutTheWholeTotal_Inclusive(int minTotal) =>
        Assert.Equal(new Row[] { new(2, "Bo", 1, 900), new(1, "Ada", 2, 750) }, Report(People, Orders, minTotal));

    [Fact]
    public void NobodySpentEnough() => Assert.Empty(Report(People, Orders, 10_000));

    [Fact]
    public void NoCustomers() => Assert.Empty(Report([], Orders, 0));

    [Fact]
    public void NoOrders() => Assert.Equal(new Row[] { new(1, "Ada", 0, 0) }, Report([new(1, "Ada")], [], 0));

    [Fact]
    public void ManyCustomersAndOrders()
    {
        var customers = Enumerable.Range(1, 20_000).Select(i => new Customer(i, $"C{i}"));
        var orders = Enumerable.Range(0, 100_000).Select(i => new Order(i + 1, i % 20_000 + 1, i % 20_000 + 1));
        Assert.Equal(new Row[] { new(20_000, "C20000", 5, 100_000), new(19_999, "C19999", 5, 99_995) },
            Report(customers, orders, 99_995));
    }
}
