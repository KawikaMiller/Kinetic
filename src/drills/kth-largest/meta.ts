import type { DrillMeta } from '../types.ts';

export default {
  id: 'kth-largest',
  lessonId: 'heaps',
  title: 'Kth Largest Element',
  entry: 'kthLargest',
  difficulty: 'core',
  prompt: [
    'Given an array of integers `nums` and an integer `k`, return the `k`th largest value: the one that would be in position `k` (counting from 1) if the array were sorted from largest to smallest.',
    'Repeated values each take their own position, so it is not the `k`th largest *distinct* value.',
    '`k` must be between 1 and the length of `nums`: otherwise throw an error.',
  ],
  examples: [
    { call: 'kthLargest([3, 2, 1, 5, 6, 4], 2)', returns: '5' },
    { call: 'kthLargest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)', returns: '4', note: 'from the top: 6, 5, 5, 4' },
    { call: 'kthLargest([7], 1)', returns: '7' },
  ],
  constraints: [
    'Do not modify `nums`.',
    'Values are 32-bit integers, negatives and the extremes included.',
    'The biggest test has 1,000,000 numbers with `k` in the middle, and some large ones are already in order. Work that grows with length × `k` is too slow.',
  ],
  think: [
    'What is the simplest correct approach, and what does it cost? Which of the work it does does the question not ask for?',
    'How does the cost of your plan change when `k` is tiny compared with the array, and when it is about half of it?',
  ],
  hints: [
    'You are asked for one position, not the whole order. What is the least you need to keep track of while reading the numbers?',
    'A min-heap holding only the k largest seen so far keeps the answer at its top, in O(n log k). Partitioning around a pivot (quickselect) is the other classic route.',
  ],
  csharp: 'practice/Drills/Algorithms/KthLargest.cs',
} satisfies DrillMeta;
