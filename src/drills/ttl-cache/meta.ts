import type { DrillMeta } from '../types.ts';

export default {
  id: 'ttl-cache',
  lessonId: 'caching-patterns',
  title: 'A Cache with Expiry',
  entry: 'TtlCache',
  difficulty: 'core',
  prompt: [
    'Build a cache whose entries go stale. The constructor takes a clock and a time to live in milliseconds, `ttlMs`. Time comes only from `clock.now()`.',
    '`set(key, value, ttlMs?)` stores a value. It lives for its own `ttlMs` when given, otherwise the cache\'s. Setting a key again replaces the value and starts its life over. `get(key)` returns the value, or `undefined` when there is none or it has expired. Reading does not extend its life. `size` counts the entries that are still alive.',
    '`getOrLoad(key, load)` is for the common case where the cache sits in front of something slow. It resolves to the live value if there is one. Otherwise it awaits `load()`, stores the result for the cache\'s `ttlMs`, counted from when the load finished, and resolves to it. If `load` rejects, `getOrLoad` rejects with the same error and nothing is stored.',
    'A time to live that is not above 0 is an `Error`, in the constructor and in `set`.',
  ],
  examples: [
    { call: 'const c = new TtlCache(clock, 100); c.set("a", 1); clock.advance(99); c.get("a")', returns: '1' },
    { call: '... clock.advance(1); c.get("a")', returns: 'undefined', note: 'at exactly ttl milliseconds it is gone' },
  ],
  constraints: [
    'No timers. `get` and `set` must be O(1); the biggest test does 200,000 of each.',
    'A stored `0`, `""` or `false` is a real value.',
    'Two `getOrLoad` calls that overlap may each call `load`; sharing one load is not required.',
  ],
  think: [
    'When does an expired entry have to be noticed: the moment it expires, or later?',
    'Why would a failed load be a bad thing to remember?',
  ],
  hints: [
    'What can you store next to each value so that a later `get` can tell whether it is still good?',
    'Cache-aside with lazy expiry: keep a deadline with each value and compare it with the clock when you read. On a miss, fetch from the source, then store.',
  ],
  csharp: 'practice/Drills/Craft/TtlCache.cs',
} satisfies DrillMeta;
