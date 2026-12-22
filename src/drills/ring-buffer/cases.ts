import type { Case } from '../types.ts';
import { construct, scenario, SCALE_BUDGET_MS } from '../runner/helpers.ts';

interface Ring<T> {
  readonly size: number;
  readonly capacity: number;
  push(item: T): void;
  pop(): T | undefined;
  peek(): T | undefined;
  toArray(): T[];
}

const ring = <T = number>(subject: unknown, capacity: number) => construct<Ring<T>>(subject, capacity);

const filled = (subject: unknown, capacity: number, items: number[]) => {
  const r = ring(subject, capacity);
  for (const item of items) r.push(item);
  return r;
};

export default [
  scenario('A capacity below 1 or not whole throws', (subject, t) => {
    for (const bad of [0, -3, 2.5]) t.throws(() => ring(subject, bad), `capacity ${bad}`);
  }),
  scenario('A new buffer is empty', (subject, t) => {
    const r = ring(subject, 3);
    t.equal(r.size, 0, 'size');
    t.equal(r.capacity, 3, 'capacity');
    t.equal(r.pop(), undefined, 'pop');
    t.equal(r.peek(), undefined, 'peek');
    t.equal(r.toArray(), [], 'toArray');
    t.equal(r.size, 0, 'size after popping nothing');
  }),
  scenario('Items come out oldest first', (subject, t) => {
    const r = filled(subject, 3, [1, 2, 3]);
    t.equal([r.pop(), r.pop(), r.pop(), r.pop()], [1, 2, 3, undefined]);
    t.equal(r.size, 0, 'size');
  }),
  scenario('Pushing onto a full buffer drops the oldest', (subject, t) => {
    const r = filled(subject, 3, [1, 2, 3, 4]);
    t.equal(r.toArray(), [2, 3, 4]);
    t.equal(r.size, 3, 'size');
    t.equal(r.pop(), 2);
    r.push(5);
    t.equal(r.toArray(), [3, 4, 5]);
  }),
  scenario('peek does not remove', (subject, t) => {
    const r = filled(subject, 2, [7, 8]);
    t.equal(r.peek(), 7);
    t.equal(r.peek(), 7);
    t.equal(r.size, 2, 'size');
  }),
  scenario('Capacity 1 keeps only the newest', (subject, t) => {
    const r = filled(subject, 1, [1, 2, 3]);
    t.equal(r.toArray(), [3]);
    t.equal(r.pop(), 3);
    t.equal(r.pop(), undefined);
    r.push(4);
    t.equal(r.peek(), 4);
  }),
  scenario('Duplicates, zero and negatives', (subject, t) => {
    const r = filled(subject, 4, [0, -1, -1, 0, 0]);
    t.equal(r.toArray(), [-1, -1, 0, 0]);
  }),
  scenario('Emptied and refilled many times over', (subject, t) => {
    const r = ring(subject, 3);
    for (let round = 0; round < 10; round++) {
      r.push(round);
      r.push(round + 100);
      t.equal(r.toArray(), [round, round + 100], `round ${round}`);
      t.equal([r.pop(), r.pop(), r.pop()], [round, round + 100, undefined], `round ${round} pops`);
    }
  }),
  scenario('toArray returns a copy', (subject, t) => {
    const r = filled(subject, 3, [1, 2]);
    const copy = r.toArray();
    copy[0] = 99;
    copy.push(3);
    t.equal(r.toArray(), [1, 2]);
    t.equal(r.size, 2, 'size');
  }),
  scenario('A long mix of pushes and pops matches a simple model', (subject, t) => {
    const r = ring(subject, 7);
    const model: number[] = [];
    for (let i = 0; i < 2000; i++) {
      if ((i * 7919) % 13 < 8) {
        r.push(i);
        model.push(i);
        if (model.length > 7) model.shift();
      } else t.equal(r.pop(), model.shift(), `pop at step ${i}`);
      t.equal(r.size, model.length, `size at step ${i}`);
      t.equal(r.peek(), model[0], `peek at step ${i}`);
    }
    t.equal(r.toArray(), model);
  }),
  scenario('Three million pushes through a buffer of a million', (subject, t) => {
    const r = ring(subject, 1_000_000);
    const deadline = performance.now() + SCALE_BUDGET_MS;
    for (let i = 0; i < 3_000_000; i++) {
      r.push(i);
      if (i % 5 === 0) r.pop();
      // Checked often, so a slow answer is stopped soon instead of running for minutes.
      if (i % 64 === 0) t.ok(performance.now() < deadline, `only ${i} pushes done after ${SCALE_BUDGET_MS} ms. Is each operation doing more work than it needs to?`);
    }
    t.equal(r.size, 1_000_000, 'size');
    t.equal(r.peek(), 2_000_000, 'oldest item');
  }),
] satisfies Case[];
