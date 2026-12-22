import type { DrillMeta } from '../types.ts';

export default {
  id: 'queue-from-stacks',
  lessonId: 'amortized-analysis',
  title: 'Queue from Two Stacks',
  entry: 'QueueFromStacks',
  difficulty: 'core',
  prompt: [
    'Build a first-in, first-out queue when the only containers you have are stacks.',
    'Your constructor receives `createStack`, a function that returns a new empty stack with `push(item)`, `pop()`, `peek()` and `size`. You may call it at most twice. Every item in the queue must be held in those stacks: no arrays, lists or other collections of your own.',
    '`enqueue(item)` adds to the back. `dequeue()` removes the front item and returns it. `peek()` returns the front item without removing it. `size` is the number of items queued. `dequeue` and `peek` on an empty queue throw an error.',
  ],
  examples: [
    { call: 'q.enqueue(1); q.enqueue(2); q.dequeue()', returns: '1', note: 'first in, first out' },
    { call: 'q.enqueue(3); q.peek()', returns: '2', note: 'carrying on from above' },
    { call: 'new QueueFromStacks(createStack).dequeue()', returns: 'throws' },
  ],
  constraints: [
    'Each operation must be amortised O(1): over any run of operations, the total number of stack pushes and pops stays proportional to the number of items enqueued. The tests count them.',
    'Two queues must not share stacks.',
  ],
  think: [
    'In what order does a stack give items back, and in what order must a queue?',
    'What does "amortised" allow that "worst case" does not?',
  ],
  hints: [
    'A stack hands items back in reverse order. What do you get if you reverse them a second time?',
    'One stack for arrivals and one for departures: refill the departure side only when it is empty, so each item moves across once (amortised analysis).',
  ],
  csharp: 'practice/Drills/Algorithms/QueueFromStacks.cs',
} satisfies DrillMeta;
