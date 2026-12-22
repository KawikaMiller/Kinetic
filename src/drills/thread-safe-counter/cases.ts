import type { Assert, Case } from '../types.ts';
import { construct, scenario } from '../runner/helpers.ts';
import { machine, type Machine, type SimCell, type Steps } from '../sim/scheduler.ts';

interface Counter {
  increment(): Steps;
  add(amount: number): Steps;
  tryIncrement(limit: number): Steps<boolean>;
  value(): Steps<number>;
}

/** Switching orders tried by each multi-thread case. */
const ORDERS = 300;

interface World {
  m: Machine;
  cell: SimCell;
  counter: Counter;
}

function world(subject: unknown, seed: number, start = 0): World {
  const m = machine(seed);
  const cell = m.cell(start);
  return { m, cell, counter: construct<Counter>(subject, cell, m.lock()) };
}

function everyOrder(subject: unknown, body: (w: World, seed: number) => void, orders = ORDERS) {
  for (let seed = 1; seed <= orders; seed++) body(world(subject, seed), seed);
}

function* times(count: number, step: () => Steps<unknown>): Steps<number> {
  let succeeded = 0;
  for (let i = 0; i < count; i++) if ((yield* step()) === true) succeeded++;
  return succeeded;
}

const read = (w: World) => w.m.run([w.counter.value()])[0];

function expectCount(t: Assert, w: World, expected: number, context: string) {
  t.equal(w.cell.peek(), expected, `${context}: the count in the shared cell`);
  t.equal(read(w), expected, `${context}: value()`);
}

export default [
  scenario('A new counter reads what the cell holds', (subject, t) => {
    t.equal(read(world(subject, 1)), 0, 'starting at 0');
    t.equal(read(world(subject, 1, 41)), 41, 'starting at 41');
  }),
  scenario('One thread incrementing three times', (subject, t) => {
    const w = world(subject, 1);
    w.m.run([times(3, () => w.counter.increment())]);
    expectCount(t, w, 3, 'one thread');
  }),
  scenario('Adding negative numbers and zero', (subject, t) => {
    const w = world(subject, 1, 10);
    w.m.run([w.counter.add(-25)]);
    w.m.run([w.counter.add(0)]);
    w.m.run([w.counter.add(7)]);
    expectCount(t, w, -8, 'from 10: -25, 0, +7');
  }),
  scenario('tryIncrement stops at the limit', (subject, t) => {
    const w = world(subject, 1);
    const attempt = (limit: number) => w.m.run([w.counter.tryIncrement(limit)])[0];
    t.equal(attempt(2), true, 'first try');
    t.equal(attempt(2), true, 'second try');
    t.equal(attempt(2), false, 'third try');
    t.equal(attempt(1), false, 'count already above the limit');
    expectCount(t, w, 2, 'after four tries');
  }),
  scenario('Two threads, one increment each', (subject, t) => {
    everyOrder(subject, (w, seed) => {
      w.m.run([w.counter.increment(), w.counter.increment()]);
      expectCount(t, w, 2, `order ${seed}`);
    });
  }),
  scenario('Four threads, ten increments each', (subject, t) => {
    everyOrder(subject, (w, seed) => {
      w.m.run([1, 2, 3, 4].map(() => times(10, () => w.counter.increment())));
      expectCount(t, w, 40, `order ${seed}`);
    });
  }),
  scenario('Threads adding and subtracting at the same time', (subject, t) => {
    everyOrder(subject, (w, seed) => {
      w.m.run([times(5, () => w.counter.add(10)), times(5, () => w.counter.add(-3)), times(5, () => w.counter.increment())]);
      expectCount(t, w, 40, `order ${seed}`);
    });
  }),
  scenario('Six threads racing for five places', (subject, t) => {
    everyOrder(subject, (w, seed) => {
      const won = w.m.run(Array.from({ length: 6 }, () => times(3, () => w.counter.tryIncrement(5))));
      t.equal(
        won.reduce((a, b) => a + b, 0),
        5,
        `order ${seed}: number of true results`,
      );
      expectCount(t, w, 5, `order ${seed}`);
    });
  }),
  scenario('Reading while others are incrementing', (subject, t) => {
    everyOrder(subject, (w, seed) => {
      const seen: number[] = [];
      function* reader(): Steps<number> {
        for (let i = 0; i < 8; i++) seen.push(yield* w.counter.value());
        return 0;
      }
      w.m.run([times(5, () => w.counter.increment()), reader(), times(5, () => w.counter.increment())]);
      seen.forEach((v, i) => t.ok(v >= (seen[i - 1] ?? 0) && v <= 10, `order ${seed}: value() gave ${seen.join(', ')} while the count only went up from 0 to 10`));
      expectCount(t, w, 10, `order ${seed}`);
    });
  }),
  scenario('Twenty threads, fifty increments each', (subject, t) => {
    everyOrder(
      subject,
      (w, seed) => {
        w.m.run(Array.from({ length: 20 }, () => times(50, () => w.counter.increment())));
        expectCount(t, w, 1000, `order ${seed}`);
      },
      3,
    );
  }),
] satisfies Case[];
