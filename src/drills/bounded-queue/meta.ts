import type { DrillMeta } from '../types.ts';

export default {
  id: 'bounded-queue',
  lessonId: 'semaphores-condition-variables',
  title: 'Build a Bounded Queue',
  entry: 'BoundedQueue',
  difficulty: 'stretch',
  prompt: [
    'Build a first-in, first-out queue that holds at most `capacity` items, shared by code that produces items and code that consumes them.',
    '`put(item)` returns a promise that resolves once the queue has accepted the item: straight away if there is room or somebody is already waiting for it, otherwise when room appears. `take()` returns a promise of the oldest item, which stays unresolved while there is nothing to take. `size` is the number of items the queue is holding, not counting any still waiting to get in.',
    'Here "waiting" means an unresolved promise: nothing blocks, and there is no clock. Callers that are waiting are served in the order they started waiting.',
    'The constructor takes the capacity, a whole number of at least 1: otherwise throw an error.',
  ],
  examples: [
    { call: 'const q = new BoundedQueue<string>(1); q.put("a"); q.put("b");', returns: 'the first promise resolves, the second does not; size is 1' },
    { call: 'await q.take()', returns: '"a"', note: 'now "b" is accepted and its put resolves' },
    { call: 'const next = q.take() on an empty queue, then q.put("z")', returns: 'next resolves to "z"' },
  ],
  constraints: ['`size` is never more than `capacity`.', 'Every item put is taken exactly once, in the order `put` was called.', 'Any value can be an item, including `0` and `""`.'],
  think: ['Who can be waiting when the queue is full? When it is empty? Can both kinds be waiting at once?', 'A `take` frees a place. What has to happen next, and who notices?'],
  hints: [
    'When `take()` finds nothing, what does it need to leave behind so that a later `put` can finish it?',
    'A promise can be resolved later by whoever holds its resolve function. Keep the waiting callers in line, and have each operation serve the one at the front of the other line.',
  ],
  csharp: 'practice/Drills/Builds/BoundedQueue.cs',
} satisfies DrillMeta;
