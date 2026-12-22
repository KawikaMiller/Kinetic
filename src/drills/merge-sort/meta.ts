import type { DrillMeta } from '../types.ts';

export default {
  id: 'merge-sort',
  lessonId: 'sorting',
  title: 'Merge Sort from Scratch',
  entry: 'mergeSort',
  difficulty: 'core',
  prompt: [
    'Write your own sort. Given an array `items` and a function `compare`, return a new array with the same items in order.',
    '`compare(a, b)` is negative when `a` belongs before `b`, positive when it belongs after, and `0` when they tie. Items that tie must stay in the order they had in `items`.',
  ],
  examples: [
    { call: 'mergeSort([5, 2, 4, 1], (a, b) => a - b)', returns: '[1, 2, 4, 5]' },
    { call: 'mergeSort([2, 9, 4], (a, b) => b - a)', returns: '[9, 4, 2]' },
    { call: "mergeSort(['bb', 'a', 'cc'], (a, b) => a.length - b.length)", returns: "['a', 'bb', 'cc']", note: "'bb' was before 'cc' and they tie, so it stays first" },
  ],
  constraints: [
    'Built-in sorting is off limits: no `sort` or `toSorted`. The tests cannot see this, so it is on your honour.',
    'Must be O(n log n) on every input. The large tests count calls to `compare`.',
    'Return a new array and leave `items` unchanged.',
  ],
  think: [
    'Sorting by comparing each item with every other costs how much? What work is being repeated?',
    'If someone handed you two piles that were each already sorted, how cheaply could you combine them?',
    'When two items tie, which one must come out first?',
  ],
  hints: [
    'Suppose you could already sort half of the array. What would be left to do, and what are the smallest arrays that need no work at all?',
    'Merge sort: split in half, sort each half the same way, then merge the two sorted halves in one pass, taking from the left one on a tie.',
  ],
  csharp: 'practice/Drills/Algorithms/MergeSort.cs',
} satisfies DrillMeta;
