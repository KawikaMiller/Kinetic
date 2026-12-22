import type { DrillMeta } from '../types.ts';

export default {
  id: 'climbing-stairs',
  lessonId: 'dynamic-programming',
  title: 'Climbing Stairs',
  entry: 'climbStairs',
  difficulty: 'warm-up',
  prompt: [
    'A staircase has `n` steps. Each move climbs either 1 step or 2 steps. Return how many different sequences of moves take you exactly to the top.',
    'Order matters: 1 then 2 is a different sequence from 2 then 1. With `n = 0` there is one way: make no moves.',
    'A negative `n` is invalid: throw an error.',
  ],
  examples: [
    { call: 'climbStairs(2)', returns: '2', note: '1+1, 2' },
    { call: 'climbStairs(3)', returns: '3', note: '1+1+1, 1+2, 2+1' },
    { call: 'climbStairs(5)', returns: '8' },
  ],
  constraints: [
    '`n` is an integer, at most 77. The largest answers do not fit in 32 bits, but they are still exact as JavaScript numbers.',
    'The biggest tests must finish instantly. Work that grows exponentially with `n` will not finish.',
  ],
  think: [
    'Write down the answers for `n` from 0 to 5 by listing the sequences. What do you notice?',
    'What are your time and space costs, in terms of `n`?',
  ],
  hints: [
    'Think about the very last move. What could it have been, and what had to happen before it?',
    'The count for `n` is built from the counts for smaller staircases. Dynamic programming: work out each of those only once.',
  ],
  csharp: 'practice/Drills/Algorithms/ClimbingStairs.cs',
} satisfies DrillMeta;
