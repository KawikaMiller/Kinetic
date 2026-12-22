import type { DrillMeta } from '../types.ts';

export default {
  id: 'binary-search',
  lessonId: 'binary-search',
  title: 'Binary Search',
  entry: 'search',
  difficulty: 'warm-up',
  prompt: [
    'Given an array of integers `nums` sorted in ascending order and an integer `target`, return the index of `target`, or `-1` if it is not there.',
    'Values may repeat. If `target` appears more than once, return the lowest index that holds it.',
  ],
  examples: [
    { call: 'search([-1, 0, 3, 5, 9, 12], 9)', returns: '4' },
    { call: 'search([-1, 0, 3, 5, 9, 12], 2)', returns: '-1' },
    { call: 'search([1, 2, 2, 2, 3], 2)', returns: '1', note: 'the first of the three 2s' },
  ],
  constraints: [
    'Must be O(log n), including when `target` repeats many times. The large tests count how many elements you read.',
    'Write the search yourself: no `indexOf`, `findIndex` or similar.',
    'The array may be empty. Do not change it.',
  ],
  think: [
    'After looking at one element, what do you know about all the others?',
    'What should happen when the element you look at equals `target` but might not be the first one?',
    'For empty, one-element and two-element arrays, does your loop finish?',
  ],
  hints: [
    'You read one element somewhere in the array. Which part of the array can no longer hold the answer?',
    'Binary search: keep a range that must contain the first occurrence if there is one, and halve it each step. Decide up front whether each end of the range is included.',
  ],
  csharp: 'practice/Drills/Algorithms/BinarySearch.cs',
} satisfies DrillMeta;
