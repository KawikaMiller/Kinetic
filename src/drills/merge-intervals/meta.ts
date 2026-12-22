import type { DrillMeta } from '../types.ts';

export default {
  id: 'merge-intervals',
  lessonId: 'interval-basics',
  title: 'Merge Intervals',
  entry: 'mergeIntervals',
  difficulty: 'core',
  prompt: [
    'Each interval is a pair `[start, end]` and includes both of its ends. Given a list of intervals in any order, combine all that overlap or touch.',
    'Return the combined intervals, none overlapping or touching each other, sorted by start.',
    'Intervals that share an endpoint touch: `[1, 4]` and `[4, 5]` become `[1, 5]`. A gap keeps them apart: `[1, 2]` and `[3, 4]` stay as two.',
    'An interval whose start is greater than its end is invalid: throw an error. Do not change the input, neither the list nor the pairs in it.',
  ],
  examples: [
    { call: 'mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]])', returns: '[[1, 6], [8, 10], [15, 18]]' },
    { call: 'mergeIntervals([[4, 5], [1, 4]])', returns: '[[1, 5]]' },
    { call: 'mergeIntervals([[1, 10], [2, 3]])', returns: '[[1, 10]]', note: 'one inside another' },
  ],
  constraints: [
    'Ends are signed 32-bit integers. `[5, 5]` is a valid interval. The list may be empty.',
    'Must be O(n log n). The biggest test has 100,000 intervals.',
  ],
  think: [
    'List every way two intervals can sit relative to each other. Which of them combine?',
    'Why is comparing every pair, again and again until nothing changes, too slow?',
  ],
  hints: [
    'What order would you want the intervals in, so that each one only has to be compared with very little?',
    'Sort by start, then sweep once, growing the current interval until the next one starts beyond its end.',
  ],
  csharp: 'practice/Drills/Algorithms/MergeIntervals.cs',
} satisfies DrillMeta;
