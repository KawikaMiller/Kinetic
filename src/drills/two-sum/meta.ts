import type { DrillMeta } from '../types.ts';

export default {
  id: 'two-sum',
  lessonId: 'hash-table',
  title: 'Two Sum',
  entry: 'twoSum',
  difficulty: 'warm-up',
  prompt: [
    'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.',
    'Exactly one valid answer exists. You may not use the same element twice. Return the indices in ascending order.',
  ],
  examples: [
    { call: 'twoSum([2, 7, 11, 15], 9)', returns: '[0, 1]', note: '2 + 7 = 9' },
    { call: 'twoSum([3, 3], 6)', returns: '[0, 1]', note: 'duplicates are fine, they are different elements' },
    { call: 'twoSum([-4, 1, 2, 4, 8], 0)', returns: '[0, 3]' },
  ],
  constraints: [
    '`nums` may contain negatives and duplicates.',
    'It has to scale: the biggest test has 200,000 numbers, so checking every pair is out.',
  ],
  think: [
    'What is the brute-force time complexity? What would you give up to beat it?',
    'When you are standing on one number, what exactly are you looking for?',
  ],
  hints: [
    'Checking every pair works but costs a lot. What could you remember while scanning, so each number needs only one look?',
    'A hash map answers "have I seen this value before, and where?" in O(1). Which value do you look up, and which do you store?',
  ],
  csharp: 'practice/Drills/Algorithms/TwoSum.cs',
} satisfies DrillMeta;
