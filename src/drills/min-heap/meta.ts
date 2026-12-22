import type { DrillMeta } from '../types.ts';

export default {
  id: 'min-heap',
  lessonId: 'heaps',
  title: 'Min-Heap from Scratch',
  entry: 'MinHeap',
  difficulty: 'stretch',
  prompt: [
    'Build a `MinHeap` from scratch: a collection you can keep adding numbers to, which always hands back the smallest one it holds. It starts empty.',
    '`push(value)` adds a number. `pop()` removes the smallest number and returns it. `peek()` returns the smallest without removing it. `size` is how many numbers are held.',
    'Equal numbers are kept as separate items. `pop` and `peek` on an empty heap throw an error, and the heap stays usable afterwards.',
  ],
  examples: [
    { call: 'h.push(5); h.push(2); h.push(8); h.peek()', returns: '2', note: 'size is still 3' },
    { call: 'h.push(5); h.push(2); h.push(8); h.pop(); h.pop()', returns: '2, then 5' },
    { call: 'h.push(4); h.push(4); h.pop(); h.size', returns: '1', note: 'the other 4 is still there' },
  ],
  constraints: [
    'Write the structure yourself: no library that keeps things ordered for you.',
    '`push` and `pop` must be O(log n), `peek` and `size` O(1). The biggest test pushes and pops 1,000,000 numbers.',
    'Numbers may be negative and may repeat.',
  ],
  think: [
    'If you kept the numbers fully sorted, what would `push` cost? If you kept them in any order, what would `pop` cost?',
    'How much order do you really need to keep to know the smallest, now and after it has been removed?',
  ],
  hints: [
    'You never need to know the whole order, only what comes next. What weaker rule between items would still let you find the smallest, and be cheap to repair after a change?',
    'A binary heap: a complete tree, stored in an array, where every parent is no larger than its children. Additions move up to their place and removals move down.',
  ],
  csharp: 'practice/Drills/Builds/MinHeap.cs',
} satisfies DrillMeta;
