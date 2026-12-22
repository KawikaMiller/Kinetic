import type { DrillMeta } from '../types.ts';

export default {
  id: 'subsets-permutations',
  lessonId: 'backtracking',
  title: 'Subsets and Permutations',
  entry: 'Arrangements',
  difficulty: 'core',
  prompt: [
    'Write a class with two methods that take an array of different integers.',
    '`subsets(nums)` returns every selection of the numbers, including the empty one and all of them. The order of the numbers inside a selection does not matter.',
    '`permutations(nums)` returns every way of putting all the numbers in a row. Here the order inside each row is the point.',
    'In both, each result appears exactly once, and the results may be listed in any order.',
  ],
  examples: [
    { call: 'new Arrangements().subsets([1, 2, 3])', returns: '[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]' },
    { call: 'new Arrangements().permutations([1, 2, 3])', returns: '[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]' },
    { call: 'new Arrangements().subsets([])', returns: '[[]]', note: 'the empty selection; permutations([]) is [[]] too' },
  ],
  constraints: [
    'The numbers are all different. They may be negative and in any order.',
    'Each result is its own array. Do not change the input.',
    'The biggest tests ask for the subsets of 16 numbers and the permutations of 8.',
  ],
  think: [
    'How many results should each method return for n numbers?',
    'Write out the answers for two numbers, then for three. How is the second list related to the first?',
  ],
  hints: [
    'If you build one result a piece at a time, what are your choices at each step, and how do you get back to try the next one?',
    'Backtracking: choose, recurse, undo, and record a copy of the current partial result. For subsets the choice is take or skip; for permutations it is which unused number comes next.',
  ],
  csharp: 'practice/Drills/Algorithms/SubsetsPermutations.cs',
} satisfies DrillMeta;
