import type { DrillMeta } from '../types.ts';

export default {
  id: 'quickselect',
  lessonId: 'quickselect',
  title: 'Kth Smallest Element',
  entry: 'kthSmallest',
  difficulty: 'stretch',
  prompt: [
    'Given an array of integers `nums` and a number `k`, return the `k`-th smallest value: the one that would sit at position `k` (counting from 1) if the array were in ascending order. Repeated values each take their own position.',
    'You may rearrange the elements of `nums`, but not add, remove or change any.',
    '`k` must be between 1 and the length of `nums`: otherwise throw an error (so an empty array always throws).',
  ],
  examples: [
    { call: 'kthSmallest([3, 2, 1, 5, 6, 4], 2)', returns: '2' },
    { call: 'kthSmallest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)', returns: '3', note: 'in order: 1, 2, 2, 3, ...' },
    { call: 'kthSmallest([7, 7, 7], 2)', returns: '7' },
  ],
  constraints: [
    'Aim for O(n) time on average and no copy of the array. Sorting the whole array does more work than the question needs.',
    'Your running time must hold up on input that is already sorted, reversed, all equal or mostly repeats. The biggest tests have 100,000 numbers.',
    'Do not use a library sort or a priority queue: write the selection yourself.',
  ],
  think: [
    'What does sorting everything give you that the question never asks for?',
    'If you knew one value’s final position in sorted order, what would that tell you about where the answer is?',
  ],
  hints: [
    'Pick any element. How cheaply can you find out whether the answer is smaller than it, larger than it, or equal to it?',
    'Partition around a pivot and continue in only one side. Think about how to choose the pivot, and what happens to values equal to it.',
  ],
  csharp: 'practice/Drills/Algorithms/KthSmallest.cs',
} satisfies DrillMeta;
