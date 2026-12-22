import type { DrillMeta } from '../types.ts';

export default {
  id: 'product-except-self',
  lessonId: 'prefix-sums',
  title: 'Product of Array Except Self',
  entry: 'productExceptSelf',
  difficulty: 'core',
  prompt: [
    'Given an array of integers `nums`, return a new array of the same length where `answer[i]` is the product of every element of `nums` except `nums[i]`.',
    'For a one-element array the answer is `[1]` (the product of no numbers), and for an empty array it is `[]`.',
  ],
  examples: [
    { call: 'productExceptSelf([1, 2, 3, 4])', returns: '[24, 12, 8, 6]' },
    { call: 'productExceptSelf([-1, 1, 0, -3, 3])', returns: '[0, 0, 9, 0, 0]' },
    { call: 'productExceptSelf([5])', returns: '[1]' },
  ],
  constraints: [
    'Do not use division. The tests cannot check this one: check it yourself, or ask for a code review.',
    'It has to be O(n): the biggest tests have 200,000 numbers.',
    'The product of any selection of elements of `nums` fits in a 32-bit signed integer.',
    'Do not change the input array.',
  ],
  think: [
    'What is the brute-force time complexity?',
    'What should the answer look like when there is exactly one zero? When there are two?',
  ],
  hints: [
    'For position `i`, which elements go into the answer, and where do they sit relative to `i`?',
    'Running products from both ends (a prefix and a suffix pass): each answer combines what is on the left with what is on the right.',
  ],
  csharp: 'practice/Drills/Algorithms/ProductExceptSelf.cs',
} satisfies DrillMeta;
