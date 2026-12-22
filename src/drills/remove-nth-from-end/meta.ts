import type { DrillMeta } from '../types.ts';

export default {
  id: 'remove-nth-from-end',
  lessonId: 'linked-list-pointers',
  title: 'Remove Nth Node From End',
  entry: 'removeNthFromEnd',
  difficulty: 'core',
  prompt: [
    'Given the head of a singly linked list and a number `n`, remove the `n`th node counting from the end and return the head of the list.',
    '`n = 1` is the last node. The other nodes stay the same objects, in the same order.',
  ],
  examples: [
    { call: 'removeNthFromEnd(1 → 2 → 3 → 4 → 5, 2)', returns: '1 → 2 → 3 → 5' },
    { call: 'removeNthFromEnd(1 → 2 → 3, 3)', returns: '2 → 3', note: 'the head is removed' },
    { call: 'removeNthFromEnd(1, 1)', returns: 'null' },
  ],
  constraints: [
    'Throw an `Error` or `RangeError` when `n` is less than 1 or greater than the length of the list (so any `n` for an empty list). Check for it on purpose: a `TypeError` from following `null` does not count.',
    'Must be O(length) time and O(1) extra memory (the call stack counts). The browser tests cannot measure memory, so hold yourself to it.',
    'The list can be 100,000 nodes long.',
  ],
  think: [
    'To remove a node, which other node do you need to be holding?',
    'What is different when the node to remove is the head?',
    'How many times does your plan walk the list? Could it be once?',
  ],
  hints: [
    'You cannot walk backwards from the end. What would tell you, while still moving forwards, that you are exactly `n` nodes from it?',
    'Two pointers a fixed distance apart: send one ahead, then move both until the leader runs off the end. A placeholder node before the head covers removing the head.',
  ],
  csharp: 'practice/Drills/Algorithms/RemoveNthFromEnd.cs',
} satisfies DrillMeta;
