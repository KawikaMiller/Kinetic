import type { DrillMeta } from '../types.ts';

export default {
  id: 'lru-cache',
  lessonId: 'lru-cache',
  title: 'Build an LRU Cache',
  entry: 'LruCache',
  difficulty: 'stretch',
  prompt: [
    'Build a cache with a fixed capacity. When it is full and a new key is added, the least recently used entry is evicted. Both reading and writing a key count as using it.',
    '`get(key)` returns the value, or `undefined` when the key is not stored. `put(key, value)` adds the key, or updates its value if it already exists. `size` is the number of entries currently stored.',
    'The constructor takes the capacity, which must be at least 1: otherwise throw an error.',
  ],
  examples: [
    { call: 'const c = new LruCache<number, string>(2); c.put(1, "a"); c.put(2, "b"); c.put(3, "c");', returns: 'key 1 is gone', note: 'adding a third key evicted the oldest' },
    { call: 'c.put(1, "a"); c.put(2, "b"); c.get(1); c.put(3, "c");', returns: 'key 2 is gone', note: 'reading 1 made 2 the oldest' },
  ],
  constraints: [
    '`get` and `put` must each be O(1). The biggest test is 500,000 mixed operations on a 10,000-entry cache.',
    'Updating a key that already exists never evicts anything.',
    'Standard library collections are fine. State the Big-O of each operation before you code.',
  ],
  think: [
    'What two things must be fast? Finding an entry by key, and finding the least recently used entry.',
    'Which structure gives you each one in O(1), and why does neither work alone?',
  ],
  hints: [
    'A plain map finds a key fast but knows nothing about order. What could you keep alongside it so the oldest entry is always at hand?',
    'A hash map from key to node, plus a doubly linked list ordered by recency. Moving a node to the front, and removing the tail, are O(1) when you already hold the node.',
  ],
  csharp: 'practice/Drills/Builds/LruCache.cs',
} satisfies DrillMeta;
