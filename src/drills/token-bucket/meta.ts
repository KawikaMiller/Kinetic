import type { DrillMeta } from '../types.ts';

export default {
  id: 'token-bucket',
  lessonId: 'rate-limiting',
  title: 'A Token-Bucket Rate Limiter',
  entry: 'TokenBucket',
  difficulty: 'core',
  prompt: [
    'Build a rate limiter that allows short bursts but holds callers to a steady rate over time. Picture a bucket of tokens: it holds at most `capacity`, starts full, and refills at `refillPerSecond`. Each request spends tokens.',
    '`tryTake(n)` (default 1) spends `n` tokens and returns `true`, or returns `false` and spends nothing when fewer than `n` are there. `available()` is the number of whole tokens there right now.',
    'Time comes only from `clock.now()`, in milliseconds. Refilling is continuous: after half a second at 2 per second there is one more token, and fractions are never thrown away.',
    'The constructor throws an `Error` when `capacity` is not a whole number of at least 1, or `refillPerSecond` is not above 0. `tryTake` throws an `Error` when `n` is not a whole number of at least 1.',
  ],
  examples: [
    { call: 'new TokenBucket(clock, 3, 1): tryTake() four times', returns: 'true, true, true, false', note: 'the burst is used up' },
    { call: '... then clock.advance(1000); tryTake()', returns: 'true' },
  ],
  constraints: [
    'No timers and no real time. A call after a week of quiet must answer as fast as any other.',
    'The bucket never holds more than `capacity`, however long it sits.',
    'Asking for more than `capacity` is allowed, and is always refused.',
  ],
  think: [
    'Does anything need to happen between two calls?',
    'A caller asks every 50 ms and the bucket refills 10 tokens a second. What happens if each call throws away the part-token it found?',
  ],
  hints: [
    'If you know how full the bucket was at the last call, and when that was, what can you work out now?',
    'Lazy refill: on each call add elapsed time times the rate, cap it at the capacity, and remember the new level and time. Keep the level as a fraction and round only what you report.',
  ],
  csharp: 'practice/Drills/Builds/TokenBucket.cs',
} satisfies DrillMeta;
