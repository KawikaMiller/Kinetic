import type { DrillMeta } from '../types.ts';

export default {
  id: 'max-sum-subarray',
  lessonId: 'sliding-window',
  title: 'Maximum Sum of a Subarray of Size K',
  entry: 'maxSumSubarray',
  difficulty: 'warm-up',
  prompt: [
    'Given an array `nums` and a window size `k`, return the largest sum of any `k` consecutive elements.',
    'If `k <= 0` or `k` is larger than the array, throw an error.',
  ],
  examples: [
    { call: 'maxSumSubarray([2, 1, 5, 1, 3, 2], 3)', returns: '9', note: '5 + 1 + 3' },
    { call: 'maxSumSubarray([-1, -2, -3, -4], 2)', returns: '-3', note: 'negatives are allowed' },
  ],
  constraints: ['O(n) time and O(1) extra space.', 'The biggest test has a million numbers and a window of half a million.'],
  think: [
    'What is the brute-force time? Write it in terms of both n and k.',
    'When the window moves one step right, what leaves, what enters, and how much of the old sum can you reuse?',
  ],
  hints: [
    'Recomputing the whole window at every position repeats almost all of its work. What actually differs between two neighbouring windows?',
    'A fixed-size sliding window: keep a running sum, add the element that enters, subtract the one that leaves.',
  ],
  csharp: 'practice/Drills/Algorithms/MaxSumSubarray.cs',
} satisfies DrillMeta;
