import type { DrillMeta } from '../types.ts';

export default {
  id: 'subarray-sum-equals-k',
  lessonId: 'prefix-sums',
  title: 'Subarray Sum Equals K',
  entry: 'subarraySum',
  difficulty: 'stretch',
  prompt: [
    'Return the number of contiguous, non-empty subarrays of `nums` whose elements sum to `k`.',
    'Subarrays that cover the same values at different positions count separately.',
  ],
  examples: [
    { call: 'subarraySum([1, 1, 1], 2)', returns: '2', note: '[1, 1] at indices 0-1 and at 1-2' },
    { call: 'subarraySum([1, 2, 3], 3)', returns: '2', note: '[1, 2] and [3]' },
    { call: 'subarraySum([0, 0, 0], 0)', returns: '6', note: '3 + 2 + 1 zero-sum subarrays' },
  ],
  constraints: [
    '`nums` may contain negatives and zeros, and `k` may be negative or zero. (So a sliding window will not work here. Why not?)',
    'O(n) time. O(n) extra space is fine. The biggest test has 200,000 numbers.',
  ],
  think: [
    'Brute force: state its time and its space. You can get O(n²) time without even building a prefix array. How?',
    'If P[j] − P[i] is the sum of nums[i..j−1] and you want that to equal k, what must P[i] equal for a given j?',
    'What does your lookup structure contain before you look at the first element, and why? (Think about [3] with k = 3.)',
    'At each step do you look up first, or insert the current prefix first? What breaks with k = 0 if you get it wrong?',
  ],
  hints: [
    'Turn "the subarray from i to j sums to k" into a statement about two prefix sums. What has to be true of the earlier one?',
    'Walk once, keeping a running prefix sum and a hash map from prefix value to how many times it has occurred. The map is not empty before the first element.',
  ],
  csharp: 'practice/Drills/Algorithms/SubarraySumEqualsK.cs',
} satisfies DrillMeta;
