import type { DrillMeta } from '../types.ts';

export default {
  id: 'edit-distance',
  lessonId: 'edit-distance',
  title: 'Edit Distance',
  entry: 'editDistance',
  difficulty: 'stretch',
  prompt: [
    'Given two strings `a` and `b`, return the smallest number of single-character edits that turn `a` into `b`.',
    'An edit is one of: insert a character, delete a character, or replace a character with another. Swapping two neighbours counts as more than one edit. Upper and lower case are different characters.',
  ],
  examples: [
    { call: 'editDistance("horse", "ros")', returns: '3', note: 'replace h with r, delete r, delete e' },
    { call: 'editDistance("kitten", "sitting")', returns: '3' },
    { call: 'editDistance("ab", "ba")', returns: '2' },
  ],
  constraints: [
    'Either string may be empty. Each has at most 1,000 characters.',
    'It must be polynomial: about length of `a` times length of `b`. Trying every sequence of edits will not finish.',
  ],
  think: [
    'What is the answer when one string is empty?',
    'Compare the two strings from their last characters. What can happen to the last character of `a`?',
  ],
  hints: [
    'If you already knew the answer for every pair of shorter beginnings of `a` and `b`, how would you get the answer for the whole strings?',
    'Dynamic programming on two dimensions: one for how much of `a` you have used, one for how much of `b`.',
  ],
  csharp: 'practice/Drills/Algorithms/EditDistance.cs',
} satisfies DrillMeta;
