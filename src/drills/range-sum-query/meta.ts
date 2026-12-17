import type { DrillMeta } from '../types.ts';

export default {
  id: 'range-sum-query',
  lessonId: 'prefix-sums',
  title: 'Range Sum Query (Immutable)',
  entry: 'RangeSumQuery',
  difficulty: 'core',
  prompt: [
    'Build an object from an array once, then answer many queries. `sumRange(left, right)` returns the sum of `nums[left..right]`, both ends inclusive.',
    'If `left < 0`, `right >= nums.length` or `left > right`, throw an error.',
  ],
  examples: [
    { call: 'new RangeSumQuery([-2, 0, 3, -5, 2, -1]).sumRange(0, 2)', returns: '1', note: '-2 + 0 + 3' },
    { call: '… .sumRange(2, 5)', returns: '-1', note: '3 + -5 + 2 + -1' },
    { call: '… .sumRange(0, 5)', returns: '-3' },
  ],
  constraints: [
    'The constructor is O(n), each `sumRange` is O(1), and the extra space is O(n).',
    'The object must not keep a reference to the array it was given: changing that array later must not change the answers.',
  ],
  think: [
    'Brute force: what does Q queries on an array of n elements cost?',
    'What could you precompute so any range sum becomes one subtraction?',
    'What should the answer be for left = 0, and how do you avoid an `if` for it?',
  ],
  hints: [
    'If every query re-adds the same elements, the work repeats. What running total could you build once so a query is a subtraction?',
    'A prefix-sum array. Decide carefully what `prefix[i]` means (the sum of how many elements?) and how long the array should be so `left = 0` needs no special case.',
  ],
  csharp: 'practice/Drills/Algorithms/RangeSumQuery.cs',
} satisfies DrillMeta;
