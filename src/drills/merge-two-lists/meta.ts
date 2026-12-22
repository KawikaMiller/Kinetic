import type { DrillMeta } from '../types.ts';

export default {
  id: 'merge-two-lists',
  lessonId: 'linked-list-pointers',
  title: 'Merge Two Sorted Lists',
  entry: 'mergeTwoLists',
  difficulty: 'core',
  prompt: [
    'You are given the heads of two singly linked lists, `a` and `b`, each sorted in ascending order.',
    'Combine them into one sorted list and return its head. Build it from the nodes of `a` and `b`, relinked: every original node appears exactly once, and no new node holds a value.',
  ],
  examples: [
    { call: 'mergeTwoLists(1 → 2 → 4, 1 → 3 → 4)', returns: '1 → 1 → 2 → 3 → 4 → 4' },
    { call: 'mergeTwoLists(null, 0)', returns: '0' },
    { call: 'mergeTwoLists(null, null)', returns: 'null' },
  ],
  constraints: [
    'Must be O(n + m) time and O(1) extra memory (the call stack counts). The browser tests cannot measure memory, so hold yourself to it.',
    'Either list may be empty. Each can be 100,000 nodes long.',
    'When two values are equal, either node may come first.',
  ],
  think: [
    'Which node can be the head of the result?',
    'At each step, what are the only two candidates for the next node?',
    'What happens when one list runs out before the other?',
  ],
  hints: [
    'You have a finger on the front of each list. Which one do you take next, and what do you do when one list is used up?',
    'Keep a tail of the result and attach the smaller front node each time. A temporary placeholder node before the head removes the special case for the first one.',
  ],
  csharp: 'practice/Drills/Algorithms/MergeTwoLists.cs',
} satisfies DrillMeta;
