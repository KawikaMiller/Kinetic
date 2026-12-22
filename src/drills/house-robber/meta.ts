import type { DrillMeta } from '../types.ts';

export default {
  id: 'house-robber',
  lessonId: 'dynamic-programming',
  title: 'House Robber',
  entry: 'rob',
  difficulty: 'core',
  prompt: [
    'Houses stand in a row, and `nums[i]` is the amount of money in house `i`. You may take from any houses you like, but never from two that are next to each other.',
    'Return the largest total you can take. With no houses the total is `0`.',
    'A negative amount is invalid: throw an error. Do not change the input array.',
  ],
  examples: [
    { call: 'rob([1, 2, 3, 1])', returns: '4', note: '1 + 3' },
    { call: 'rob([2, 7, 9, 3, 1])', returns: '12', note: '2 + 9 + 1' },
    { call: 'rob([2, 1, 1, 2])', returns: '4', note: 'the two ends; you may skip more than one house in a row' },
  ],
  constraints: [
    'Up to 5,000 houses, each holding between 0 and 1,000,000,000. A total can be far larger than 32 bits.',
    'Work that grows exponentially with the number of houses will not finish.',
  ],
  think: [
    'How many different selections are there, roughly, for 40 houses?',
    'Find a small row where taking every other house is not the best you can do.',
  ],
  hints: [
    'Look at the last house only. If you take it, which houses are still open to you? And if you leave it?',
    'Dynamic programming over the row: the best total for the first `i` houses follows from the best totals for shorter rows.',
  ],
  csharp: 'practice/Drills/Algorithms/HouseRobber.cs',
} satisfies DrillMeta;
