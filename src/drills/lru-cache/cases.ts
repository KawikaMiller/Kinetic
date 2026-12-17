import type { Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

interface Cache<K, V> {
  readonly size: number;
  get(key: K): V | undefined;
  put(key: K, value: V): void;
}

const cache = <K, V>(subject: unknown, capacity: number) => construct<Cache<K, V>>(subject, capacity);

export default [
  scenario('Capacity 0 throws', (subject, t) => {
    t.throws(() => cache<number, string>(subject, 0), 'a capacity of 0 should throw');
  }),
  scenario('Negative capacity throws', (subject, t) => {
    t.throws(() => cache<number, string>(subject, -1), 'a negative capacity should throw');
  }),
  scenario('A new cache is empty', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    t.equal(c.size, 0, 'size');
    t.equal(c.get(1), undefined, 'get on an empty cache');
  }),
  scenario('Put then get returns the value', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    t.equal(c.get(1), 'a');
    t.equal(c.size, 1, 'size');
  }),
  scenario('Getting a missing key gives undefined', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    t.equal(c.get(2), undefined);
  }),
  scenario('A full cache evicts the least recently used', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.put(2, 'b');
    c.put(3, 'c'); // evicts 1
    t.equal(c.get(1), undefined, 'key 1 should have been evicted');
    t.equal(c.get(2), 'b', 'key 2');
    t.equal(c.get(3), 'c', 'key 3');
    t.equal(c.size, 2, 'size');
  }),
  scenario('Get refreshes recency', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.put(2, 'b');
    c.get(1); // 1 is now the most recent
    c.put(3, 'c'); // evicts 2
    t.equal(c.get(1), 'a', 'key 1 should survive');
    t.equal(c.get(2), undefined, 'key 2 should have been evicted');
    t.equal(c.get(3), 'c', 'key 3');
  }),
  scenario('Putting an existing key updates it and does not grow', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.put(1, 'z');
    t.equal(c.size, 1, 'size');
    t.equal(c.get(1), 'z');
  }),
  scenario('Putting an existing key refreshes recency', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.put(2, 'b');
    c.put(1, 'a2'); // 1 is now the most recent
    c.put(3, 'c'); // evicts 2
    t.equal(c.get(1), 'a2', 'key 1');
    t.equal(c.get(2), undefined, 'key 2 should have been evicted');
  }),
  scenario('Updating a key in a full cache does not evict', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.put(2, 'b');
    c.put(2, 'b2'); // an update, not a new key
    t.equal(c.size, 2, 'size');
    t.equal(c.get(1), 'a', 'key 1 should still be there');
    t.equal(c.get(2), 'b2', 'key 2');
  }),
  scenario('Capacity 1: each put evicts the previous key', (subject, t) => {
    const c = cache<string, number>(subject, 1);
    c.put('x', 1);
    c.put('y', 2);
    t.equal(c.get('x'), undefined, 'x should have been evicted');
    t.equal(c.get('y'), 2, 'y');
    t.equal(c.size, 1, 'size');
  }),
  scenario('An evicted key can be added again', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.put(2, 'b');
    c.put(3, 'c'); // evicts 1
    c.put(1, 'a-again'); // evicts 2
    t.equal(c.get(1), 'a-again', 'key 1');
    t.equal(c.get(2), undefined, 'key 2 should have been evicted');
    t.equal(c.get(3), 'c', 'key 3');
    t.equal(c.size, 2, 'size');
  }),
  scenario('Repeated gets keep a key alive', (subject, t) => {
    const c = cache<number, number>(subject, 3);
    c.put(1, 10);
    c.put(2, 20);
    c.put(3, 30);
    for (let i = 4; i < 10; i++) {
      c.get(1);
      c.put(i, i * 10);
    }
    t.equal(c.get(1), 10, 'key 1');
    t.equal(c.size, 3, 'size');
  }),
  scenario('Reading the only entry, then adding more', (subject, t) => {
    const c = cache<number, string>(subject, 2);
    c.put(1, 'a');
    c.get(1);
    c.get(1);
    c.put(2, 'b');
    c.put(3, 'c'); // evicts 1
    t.equal(c.get(1), undefined, 'key 1 should have been evicted');
    t.equal(c.get(2), 'b', 'key 2');
    t.equal(c.get(3), 'c', 'key 3');
  }),
  scenario('Size never exceeds the capacity', (subject, t) => {
    const c = cache<number, number>(subject, 5);
    for (let i = 0; i < 100; i++) {
      c.put(i, i);
      t.ok(c.size <= 5, `size was ${c.size} after ${i + 1} puts`);
    }
    t.equal(c.size, 5, 'size');
  }),
  scenario('500,000 mixed operations stay fast', (subject, t) => {
    const c = cache<number, number>(subject, 10_000);
    withinBudget(SCALE_BUDGET_MS, () => {
      for (let i = 0; i < 500_000; i++) {
        c.put(i % 20_000, i);
        c.get((i * 7) % 20_000);
      }
    });
    t.equal(c.size, 10_000, 'size');
  }),
] satisfies Case[];
