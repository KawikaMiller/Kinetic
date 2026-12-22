import type { Case, Assert } from '../types.ts';
import { construct, scenario } from '../runner/helpers.ts';

interface Queue {
  readonly size: number;
  enqueue(item: number): void;
  dequeue(): number;
  peek(): number;
}

/** Stacks handed to one queue, with a shared count of the pushes and pops made on them. */
function stackSupply() {
  const stacks: number[][] = [];
  let moves = 0;
  const createStack = () => {
    const items: number[] = [];
    stacks.push(items);
    const newest = () => {
      if (items.length === 0) throw new Error('This stack is empty.');
      return items[items.length - 1];
    };
    return {
      push(item: number) {
        moves++;
        items.push(item);
      },
      pop() {
        newest();
        moves++;
        return items.pop()!;
      },
      peek: newest,
      get size() {
        return items.length;
      },
    };
  };
  return {
    createStack,
    created: () => stacks.length,
    held: () => stacks.flat().sort((a, b) => a - b),
    moves: () => moves,
  };
}

function create(subject: unknown) {
  const supply = stackSupply();
  const queue = construct<Queue>(subject, supply.createStack);
  return { queue, supply };
}

/** Generous: the limit is on the total, so it only trips when the cost per item grows with the queue. */
const MOVES_PER_ITEM = 6;
const MAX_STACKS = 2;

function fewMoves(t: Assert, moves: number, enqueued: number) {
  const limit = MOVES_PER_ITEM * enqueued;
  t.equal(Math.max(moves, limit), limit, `stack pushes and pops for ${enqueued} items enqueued, limit ${limit}`);
}

export default [
  scenario('A new queue is empty', (subject, t) => {
    t.equal(create(subject).queue.size, 0, 'size');
  }),
  scenario('dequeue on an empty queue throws', (subject, t) => {
    const { queue } = create(subject);
    t.throws(() => queue.dequeue());
  }),
  scenario('peek on an empty queue throws', (subject, t) => {
    const { queue } = create(subject);
    t.throws(() => queue.peek());
  }),
  scenario('One item in, one item out', (subject, t) => {
    const { queue } = create(subject);
    queue.enqueue(7);
    t.equal(queue.size, 1, 'size');
    t.equal(queue.peek(), 7, 'peek');
    t.equal(queue.dequeue(), 7, 'dequeue');
    t.equal(queue.size, 0, 'size');
  }),
  scenario('First in, first out', (subject, t) => {
    const { queue } = create(subject);
    for (const v of [1, 2, 3]) queue.enqueue(v);
    t.equal([queue.dequeue(), queue.dequeue(), queue.dequeue()], [1, 2, 3]);
  }),
  scenario('Enqueue between dequeues keeps the order', (subject, t) => {
    const { queue } = create(subject);
    queue.enqueue(1);
    queue.enqueue(2);
    t.equal(queue.dequeue(), 1);
    queue.enqueue(3);
    queue.enqueue(4);
    t.equal(queue.dequeue(), 2);
    queue.enqueue(5);
    t.equal([queue.dequeue(), queue.dequeue(), queue.dequeue()], [3, 4, 5]);
    t.equal(queue.size, 0, 'size');
  }),
  scenario('peek does not remove or reorder', (subject, t) => {
    const { queue } = create(subject);
    queue.enqueue(1);
    queue.enqueue(2);
    t.equal(queue.peek(), 1);
    t.equal(queue.peek(), 1, 'second peek');
    t.equal(queue.size, 2, 'size');
    queue.enqueue(3);
    t.equal([queue.dequeue(), queue.dequeue(), queue.dequeue()], [1, 2, 3]);
  }),
  scenario('Duplicates, zero and negatives', (subject, t) => {
    const { queue } = create(subject);
    for (const v of [0, -1, 0, -1]) queue.enqueue(v);
    t.equal([queue.dequeue(), queue.dequeue(), queue.dequeue(), queue.dequeue()], [0, -1, 0, -1]);
  }),
  scenario('A drained queue throws, then works again', (subject, t) => {
    const { queue } = create(subject);
    queue.enqueue(1);
    queue.dequeue();
    t.throws(() => queue.dequeue(), 'dequeue on a drained queue should throw');
    t.throws(() => queue.peek(), 'peek on a drained queue should throw');
    t.equal(queue.size, 0, 'size');
    queue.enqueue(2);
    t.equal(queue.dequeue(), 2);
  }),
  scenario('Two queues do not share items', (subject, t) => {
    const a = create(subject);
    const b = create(subject);
    a.queue.enqueue(1);
    b.queue.enqueue(2);
    t.equal(a.queue.size, 1, 'size of the first queue');
    t.equal(a.queue.dequeue(), 1, 'first queue');
    t.equal(b.queue.dequeue(), 2, 'second queue');
  }),
  scenario('Items live in at most two stacks', (subject, t) => {
    const { queue, supply } = create(subject);
    /** What the queue should hold, front first. */
    const queued: number[] = [];
    const check = (step: string) => {
      t.equal(supply.held(), [...queued].sort((a, b) => a - b), `values held in your stacks after ${step}`);
      t.equal(Math.max(supply.created(), MAX_STACKS), MAX_STACKS, `calls to createStack, at most ${MAX_STACKS} allowed`);
    };
    const enqueue = (v: number) => {
      queue.enqueue(v);
      queued.push(v);
      check(`enqueue(${v})`);
    };
    const dequeue = () => {
      const expected = queued.shift();
      t.equal(queue.dequeue(), expected, 'dequeue');
      check(`dequeue() of ${expected}`);
    };
    for (const v of [1, 2, 3, 4]) enqueue(v);
    t.equal(queue.peek(), 1, 'peek');
    check('peek()');
    dequeue();
    enqueue(5);
    dequeue();
    enqueue(6);
    while (queued.length > 0) dequeue();
  }),
  scenario('Cost: fill, then drain', (subject, t) => {
    const { queue, supply } = create(subject);
    const n = 2000;
    for (let i = 0; i < n; i++) queue.enqueue(i);
    let wrong = 0;
    for (let i = 0; i < n; i++) if (queue.dequeue() !== i) wrong++;
    t.equal(wrong, 0, 'items out of order');
    fewMoves(t, supply.moves(), n);
  }),
  scenario('Cost: alternating with a backlog', (subject, t) => {
    const { queue, supply } = create(subject);
    const backlog = 1000;
    const rounds = 4000;
    for (let i = 0; i < backlog; i++) queue.enqueue(i);
    let wrong = 0;
    for (let i = 0; i < rounds; i++) {
      queue.enqueue(backlog + i);
      if (queue.dequeue() !== i) wrong++;
    }
    t.equal(wrong, 0, 'items out of order');
    t.equal(queue.size, backlog, 'size');
    fewMoves(t, supply.moves(), backlog + rounds);
  }),
  scenario('Cost: peeking again and again', (subject, t) => {
    const { queue, supply } = create(subject);
    const n = 2000;
    for (let i = 0; i < n; i++) queue.enqueue(i);
    let wrong = 0;
    for (let i = 0; i < n; i++) if (queue.peek() !== 0) wrong++;
    t.equal(wrong, 0, 'wrong peek answers');
    fewMoves(t, supply.moves(), n);
  }),
] satisfies Case[];
