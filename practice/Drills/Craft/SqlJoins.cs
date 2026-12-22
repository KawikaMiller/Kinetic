namespace Drills.Craft;

/// <summary>
/// Joins and Aggregates, in real SQL. (The browser version of this drill has you join and group by
/// hand instead: the two teach different things, so do both.)
///
/// The tests create this schema in an in-memory SQLite database, fill it and run your query:
///
///   customers(id INTEGER PRIMARY KEY DESC, name TEXT NOT NULL)
///   orders(id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER NOT NULL, status TEXT NOT NULL)
///   with an index on orders(customer_id)
///
/// Return one row per customer whose total is at least @minTotal, with the columns, in this order:
///   id, name, paid_orders, total
/// Only orders with status 'paid' count, for both paid_orders and total. A customer with none of
/// them has 0 and 0 (not NULL), and so appears when @minTotal is 0. Order by total, largest first;
/// ties by name in plain character order
/// ("Cy" before "bo"), then by id. Amounts are in cents. Orders whose customer_id is NULL or matches no
/// customer are ignored. Customer names need not be unique.
///
///   Ada paid 500, cancelled 900; Bo has no orders; @minTotal 0
///     -> (1, Ada, 1, 500), (2, Bo, 0, 0)
///
/// Before coding, answer in chat:
/// - Which clause does each sentence above become?
/// - In what order does the database logically apply those clauses?
/// </summary>
public static class SqlJoins
{
    public static string CustomerReportSql => throw new NotImplementedException();
}
