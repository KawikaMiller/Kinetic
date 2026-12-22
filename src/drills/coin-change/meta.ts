import type { DrillMeta } from '../types.ts';

export default {
  id: 'coin-change',
  lessonId: 'dynamic-programming',
  title: 'Coin Change',
  entry: 'coinChange',
  difficulty: 'core',
  prompt: [
    'You have coins of the values listed in `coins`, with an unlimited supply of each. Return the fewest coins that add up to exactly `amount`.',
    'Return `-1` if no combination makes the amount. An amount of `0` needs `0` coins, even when `coins` is empty.',
    'A negative `amount`, or a coin value of `0` or less, is invalid: throw an error. Do not change the input array.',
  ],
  examples: [
    { call: 'coinChange([1, 2, 5], 11)', returns: '3', note: '5 + 5 + 1' },
    { call: 'coinChange([2], 3)', returns: '-1' },
    { call: 'coinChange([1, 3, 4], 6)', returns: '2', note: '3 + 3' },
  ],
  constraints: [
    '`amount` is at most 5,000. There are at most 100 coin values, each fitting in a signed 32-bit integer, in any order, possibly repeated.',
    'Work that grows exponentially with `amount` will not finish.',
  ],
  think: [
    'Make up a set of coins where always taking the biggest one that fits gives a worse answer.',
    'In terms of `amount` and the number of coins, what running time do you think is possible?',
  ],
  hints: [
    'Suppose you knew the last coin used in the best answer. What smaller question would be left?',
    'Dynamic programming over amounts: the fewest coins for an amount comes from the fewest coins for smaller amounts.',
  ],
  csharp: 'practice/Drills/Algorithms/CoinChange.cs',
} satisfies DrillMeta;
