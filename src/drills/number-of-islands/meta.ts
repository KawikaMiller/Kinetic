import type { DrillMeta } from '../types.ts';

export default {
  id: 'number-of-islands',
  lessonId: 'graph-search',
  title: 'Number of Islands',
  entry: 'numIslands',
  difficulty: 'core',
  prompt: [
    'You are given a map as an array of strings, one string per row. `#` is land and `.` is water. Return the number of islands.',
    'An island is a group of land cells connected up, down, left or right. Cells that only touch at a corner are not connected.',
  ],
  examples: [
    { call: 'numIslands(["##...", "##...", "..#..", "...##"])', returns: '3' },
    { call: 'numIslands(["#.", ".#"])', returns: '2', note: 'touching at a corner does not join them' },
    { call: 'numIslands([])', returns: '0' },
  ],
  constraints: [
    'All rows have the same length and hold only `#` and `.`. The map may have no rows, or rows of length 0.',
    'Do not change the input array.',
    'The time taken must grow linearly with the number of cells. The biggest map has 250,000 cells, and the biggest single island about 2,400.',
  ],
  think: [
    'By eye, how do you decide that two land cells belong to the same island?',
    'As you read the map cell by cell, how would you know whether a land cell belongs to an island you have already counted?',
  ],
  hints: [
    'When you meet a piece of land for the first time, what could you do right then so that no other cell of that island is ever counted again?',
    'Treat the grid as a graph and count connected components: from each unvisited land cell, a graph search (DFS or BFS) marks everything reachable.',
  ],
  csharp: 'practice/Drills/Algorithms/NumberOfIslands.cs',
} satisfies DrillMeta;
