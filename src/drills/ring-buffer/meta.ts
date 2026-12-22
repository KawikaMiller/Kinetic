import type { DrillMeta } from '../types.ts';

export default {
  id: 'ring-buffer',
  lessonId: 'ring-buffers',
  title: 'Ring Buffer',
  entry: 'RingBuffer',
  difficulty: 'core',
  prompt: [
    'Keep the most recent `capacity` items of a stream. `push(item)` adds one; when the buffer is already full, the oldest item is dropped to make room.',
    '`pop()` removes and returns the oldest item, and `peek()` returns it without removing it. Both give `undefined` when the buffer is empty.',
    '`size` is how many items are held, `capacity` is the maximum, and `toArray()` returns a new array of the items from oldest to newest.',
    'The constructor takes the capacity, a whole number of at least 1: otherwise throw an error.',
  ],
  examples: [
    { call: 'const b = new RingBuffer<number>(3); push 1, 2, 3, 4; b.toArray()', returns: '[2, 3, 4]', note: '1 was dropped' },
    { call: 'b.pop()', returns: '2' },
    { call: 'b.push(5); b.toArray()', returns: '[3, 4, 5]' },
  ],
  constraints: [
    'Storage is sized once, in the constructor, and never grows or shrinks.',
    '`push`, `pop` and `peek` must each be O(1). The biggest test pushes three million items through a buffer of a million.',
    'Items are never `undefined`.',
  ],
  think: ['The oldest item leaves, and that must cost the same however many items there are. What does that rule out?', 'With the same storage, how do you tell a full buffer from an empty one?'],
  hints: [
    'If items never move, the oldest one is not always at position 0. What do you need to remember to find it, and where does the next one go?',
    'A fixed array used as a circle: keep the position of the oldest item and the count, and wrap positions with the remainder operator.',
  ],
  csharp: 'practice/Drills/Systems/RingBuffer.cs',
} satisfies DrillMeta;
