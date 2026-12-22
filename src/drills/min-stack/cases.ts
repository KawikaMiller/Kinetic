import type { Case } from '../types.ts';
import { construct, scenario, withinBudget } from '../runner/helpers.ts';

interface Stack {
  readonly size: number;
  push(value: number): void;
  pop(): number;
  top(): number;
  getMin(): number;
}

const LARGE = 1_000_000;
const BUDGET_MS = 2000;
/** How often a large case looks at the clock, so that one far over budget stops early. */
const CLOCK_EVERY = 1024;

const stopwatch = () => {
  const started = performance.now();
  return (i: number) => i % CLOCK_EVERY === 0 && performance.now() - started > BUDGET_MS;
};

const create = (subject: unknown) => construct<Stack>(subject);
const filled = (subject: unknown, ...values: number[]) => {
  const stack = create(subject);
  for (const v of values) stack.push(v);
  return stack;
};

export default [
  scenario('A new stack is empty', (subject, t) => {
    t.equal(create(subject).size, 0, 'size');
  }),
  scenario('pop on an empty stack throws', (subject, t) => {
    const s = create(subject);
    t.throws(() => s.pop());
  }),
  scenario('top on an empty stack throws', (subject, t) => {
    const s = create(subject);
    t.throws(() => s.top());
  }),
  scenario('getMin on an empty stack throws', (subject, t) => {
    const s = create(subject);
    t.throws(() => s.getMin());
  }),
  scenario('One value is both the top and the minimum', (subject, t) => {
    const s = filled(subject, 4);
    t.equal(s.top(), 4, 'top');
    t.equal(s.getMin(), 4, 'getMin');
    t.equal(s.size, 1, 'size');
  }),
  scenario('top and getMin leave the stack alone', (subject, t) => {
    const s = filled(subject, 2, 9);
    s.top();
    s.getMin();
    t.equal(s.top(), 9, 'top');
    t.equal(s.getMin(), 2, 'getMin');
    t.equal(s.size, 2, 'size');
  }),
  scenario('pop returns values newest first', (subject, t) => {
    const s = filled(subject, 1, 2, 3);
    t.equal([s.pop(), s.pop(), s.pop()], [3, 2, 1]);
    t.equal(s.size, 0, 'size');
  }),
  scenario('The minimum comes back after popping it', (subject, t) => {
    const s = filled(subject, 5, 3, 7);
    t.equal(s.getMin(), 3, 'with 5, 3, 7');
    s.pop();
    t.equal(s.getMin(), 3, 'with 5, 3');
    s.pop();
    t.equal(s.getMin(), 5, 'with 5');
  }),
  scenario('A repeated minimum survives one pop', (subject, t) => {
    const s = filled(subject, 2, 1, 1);
    s.pop();
    t.equal(s.getMin(), 1, 'one copy of 1 is left');
    s.pop();
    t.equal(s.getMin(), 2, 'no copy of 1 is left');
  }),
  scenario('Negatives and zero', (subject, t) => {
    const s = filled(subject, 0, -2, -1, -3);
    t.equal(s.getMin(), -3);
    t.equal(s.pop(), -3, 'pop');
    t.equal(s.getMin(), -2);
    s.pop();
    s.pop();
    t.equal(s.getMin(), 0);
  }),
  scenario('32-bit extremes', (subject, t) => {
    const s = filled(subject, 2147483647);
    t.equal(s.getMin(), 2147483647);
    s.push(-2147483648);
    t.equal(s.getMin(), -2147483648);
    s.pop();
    t.equal(s.getMin(), 2147483647);
  }),
  scenario('Pushing after popping gives the right minimum', (subject, t) => {
    const s = filled(subject, 5, 1);
    s.pop();
    s.push(3);
    t.equal(s.getMin(), 3);
    t.equal(s.top(), 3, 'top');
  }),
  scenario('A drained stack throws, then works again', (subject, t) => {
    const s = filled(subject, 1);
    s.pop();
    t.throws(() => s.pop(), 'pop on a drained stack should throw');
    t.throws(() => s.getMin(), 'getMin on a drained stack should throw');
    t.equal(s.size, 0, 'size');
    s.push(8);
    t.equal(s.getMin(), 8);
    t.equal(s.size, 1, 'size');
  }),
  scenario('Two stacks do not share values', (subject, t) => {
    const a = filled(subject, 1);
    const b = filled(subject, 2);
    t.equal(a.getMin(), 1, 'first stack');
    t.equal(b.getMin(), 2, 'second stack');
    t.equal(b.size, 1, 'size of the second stack');
  }),
  scenario('Large: reading the minimum of a deep stack', (subject, t) => {
    const s = create(subject);
    let wrong = 0;
    withinBudget(BUDGET_MS, () => {
      const outOfTime = stopwatch();
      for (let i = 0; i < LARGE && !outOfTime(i); i++) {
        s.push(i);
        if (s.getMin() !== 0) wrong++;
      }
    });
    t.equal(wrong, 0, 'wrong getMin answers');
    t.equal(s.size, LARGE, 'size');
  }),
  scenario('Large: popping the minimum again and again', (subject, t) => {
    const s = create(subject);
    let wrong = 0;
    withinBudget(BUDGET_MS, () => {
      const outOfTime = stopwatch();
      for (let i = LARGE; i > 0 && !outOfTime(i); i--) s.push(i);
      for (let expected = 1; expected <= LARGE && !outOfTime(expected); expected++) {
        if (s.getMin() !== expected) wrong++;
        if (s.pop() !== expected) wrong++;
      }
    });
    t.equal(wrong, 0, 'wrong answers');
    t.equal(s.size, 0, 'size');
  }),
] satisfies Case[];
