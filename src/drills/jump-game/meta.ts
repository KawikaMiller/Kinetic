import type { DrillMeta } from '../types.ts';

export default {
  id: 'jump-game',
  lessonId: 'greedy-algorithms',
  title: 'Jump Game',
  entry: 'canJump',
  difficulty: 'core',
  prompt: [
    'You start on the first element of `nums`. From position `i` you may move forward any number of positions from 1 up to `nums[i]`.',
    'Return `true` if you can reach the last position, and `false` if you cannot.',
    '`nums` must hold at least one element: throw an error for an empty array. Do not change the input array.',
  ],
  examples: [
    { call: 'canJump([2, 3, 1, 1, 4])', returns: 'true', note: 'move 1, then 3' },
    { call: 'canJump([3, 2, 1, 0, 4])', returns: 'false', note: 'every route ends on the 0' },
    { call: 'canJump([0])', returns: 'true', note: 'you are already on the last position' },
  ],
  constraints: [
    'Every value is a whole number from 0 to 2,147,483,647.',
    'Must be O(n) time and O(1) extra space. The biggest tests have 100,000 positions.',
  ],
  think: [
    'What has to be true of an array for the answer to be `false`?',
    'Make up two long arrays, one for each answer, that look alike at a glance. What did you have to check to tell them apart?',
  ],
  hints: [
    'As you walk left to right, what single fact about the positions behind you decides whether the next one can be reached?',
    'A greedy scan: keeping only the farthest position reachable so far loses nothing.',
  ],
  csharp: 'practice/Drills/Algorithms/JumpGame.cs',
} satisfies DrillMeta;
