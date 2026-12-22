import type { Assert, Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

interface Heap {
  readonly size: number;
  push(value: number): void;
  pop(): number;
  peek(): number;
}

const LARGE = 200_000;
const HUGE = 1_000_000;

const heap = (subject: unknown, ...values: number[]) => {
  const h = construct<Heap>(subject);
  for (const value of values) h.push(value);
  return h;
};

/** Pops everything, checking `size` on the way down. */
function drain(h: Heap, t: Assert): number[] {
  const out: number[] = [];
  for (let left = h.size; left > 0; left--) {
    t.equal(h.size, left, 'size while emptying');
    out.push(h.pop());
  }
  t.equal(h.size, 0, 'size once emptied');
  return out;
}

/** The same "random" whole numbers below `bound` on every run, so a failure can be repeated. */
function numbers(seed: number) {
  let state = seed;
  return (bound: number) => {
    state = (state * 48_271) % 2_147_483_647;
    return state % bound;
  };
}

const ascending = (values: number[]) => [...values].sort((a, b) => a - b);

/** Pushes `values`, then expects them back smallest first. */
const comesBackInOrder = (name: string, values: number[]) =>
  scenario(name, (subject, t) => {
    t.equal(drain(heap(subject, ...values), t), ascending(values));
  });

const large = (name: string, count: number, valueAt: (i: number) => number) =>
  scenario(name, (subject, t) => {
    const h = heap(subject);
    let wrong = 0;
    const started = performance.now();
    // Checked now and then, so work that is far too slow ends with a message instead of running on.
    const inTime = (i: number) => {
      if (i % 1_000 === 0) t.ok(performance.now() - started < SCALE_BUDGET_MS, `still going after ${SCALE_BUDGET_MS} ms`);
    };
    withinBudget(SCALE_BUDGET_MS, () => {
      for (let i = 0; i < count; i++) {
        h.push(valueAt(i));
        inTime(i);
      }
      for (let i = 0; i < count; i++) {
        if (h.pop() !== i) wrong++;
        inTime(i);
      }
    });
    t.equal(wrong, 0, 'numbers popped out of order');
    t.equal(h.size, 0, 'size');
  });

export default [
  scenario('A new heap is empty', (subject, t) => {
    t.equal(heap(subject).size, 0, 'size');
  }),
  scenario('Pop on an empty heap throws', (subject, t) => {
    const h = heap(subject);
    t.throws(() => h.pop(), 'pop');
  }),
  scenario('Peek on an empty heap throws', (subject, t) => {
    const h = heap(subject);
    t.throws(() => h.peek(), 'peek');
  }),
  scenario('One number', (subject, t) => {
    const h = heap(subject, 7);
    t.equal(h.size, 1, 'size');
    t.equal(h.peek(), 7, 'peek');
    t.equal(h.pop(), 7, 'pop');
    t.equal(h.size, 0, 'size after pop');
  }),
  scenario('Peek shows the smallest and leaves it', (subject, t) => {
    const h = heap(subject, 5, 2, 8);
    t.equal(h.peek(), 2, 'peek');
    t.equal(h.peek(), 2, 'peek again');
    t.equal(h.size, 3, 'size');
  }),
  scenario('A smaller number becomes the next one out', (subject, t) => {
    const h = heap(subject, 5);
    t.equal(h.peek(), 5);
    h.push(9);
    t.equal(h.peek(), 5, 'after a larger number');
    h.push(1);
    t.equal(h.peek(), 1, 'after a smaller number');
  }),
  comesBackInOrder('Pushed in rising order', [1, 2, 3, 4, 5, 6, 7]),
  comesBackInOrder('Pushed in falling order', [7, 6, 5, 4, 3, 2, 1]),
  comesBackInOrder('Pushed in mixed order', [5, 3, 9, 1, 7, 2, 8, 4, 6]),
  comesBackInOrder('Duplicates are all kept', [4, 1, 4, 1, 4, 2]),
  comesBackInOrder('All the same value', [3, 3, 3, 3]),
  comesBackInOrder('Negatives and zero', [0, -5, 3, -1, -5, 2]),
  comesBackInOrder('Very large and very small', [0, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER, 2_147_483_647, -2_147_483_648]),
  scenario('Still works after being emptied and after an error', (subject, t) => {
    const h = heap(subject, 2, 1);
    drain(h, t);
    t.throws(() => h.pop(), 'pop once emptied');
    t.throws(() => h.peek(), 'peek once emptied');
    h.push(9);
    h.push(4);
    t.equal(h.size, 2, 'size');
    t.equal(drain(h, t), [4, 9]);
  }),
  scenario('Two heaps are independent', (subject, t) => {
    const first = heap(subject, 5);
    const second = heap(subject, 1);
    t.equal(first.peek(), 5, 'first');
    t.equal(second.peek(), 1, 'second');
  }),
  scenario('Every size up to 60 comes back in order', (subject, t) => {
    const next = numbers(11);
    for (let size = 0; size <= 60; size++) {
      const values = Array.from({ length: size }, () => next(20) - 10);
      t.equal(drain(heap(subject, ...values), t), ascending(values), `pushed ${JSON.stringify(values)}`);
    }
  }),
  scenario('Random pushes, pops and peeks agree with a plain list', (subject, t) => {
    const next = numbers(2024);
    for (let round = 0; round < 50; round++) {
      const h = heap(subject);
      // The plain list is slow but obviously right: its smallest is Math.min of what it holds.
      const held: number[] = [];
      for (let step = 0; step < 200; step++) {
        const where = `round ${round}, step ${step}`;
        const choice = next(10);
        if (choice < 5 || held.length === 0) {
          const value = next(50) - 25;
          h.push(value);
          held.push(value);
        } else if (choice < 8) {
          const smallest = Math.min(...held);
          t.equal(h.pop(), smallest, `pop at ${where}`);
          held.splice(held.indexOf(smallest), 1);
        } else {
          t.equal(h.peek(), Math.min(...held), `peek at ${where}`);
        }
        t.equal(h.size, held.length, `size at ${where}`);
      }
    }
  }),
  // 7919 shares no factor with 1,000,000, so this is every number from 0 to 999,999 once, out of order.
  large('1,000,000 shuffled numbers stay fast', HUGE, (i) => (i * 7919) % HUGE),
  large('200,000 rising numbers stay fast', LARGE, (i) => i),
  large('200,000 falling numbers stay fast', LARGE, (i) => LARGE - 1 - i),
] satisfies Case[];
