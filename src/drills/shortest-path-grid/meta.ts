import type { DrillMeta } from '../types.ts';

export default {
  id: 'shortest-path-grid',
  lessonId: 'graph-search',
  title: 'Shortest Path in a Grid',
  entry: 'shortestPath',
  difficulty: 'core',
  prompt: [
    'You are given a maze as an array of strings, one string per row. `.` is open floor and `#` is a wall.',
    'Start in the top-left cell and reach the bottom-right cell, moving one cell up, down, left or right at a time. Return the fewest moves needed, or `-1` if it cannot be done.',
  ],
  examples: [
    { call: 'shortestPath(["...", ".#.", "..."])', returns: '4' },
    { call: 'shortestPath(["."])', returns: '0', note: 'you are already there' },
    { call: 'shortestPath([".#", "#."])', returns: '-1', note: 'no diagonal moves' },
  ],
  constraints: [
    'There is at least one row and one column. All rows have the same length and hold only `.` and `#`.',
    'If the start or the finish is a wall, return `-1`.',
    'Do not change the input array.',
    'The time taken must grow linearly with the number of cells. The biggest mazes have 250,000 cells, and the longest answer is over 30,000 moves.',
  ],
  think: [
    'How many different routes might there be through a completely open maze?',
    'When walls cut the finish off, how much of the maze must you look at before you can be sure of `-1`?',
  ],
  hints: [
    'In what order would you have to look at cells so that the first time you reach one is also the quickest way there?',
    'Breadth-first search: explore in rings of equal distance using a queue, and mark a cell as seen when it joins the queue.',
  ],
  csharp: 'practice/Drills/Algorithms/ShortestPathGrid.cs',
} satisfies DrillMeta;
