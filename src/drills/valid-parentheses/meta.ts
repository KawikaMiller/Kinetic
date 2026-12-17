import type { DrillMeta } from '../types.ts';

export default {
  id: 'valid-parentheses',
  lessonId: 'stack-queue',
  title: 'Valid Parentheses',
  entry: 'isValid',
  difficulty: 'warm-up',
  prompt: [
    'The string `s` contains only the characters `(` `)` `[` `]` `{` `}`. Return `true` if the brackets are valid.',
    'Every opener must be closed by the same type of bracket, and brackets must close in the right order: the most recently opened one closes first.',
  ],
  examples: [
    { call: 'isValid("()[]{}")', returns: 'true' },
    { call: 'isValid("([{}])")', returns: 'true' },
    { call: 'isValid("(]")', returns: 'false' },
    { call: 'isValid("([)]")', returns: 'false', note: 'right types, wrong order' },
    { call: 'isValid("")', returns: 'true' },
  ],
  constraints: ['O(n) time. State your time and space Big-O before you run the tests.'],
  think: ['What do you need to remember as you scan left to right, and which end of it do you look at when a closer shows up?'],
  hints: [
    'When a closer arrives, which opener must it match: the oldest one, or the newest one still open?',
    'A stack: push openers, and when a closer arrives compare it with the top. Think about what happens when the stack is empty, and when it is not empty at the end.',
  ],
  csharp: 'practice/Drills/Algorithms/ValidParentheses.cs',
} satisfies DrillMeta;
