import type { DrillMeta } from '../types.ts';

export default {
  id: 'validate-bst',
  lessonId: 'trees-bst',
  title: 'Validate a BST',
  entry: 'isValidBst',
  difficulty: 'core',
  prompt: [
    'Given the `root` of a binary tree, return `true` if it is a valid binary search tree and `false` if it is not.',
    'Valid means that for every node, all values anywhere in its left subtree are strictly smaller than its value, and all values anywhere in its right subtree are strictly larger. So a repeated value makes the tree invalid. An empty tree is valid.',
    'The examples write a tree level by level, left to right, with `null` for a missing child. A missing child has no children of its own listed.',
  ],
  examples: [
    { call: 'isValidBst(tree [2, 1, 3])', returns: 'true' },
    { call: 'isValidBst(tree [5, 4, 6, null, null, 3, 7])', returns: 'false', note: '3 is in the right subtree of 5 but is smaller than 5' },
    { call: 'isValidBst(tree [2, 2, 3])', returns: 'false', note: 'equal values are not allowed' },
  ],
  constraints: [
    'Values are 32-bit integers, and may be the smallest or largest one: -2147483648 and 2147483647.',
    'The tree may be a single chain 5,000 nodes long. The biggest test has 200,000 nodes.',
    'Aim for O(n) time; the tests don\'t time this closely, so work out your cost yourself. Do not change the tree.',
  ],
  think: [
    'Draw a tree where every parent and child pair looks fine but the tree is still invalid. What did the pairs miss?',
    'What are the time and extra memory costs of your plan?',
  ],
  hints: [
    'When you arrive at a node deep in the tree, what do all the turns you took to get there say about which values it may hold?',
    'Carry an allowed range down the tree: each turn left or right tightens one end of it. (Reading the values in order and checking they strictly increase is the other classic view.)',
  ],
  csharp: 'practice/Drills/Algorithms/ValidateBst.cs',
} satisfies DrillMeta;
