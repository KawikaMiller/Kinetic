import type { DrillMeta } from '../types.ts';

export default {
  id: 'linked-list-cycle',
  lessonId: 'cycle-detection',
  title: 'Linked List Cycle',
  entry: 'hasCycle',
  difficulty: 'core',
  prompt: [
    'Given the head of a singly linked list, return `true` if following `next` from the head ever returns to a node already visited, and `false` if the list ends.',
    'Cycle means the same node object again: two different nodes may hold the same value.',
  ],
  examples: [
    { call: 'hasCycle(3 → 2 → 0 → -4 → back to the 2)', returns: 'true' },
    { call: 'hasCycle(1 → back to itself)', returns: 'true' },
    { call: 'hasCycle(7 → 7 → 7)', returns: 'false', note: 'equal values, but the list ends' },
  ],
  constraints: [
    'Do not change the list: no rewiring, no extra properties on nodes. The test lists are frozen.',
    'Must be O(n) time and O(1) extra memory. The browser tests cannot measure memory, so hold yourself to it.',
    'The list may be empty, and can be 200,000 nodes long.',
  ],
  think: [
    'The simplest solution remembers something. What, and how much memory does that take?',
    'On a list with a cycle, can a walk ever reach `null`?',
    'Two people walk a circular track at different speeds. What eventually happens?',
  ],
  hints: [
    'If you may not remember where you have been, what could a second walker on the same list tell you?',
    "Fast and slow pointers (Floyd's cycle detection): one moves one step, the other two. They meet only if there is a cycle.",
  ],
  csharp: 'practice/Drills/Algorithms/LinkedListCycle.cs',
} satisfies DrillMeta;
