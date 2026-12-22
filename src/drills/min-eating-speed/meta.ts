import type { DrillMeta } from '../types.ts';

export default {
  id: 'min-eating-speed',
  lessonId: 'binary-search',
  title: 'Minimum Eating Speed',
  entry: 'minEatingSpeed',
  difficulty: 'stretch',
  prompt: [
    'There are several piles of bananas; `piles[i]` is the size of pile `i`. A monkey has `hours` hours to eat them all.',
    'It eats at a fixed speed of `k` bananas per hour. Each hour it picks one pile and eats up to `k` bananas from it. If the pile has fewer than `k`, it finishes the pile and eats nothing else that hour.',
    'Return the smallest whole number `k` that lets it finish within `hours`.',
  ],
  examples: [
    { call: 'minEatingSpeed([3, 6, 7, 11], 8)', returns: '4', note: 'at speed 4 the piles take 1 + 2 + 2 + 3 = 8 hours' },
    { call: 'minEatingSpeed([30, 11, 23, 4, 20], 5)', returns: '30' },
    { call: 'minEatingSpeed([30, 11, 23, 4, 20], 6)', returns: '23' },
  ],
  constraints: [
    'Every pile holds at least 1 banana and at most 1,000,000,000.',
    'Throw an error if there are no piles, or if `hours` is less than the number of piles.',
    'Trying every speed one after another is too slow. The large tests count how many times you read `piles`.',
    'Do not change the input array.',
  ],
  think: [
    'For one particular speed, how do you work out the hours needed?',
    'What are the slowest and fastest speeds that could ever be the answer?',
    'If speed `k` is fast enough, what do you know about speed `k + 1`?',
  ],
  hints: [
    'Line up every possible speed and mark each one "fast enough" or "too slow". What pattern do the marks make?',
    'Binary search on the answer: the yes/no marks switch exactly once, so search the range of speeds for the first "yes", checking each candidate with one pass over the piles.',
  ],
  csharp: 'practice/Drills/Algorithms/MinEatingSpeed.cs',
} satisfies DrillMeta;
