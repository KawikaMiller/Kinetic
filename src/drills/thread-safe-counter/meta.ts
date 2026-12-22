import type { DrillMeta } from '../types.ts';

export default {
  id: 'thread-safe-counter',
  lessonId: 'race-conditions',
  title: 'A Thread-Safe Counter',
  entry: 'Counter',
  difficulty: 'core',
  prompt: [
    'Build a counter that stays correct when several threads use it at once.',
    'JavaScript has no threads here, so they are faked. Each method is a generator (`*name()`), and a simulated machine runs several of them one step at a time, switching between them at any `yield`. It tries hundreds of different switching orders.',
    'The count lives in a shared `cell`, not in your object. Reach it with `yield* cell.read()`, `yield* cell.write(v)` and `yield* cell.compareAndSet(expected, next)` (writes `next` only if the value is still `expected`, and says whether it did). Each is a single step. The machine also gives you a `lock`: `yield* lock.acquire()` and `lock.release()`.',
    'Anything the threads share must go through `cell` and `lock`. A plain field used as a flag may seem to work, but only because this fake never interrupts between two `yield`s; real threads can.',
    '`increment()` adds one. `add(amount)` adds any integer, which may be negative or zero. `tryIncrement(limit)` adds one only if the count is below `limit`, and returns whether it did. `value()` returns the current count.',
  ],
  examples: [
    { call: 'two threads each run increment() on a counter at 0', returns: '2', note: 'in every switching order' },
    { call: 'three threads each run tryIncrement(2) on a counter at 0', returns: 'the count is 2, and exactly two of the three got true' },
  ],
  constraints: [
    'Every switching order must give the right result. The count must be kept in the `cell`.',
    'No thread may be left waiting for ever, and nothing may still be locked when all threads have finished.',
  ],
  think: [
    'Write the steps one `increment` takes. What can another thread do between any two of them?',
    'Which of your methods make a decision based on what they read?',
  ],
  hints: [
    'Two threads both read 5 before either writes. What is the count after both have finished, and what should it be?',
    'Reading, deciding and writing must happen as one unit that no other thread can cut into: mutual exclusion, or an atomic compare-and-set that you retry.',
  ],
  csharp: 'practice/Drills/Systems/Counter.cs',
} satisfies DrillMeta;
