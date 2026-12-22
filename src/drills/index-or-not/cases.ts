import type { Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

type Value = string | number;
type Row = Record<string, Value>;

interface Table {
  insert(row: Row): number;
  update(rowId: number, changes: Row): void;
  find(column: string, value: Value): Row[];
  createIndex(column: string): void;
}

/** A table over a store and indexes that count the work asked of them. */
function setup(subject: unknown) {
  const cost = { reads: 0, rowWrites: 0, lookups: 0, adds: 0, removes: 0, indexes: [] as string[] };
  const rows: Row[] = [];
  const store = {
    get size() {
      return rows.length;
    },
    append(row: Row) {
      cost.rowWrites++;
      return rows.push({ ...row }) - 1;
    },
    read(rowId: number) {
      cost.reads++;
      return { ...rows[rowId] };
    },
    write(rowId: number, row: Row) {
      cost.rowWrites++;
      rows[rowId] = { ...row };
    },
  };
  const makeIndex = (column: string) => {
    cost.indexes.push(column);
    const entries = new Map<Value, Set<number>>();
    return {
      add(value: Value, rowId: number) {
        cost.adds++;
        const ids = entries.get(value) ?? new Set<number>();
        entries.set(value, ids.add(rowId));
      },
      remove(value: Value, rowId: number) {
        cost.removes++;
        entries.get(value)?.delete(rowId);
      },
      lookup(value: Value) {
        cost.lookups++;
        return [...(entries.get(value) ?? [])].reverse();
      },
    };
  };
  const table = construct<Table>(subject, store, makeIndex);
  const reset = () => Object.assign(cost, { reads: 0, rowWrites: 0, lookups: 0, adds: 0, removes: 0 });
  return { table, cost, rows, reset };
}

const person = (name: string, city: string, plan = 'free'): Row => ({ name, city, plan });

function threePeople(subject: unknown) {
  const s = setup(subject);
  s.table.insert(person('Ada', 'Oslo'));
  s.table.insert(person('Bo', 'Rome'));
  s.table.insert(person('Cy', 'Oslo'));
  return s;
}

const names = (rows: Row[]) => rows.map((r) => r.name);

/** `n` people, of whom ids 10 and 20 live in Oslo. */
function fill(table: Table, n: number) {
  for (let i = 0; i < n; i++) table.insert(person(`p${i}`, i === 10 || i === 20 ? 'Oslo' : 'Rome'));
}

export default [
  scenario('Finding in an empty table', (subject, t) => {
    const { table } = setup(subject);
    t.equal(table.find('city', 'Oslo'), []);
  }),
  scenario('Insert returns ids and find returns rows oldest first', (subject, t) => {
    const { table } = setup(subject);
    t.equal([table.insert(person('Ada', 'Oslo')), table.insert(person('Bo', 'Rome')), table.insert(person('Cy', 'Oslo'))], [0, 1, 2]);
    t.equal(table.find('city', 'Oslo'), [person('Ada', 'Oslo'), person('Cy', 'Oslo')]);
    t.equal(table.find('city', 'Lima'), []);
  }),
  scenario('Without an index every row is read', (subject, t) => {
    const { table, cost, reset } = setup(subject);
    fill(table, 1000);
    reset();
    t.equal(names(table.find('city', 'Oslo')), ['p10', 'p20']);
    t.equal(cost.reads, 1000, 'row reads');
    t.equal(cost.indexes, [], 'indexes made');
  }),
  scenario('With an index only the matching rows are read', (subject, t) => {
    const { table, cost, reset } = setup(subject);
    table.createIndex('city');
    fill(table, 1000);
    reset();
    t.equal(names(table.find('city', 'Oslo')), ['p10', 'p20']);
    t.equal([cost.reads, cost.lookups], [2, 1], 'row reads, index lookups');
    t.equal(cost.indexes, ['city'], 'indexes made');
  }),
  scenario('A missing value costs no row reads when indexed', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    table.createIndex('city');
    reset();
    t.equal(table.find('city', 'Lima'), []);
    t.equal(cost.reads, 0, 'row reads');
  }),
  scenario('An index on one column does not help another', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    table.createIndex('city');
    reset();
    t.equal(names(table.find('name', 'Bo')), ['Bo']);
    t.equal([cost.reads, cost.lookups], [3, 0], 'row reads, index lookups');
  }),
  scenario('A column with one value: the index saves no reads', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    table.createIndex('plan');
    reset();
    t.equal(names(table.find('plan', 'free')), ['Ada', 'Bo', 'Cy']);
    t.equal([cost.reads, cost.lookups], [3, 1], 'row reads, index lookups');
  }),
  scenario('Creating an index on existing rows reads each once', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    reset();
    table.createIndex('city');
    t.equal([cost.reads, cost.adds, cost.removes, cost.rowWrites], [3, 3, 0, 0], 'reads, adds, removes, row writes');
    t.equal(names(table.find('city', 'Oslo')), ['Ada', 'Cy']);
  }),
  scenario('Creating the same index twice throws', (subject, t) => {
    const { table } = threePeople(subject);
    table.createIndex('city');
    t.throws(() => table.createIndex('city'));
  }),
  scenario('Every index is written on every insert', (subject, t) => {
    for (const columns of [[], ['city'], ['city', 'name', 'plan']]) {
      const { table, cost } = setup(subject);
      for (const column of columns) table.createIndex(column);
      fill(table, 100);
      t.equal([cost.adds, cost.reads], [100 * columns.length, 0], `index writes and row reads with ${columns.length} indexes`);
    }
  }),
  scenario('Updating an indexed column moves the entry', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    table.createIndex('city');
    reset();
    table.update(0, { city: 'Rome' });
    t.equal([cost.removes, cost.adds], [1, 1], 'index removes, adds');
    t.equal(names(table.find('city', 'Oslo')), ['Cy']);
    t.equal(table.find('city', 'Rome'), [person('Ada', 'Rome'), person('Bo', 'Rome')]);
  }),
  scenario('Updating an unindexed column writes no index', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    table.createIndex('city');
    reset();
    table.update(1, { plan: 'pro' });
    t.equal([cost.removes, cost.adds], [0, 0], 'index removes, adds');
    t.equal(table.find('city', 'Rome'), [person('Bo', 'Rome', 'pro')]);
  }),
  scenario('Writing the same value again writes no index', (subject, t) => {
    const { table, cost, reset } = threePeople(subject);
    table.createIndex('city');
    reset();
    table.update(0, { city: 'Oslo', plan: 'pro' });
    t.equal([cost.removes, cost.adds], [0, 0], 'index removes, adds');
    t.equal(names(table.find('plan', 'pro')), ['Ada']);
  }),
  scenario('Updating a missing row throws and writes nothing', (subject, t) => {
    const { table, cost, rows, reset } = threePeople(subject);
    table.createIndex('city');
    reset();
    t.throws(() => table.update(3, { city: 'Lima' }), 'id 3');
    t.throws(() => table.update(-1, { city: 'Lima' }), 'id -1');
    t.equal([cost.rowWrites, cost.adds, cost.removes, rows.length], [0, 0, 0, 3], 'row writes, adds, removes, rows');
  }),
  scenario('2,000 indexed lookups over 20,000 rows', (subject, t) => {
    const { table, cost, reset } = setup(subject);
    table.createIndex('name');
    fill(table, 20_000);
    reset();
    let found = 0;
    withinBudget(SCALE_BUDGET_MS, () => {
      for (let i = 0; i < 2000; i++) found += table.find('name', `p${i * 10}`).length;
    });
    t.equal([found, cost.reads], [2000, 2000], 'rows found, row reads');
  }),
] satisfies Case[];
