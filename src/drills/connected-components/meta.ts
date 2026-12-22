import type { DrillMeta } from '../types.ts';

export default {
  id: 'connected-components',
  lessonId: 'union-find',
  title: 'Connected Components',
  entry: 'connectedComponents',
  difficulty: 'core',
  prompt: [
    'There are `n` computers, numbered `0` to `n - 1`, and `links` lists the pairs joined by a cable. A cable works in both directions.',
    'Return the groups of computers that can reach each other, directly or through others. Every computer is in exactly one group, and one with no cables is a group of its own.',
    'The groups may come in any order, and the numbers inside a group may come in any order.',
  ],
  examples: [
    { call: 'connectedComponents(5, [[0, 1], [1, 2], [3, 4]])', returns: '[[0, 1, 2], [3, 4]]' },
    { call: 'connectedComponents(3, [])', returns: '[[0], [1], [2]]' },
    { call: 'connectedComponents(0, [])', returns: '[]' },
  ],
  constraints: [
    'Throw an error if `n` is negative, or a link names a computer outside `0` to `n - 1`.',
    'A link may be listed more than once, in either direction, and may join a computer to itself.',
    'Do not change the input.',
    'It has to scale: the biggest tests have 200,000 computers and nearly as many links, so going back over everything for each link is too slow.',
  ],
  think: [
    'Suppose you already have the right groups and one more cable is plugged in. What can change?',
    'For a single computer, how would you find everyone in its group, and how would you avoid doing that work again for the others?',
  ],
  hints: [
    'As you take the links one at a time, how could you tell quickly whether two computers are already in the same group, and merge two groups cheaply if not?',
    'Union-find (disjoint sets) with path compression and union by size. A graph search from each unvisited node works just as well.',
  ],
  csharp: 'practice/Drills/Algorithms/ConnectedComponents.cs',
} satisfies DrillMeta;
