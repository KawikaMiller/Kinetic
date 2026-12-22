import type { DrillMeta } from '../types.ts';

export default {
  id: 'min-stack',
  lessonId: 'stack-queue',
  title: 'Min Stack',
  entry: 'MinStack',
  difficulty: 'core',
  prompt: [
    'Build a stack of integers that can also report the smallest value it currently holds.',
    '`push(value)` adds to the top. `pop()` removes the top value and returns it. `top()` returns the top value without removing it. `getMin()` returns the smallest value in the stack without removing it. `size` is how many values are stored.',
    'Calling `pop`, `top` or `getMin` on an empty stack throws an error.',
  ],
  examples: [
    { call: 's.push(5); s.push(3); s.push(7); s.getMin()', returns: '3' },
    { call: 's.pop(); s.pop(); s.getMin()', returns: '5', note: 'carrying on from above: the 7 and the 3 are gone' },
    { call: 'new MinStack().getMin()', returns: 'throws' },
  ],
  constraints: [
    'Every operation, `getMin` included, must be O(1). The biggest tests push 1,000,000 values.',
    'Values may be negative and may repeat.',
    'Standard library collections are fine.',
  ],
  think: [
    'Which operations can change what the minimum is?',
    'What should happen to the minimum when the smallest value appears twice and one copy is popped?',
  ],
  hints: [
    'After a `pop`, how would you know what the minimum was before the popped value arrived?',
    'Keep, for every depth of the stack, the minimum as of that depth (alongside each entry, or in a second stack).',
  ],
  csharp: 'practice/Drills/Algorithms/MinStack.cs',
} satisfies DrillMeta;
