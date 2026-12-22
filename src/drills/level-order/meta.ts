import type { DrillMeta } from '../types.ts';

export default {
  id: 'level-order',
  lessonId: 'tree-traversals',
  title: 'Level-Order Traversal',
  entry: 'levelOrder',
  difficulty: 'core',
  prompt: [
    'Given the `root` of a binary tree, return its values grouped by level: first the root alone, then its children, then their children, and so on.',
    'Each level is its own array, ordered left to right. An empty tree gives an empty array, and no level in the result is ever empty.',
    'The examples write a tree level by level, left to right, with `null` for a missing child. A missing child has no children of its own listed.',
  ],
  examples: [
    { call: 'levelOrder(tree [3, 9, 20, null, null, 15, 7])', returns: '[[3], [9, 20], [15, 7]]' },
    { call: 'levelOrder(tree [1, 2, 3, null, 4, 5])', returns: '[[1], [2, 3], [4, 5]]', note: '4 and 5 have different parents but share a level' },
    { call: 'levelOrder(tree [])', returns: '[]' },
  ],
  constraints: [
    'Values may repeat and may be negative.',
    'The tree may be a single chain 5,000 nodes long. The biggest evenly filled test has 32,767 nodes.',
    'Aim for O(n) time; the tests don\'t time this closely, so work out your cost yourself. Do not change the tree.',
  ],
  think: [
    'In what order do you need to meet the nodes, and how will you know where one level ends and the next begins?',
    'What are the time and extra memory costs of your plan?',
  ],
  hints: [
    'While you handle one level, what do you need to set aside so that the next level is ready, in the right order?',
    'Breadth-first traversal with a queue: whatever goes in first comes out first, and the queue size at the start of a level tells you how many belong to it.',
  ],
  csharp: 'practice/Drills/Algorithms/LevelOrder.cs',
} satisfies DrillMeta;
