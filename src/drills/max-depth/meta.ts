import type { DrillMeta } from '../types.ts';

export default {
  id: 'max-depth',
  lessonId: 'recursion',
  title: 'Maximum Depth of a Tree',
  entry: 'maxDepth',
  difficulty: 'warm-up',
  prompt: [
    'Given the `root` of a binary tree, return its depth: the number of nodes on the longest path from the root down to a leaf.',
    'An empty tree (`root` is `null`) has depth 0. A tree with only a root has depth 1.',
    'The examples write a tree level by level, left to right, with `null` for a missing child. A missing child has no children of its own listed.',
  ],
  examples: [
    { call: 'maxDepth(tree [3, 9, 20, null, null, 15, 7])', returns: '3', note: 'the path 3, 20, 15 has three nodes' },
    { call: 'maxDepth(tree [1, null, 2])', returns: '2' },
    { call: 'maxDepth(tree [])', returns: '0' },
  ],
  constraints: [
    'The tree may be badly lopsided: one test is a single chain 5,000 nodes long.',
    "The biggest evenly filled test has 32,767 nodes.",
    "Aim for O(n) time; the tests don't time this closely, so work out your cost yourself.",
    'Do not change the tree.',
  ],
  think: [
    'What is the answer for the smallest trees you can draw: none, one node, two nodes?',
    'What are the time and extra memory costs of your plan, and which shape of tree is worst for memory?',
  ],
  hints: [
    'If someone told you the depth of the left part and the right part of the tree, how would you get the depth of the whole?',
    'Recursion: a tree is a node plus two smaller trees, and the empty tree is the base case.',
  ],
  csharp: 'practice/Drills/Algorithms/MaxDepth.cs',
} satisfies DrillMeta;
