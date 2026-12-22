import type { DrillMeta } from '../types.ts';

export default {
  id: 'reverse-linked-list',
  lessonId: 'linked-list-pointers',
  title: 'Reverse a Linked List',
  entry: 'reverseList',
  difficulty: 'warm-up',
  prompt: [
    'You are given the head of a singly linked list: each node has a `val` and a `next` (`null` at the end).',
    'Reverse the list and return its new head. The result must be made of the same node objects, relinked: do not create new nodes for the values or change any `val`.',
  ],
  examples: [
    { call: 'reverseList(1 → 2 → 3)', returns: '3 → 2 → 1' },
    { call: 'reverseList(7)', returns: '7' },
    { call: 'reverseList(null)', returns: 'null', note: 'an empty list' },
  ],
  constraints: ['Must be O(n) time and O(1) extra memory (the call stack counts). The browser tests cannot measure memory, so hold yourself to it.', 'The list may be empty, and can be 100,000 nodes long.'],
  think: [
    'Draw three nodes. Which arrows have to change, and in what order?',
    'The moment you change one `next`, what can you no longer reach?',
    'Which node should end up pointing at `null`?',
  ],
  hints: [
    'You are standing on one node and about to turn its arrow around. What do you need to be holding onto before you do?',
    'Walk the list keeping three references: the node behind, the current node and the one ahead. Save the one ahead, then point the current node backwards.',
  ],
  csharp: 'practice/Drills/Algorithms/ReverseLinkedList.cs',
} satisfies DrillMeta;
