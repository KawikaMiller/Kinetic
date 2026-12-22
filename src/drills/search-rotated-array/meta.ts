import type { DrillMeta } from '../types.ts';

export default {
  id: 'search-rotated-array',
  lessonId: 'binary-search',
  title: 'Search in a Rotated Array',
  entry: 'searchRotated',
  difficulty: 'core',
  prompt: [
    'An array of distinct integers was sorted in ascending order, then rotated: some number of elements (possibly none) were moved from the front to the back, keeping their order. `[0, 1, 2, 4, 5]` might become `[4, 5, 0, 1, 2]`.',
    'Given the rotated array `nums` and a `target`, return the index of `target` in `nums`, or `-1` if it is not there. You are not told how far it was rotated.',
  ],
  examples: [
    { call: 'searchRotated([4, 5, 6, 7, 0, 1, 2], 0)', returns: '4' },
    { call: 'searchRotated([4, 5, 6, 7, 0, 1, 2], 3)', returns: '-1' },
    { call: 'searchRotated([1, 3, 5, 7], 7)', returns: '3', note: 'rotated by zero' },
  ],
  constraints: [
    'Values are distinct.',
    'Must be O(log n). The large tests count how many elements you read.',
    'The array may be empty. Do not change it.',
  ],
  think: [
    'Draw the values of a rotated array as a graph. What shape is it?',
    'Pick any element in the middle. What can you say for certain about the stretch on each side of it?',
    'Which rotations would be easy to get wrong?',
  ],
  hints: [
    'Cut the array at any point. Can both pieces be out of order? How would you tell which piece is in order?',
    'A modified binary search: one half is always sorted, and its two end values tell you whether the target lies inside it. Keep that half or discard it.',
  ],
  csharp: 'practice/Drills/Algorithms/SearchRotatedArray.cs',
} satisfies DrillMeta;
