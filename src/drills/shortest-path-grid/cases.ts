import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const ROOM_SIDE = 500;
const CORRIDOR_SIDE = 249;

const maze = (side: number, isWall: (r: number, c: number) => boolean) =>
  Array.from({ length: side }, (_, r) => Array.from({ length: side }, (_, c) => (isWall(r, c) ? '#' : '.')).join(''));

/** Every other row is a wall with one gap, alternately at the right and left ends. */
const corridor = () => maze(CORRIDOR_SIDE, (r, c) => r % 2 === 1 && c !== (r % 4 === 1 ? CORRIDOR_SIDE - 1 : 0));

/** Open everywhere except the two cells next to the finish. */
const sealed = () => maze(ROOM_SIDE, (r, c) => (r === ROOM_SIDE - 1 && c === ROOM_SIDE - 2) || (r === ROOM_SIDE - 2 && c === ROOM_SIDE - 1));

const rows: [string, string[], number][] = [
  ['Around a single wall', ['...', '.#.', '...'], 4],
  ['A single open cell', ['.'], 0],
  ['A single wall cell', ['#'], -1],
  ['Two by two', ['..', '..'], 2],
  ['A single row', ['.....'], 4],
  ['A single column', ['.', '.', '.'], 2],
  ['A blocked single row', ['.#.'], -1],
  ['Wall at the start', ['#.', '..'], -1],
  ['Wall at the finish', ['..', '.#'], -1],
  ['No diagonal moves', ['.#', '#.'], -1],
  ['A wall splits the maze', ['..#..', '..#..', '..#..'], -1],
  ['An open rectangle', ['....', '....', '....'], 5],
  ['The route doubles back to the left', ['.....', '####.', '.....', '.####', '.....'], 16],
  ['The route has to go up', ['.#...', '.#.#.', '.#.#.', '.#.#.', '...#.'], 16],
  ['A dead end along the top', ['....#', '.##.#', '.#...', '.###.', '.....'], 8],
];

export default [
  ...rows.map(([name, grid, expected]) => callCase(name, [grid], expected)),
  callCase('Does not change the input', [['...', '.#.', '...']], 4, { keepsInputs: true }),
  callCase('Large open room', () => [maze(ROOM_SIDE, () => false)], 998, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Large winding corridor', () => [corridor()], 31_248, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Large room with the finish sealed off', () => [sealed()], -1, { budgetMs: SCALE_BUDGET_MS }),
] satisfies Case[];
