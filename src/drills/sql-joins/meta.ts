import type { DrillMeta } from '../types.ts';

export default {
  id: 'sql-joins',
  lessonId: 'sql-basics',
  title: 'Joins and Aggregates',
  entry: 'customerReport',
  difficulty: 'core',
  prompt: [
    'Report what each customer has spent. You have two tables as arrays: `customers` (`id`, `name`) and `orders` (`id`, `customerId`, `amount` in cents, `status`).',
    '`customerReport(customers, orders, minTotal)` returns one row `{ id, name, paidOrders, total }` per customer whose total is at least `minTotal`. Only orders with status `"paid"` count, both for `paidOrders` and for `total`. A customer with none of them has 0 and 0, and so appears when `minTotal` is 0.',
    'Order the rows by `total`, largest first; ties by `name` in plain character order, then by `id`.',
    'The two versions of this drill teach different things. Here in the browser you join and group the rows by hand, to see what a database has to do. The C# version gives you a real SQLite database and asks for the SQL: do both.',
  ],
  examples: [
    {
      call: 'customerReport([{id:1,name:"Ada"},{id:2,name:"Bo"}], [{id:1,customerId:1,amount:500,status:"paid"}, {id:2,customerId:1,amount:900,status:"cancelled"}], 0)',
      returns: '[{id:1,name:"Ada",paidOrders:1,total:500}, {id:2,name:"Bo",paidOrders:0,total:0}]',
    },
  ],
  constraints: [
    'Customer ids are unique; names need not be.',
    'An order whose `customerId` is `null` or matches no customer is ignored.',
    'Neither array is modified. The biggest test has 20,000 customers and 100,000 orders.',
  ],
  think: [
    'If you wrote this as SQL, which clause would each sentence of the task become?',
    'How many times does your plan look at each order?',
  ],
  hints: [
    'For each order, what do you need to be able to find quickly, and what are you adding up?',
    'A hash join followed by a group-by: build a lookup keyed by customer id with a running count and sum, pass over the orders once, then filter and sort the groups.',
  ],
  csharp: 'practice/Drills/Craft/SqlJoins.cs',
} satisfies DrillMeta;
