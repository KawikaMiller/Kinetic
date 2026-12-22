import type { Case } from '../types.ts';
import { callCase } from '../runner/helpers.ts';

const customer = (id: number, name: string) => ({ id, name });
const order = (id: number, customerId: number | null, amount: number, status = 'paid') => ({ id, customerId, amount, status });
const row = (id: number, name: string, paidOrders: number, total: number) => ({ id, name, paidOrders, total });

const PEOPLE = [customer(1, 'Ada'), customer(2, 'Bo'), customer(3, 'Cy')];
const ORDERS = [order(1, 1, 500), order(2, 1, 250), order(3, 2, 900)];
const keeps = { keepsInputs: true };

export default [
  callCase('Totals per customer, biggest first', [PEOPLE, ORDERS, 0], [row(2, 'Bo', 1, 900), row(1, 'Ada', 2, 750), row(3, 'Cy', 0, 0)], keeps),
  callCase(
    'Only paid orders count',
    [[customer(1, 'Ada')], [order(1, 1, 100), order(2, 1, 900, 'cancelled'), order(3, 1, 900, 'pending')], 0],
    [row(1, 'Ada', 1, 100)],
  ),
  callCase(
    'A customer with nothing paid still appears',
    [[customer(1, 'Ada'), customer(2, 'Bo')], [order(1, 1, 100), order(2, 2, 900, 'cancelled')], 0],
    [row(1, 'Ada', 1, 100), row(2, 'Bo', 0, 0)],
  ),
  callCase('Two orders of the same amount both count', [[customer(1, 'Ada')], [order(1, 1, 300), order(2, 1, 300)], 0], [row(1, 'Ada', 2, 600)]),
  callCase(
    'Customers who share a name stay apart',
    [[customer(2, 'Sam'), customer(1, 'Sam')], [order(1, 1, 100), order(2, 2, 100)], 0],
    [row(1, 'Sam', 1, 100), row(2, 'Sam', 1, 100)],
    keeps,
  ),
  callCase(
    'Ties are ordered by name',
    [[customer(1, 'Cy'), customer(2, 'Ada'), customer(3, 'Bo')], [], 0],
    [row(2, 'Ada', 0, 0), row(3, 'Bo', 0, 0), row(1, 'Cy', 0, 0)],
    keeps,
  ),
  callCase('Names are in plain character order', [[customer(1, 'bo'), customer(2, 'Cy')], [], 0], [row(2, 'Cy', 0, 0), row(1, 'bo', 0, 0)]),
  callCase('Orders with no matching customer are ignored', [[customer(1, 'Ada')], [order(1, 99, 500), order(2, null, 700), order(3, 1, 5)], 0], [row(1, 'Ada', 1, 5)]),
  callCase('minTotal includes a total equal to it', [PEOPLE, ORDERS, 750], [row(2, 'Bo', 1, 900), row(1, 'Ada', 2, 750)]),
  callCase('minTotal is about the whole total, not one order', [PEOPLE, ORDERS, 600], [row(2, 'Bo', 1, 900), row(1, 'Ada', 2, 750)]),
  callCase('A minimum of 1 leaves out those who paid nothing', [PEOPLE, ORDERS, 1], [row(2, 'Bo', 1, 900), row(1, 'Ada', 2, 750)]),
  callCase('Nobody spent enough', [PEOPLE, ORDERS, 10_000], []),
  callCase('No customers', [[], ORDERS, 0], []),
  callCase('No orders', [[customer(1, 'Ada')], [], 0], [row(1, 'Ada', 0, 0)]),
  callCase(
    '20,000 customers and 100,000 orders',
    () => [
      Array.from({ length: 20_000 }, (_, i) => customer(i + 1, `C${i + 1}`)),
      Array.from({ length: 100_000 }, (_, i) => order(i + 1, (i % 20_000) + 1, (i % 20_000) + 1)),
      99_995,
    ],
    [row(20_000, 'C20000', 5, 100_000), row(19_999, 'C19999', 5, 99_995)],
    { budgetMs: 500 },
  ),
] satisfies Case[];
