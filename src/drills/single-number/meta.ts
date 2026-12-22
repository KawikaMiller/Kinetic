import type { DrillMeta } from '../types.ts';

export default {
  id: 'single-number',
  lessonId: 'bit-manipulation',
  title: 'Single Number',
  entry: 'singleNumber',
  difficulty: 'warm-up',
  prompt: [
    'In the array `nums`, every value appears exactly twice, except one value that appears exactly once. Return that one.',
    'Do not change the input array.',
  ],
  examples: [
    { call: 'singleNumber([2, 2, 1])', returns: '1' },
    { call: 'singleNumber([4, 1, 2, 1, 2])', returns: '4' },
    { call: 'singleNumber([-1, -1, -2])', returns: '-2' },
  ],
  constraints: [
    'The input always has the shape described. Values are signed 32-bit integers.',
    'Must be O(n) time and O(1) extra space: no second collection, and no copy of the array. The biggest test has 100,001 numbers.',
  ],
  think: [
    'Solve it first with extra memory. What exactly are you keeping, and for how long?',
    'Which of your ideas stop working when you may neither copy nor reorder the array?',
  ],
  hints: [
    'Is there a way to combine numbers so that a pair leaves no trace, whatever order they arrive in?',
    'XOR: a value XORed with itself is 0, and the order of the operations does not matter.',
  ],
  csharp: 'practice/Drills/Algorithms/SingleNumber.cs',
} satisfies DrillMeta;
