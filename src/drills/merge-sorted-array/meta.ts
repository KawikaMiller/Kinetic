import type { DrillMeta } from '../types.ts';

export default {
  id: 'merge-sorted-array',
  lessonId: 'two-pointers',
  title: 'Merge Sorted Array',
  entry: 'merge',
  difficulty: 'core',
  prompt: [
    'You get two integer arrays, each sorted in non-decreasing order. `nums1` has length `m + n`: its first `m` elements are real values, and the last `n` are empty slots. `nums2` has exactly `n` elements.',
    'Merge `nums2` into `nums1` so that `nums1` holds all `m + n` values in sorted order. Change `nums1` in place and return nothing.',
  ],
  examples: [
    { call: 'merge([1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3)', returns: 'nums1 is [1, 2, 2, 3, 5, 6]' },
    { call: 'merge([0], 0, [1], 1)', returns: 'nums1 is [1]', note: '`m` is 0, so the single slot is empty' },
    { call: 'merge([1], 1, [], 0)', returns: 'nums1 is [1]' },
  ],
  constraints: [
    'Whatever sits in the empty slots of `nums1` is meaningless: it is often 0, but do not rely on that.',
    'Real values may be negative, zero or repeated.',
    'Do not change `nums2`.',
    'It has to be O(m + n): the biggest tests have `m = n = 600,000`. The tests cannot tell O(m + n) from sorting everything: check it yourself, or ask for a code review.',
    'Use O(1) extra space, so no copies of either array. The C# tests measure this; these ones cannot, so check it yourself, or ask for a code review.',
  ],
  think: [
    'What is the simplest correct solution you can think of, and what does it cost in time and space?',
    'Since you are writing into `nums1`, which values are at risk of being lost?',
  ],
  hints: [
    'Where in `nums1` can you write without destroying anything you still need to read?',
    'Two pointers, working from the far end of `nums1`.',
  ],
  csharp: 'practice/Drills/Algorithms/MergeSortedArray.cs',
} satisfies DrillMeta;
