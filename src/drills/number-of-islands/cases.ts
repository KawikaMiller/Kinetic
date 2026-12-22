import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';

const BLOCK_SIDE = 400;
const BLOCK_PERIOD = 50;
const BOARD_SIDE = 500;

const map = (side: number, isLand: (r: number, c: number) => boolean) =>
  Array.from({ length: side }, (_, r) => Array.from({ length: side }, (_, c) => (isLand(r, c) ? '#' : '.')).join(''));

const rows: [string, string[], number][] = [
  ['Three islands', ['##...', '##...', '..#..', '...##'], 3],
  ['No rows', [], 0],
  ['A row with no cells', [''], 0],
  ['A single land cell', ['#'], 1],
  ['A single water cell', ['.'], 0],
  ['All water', ['...', '...'], 0],
  ['All land', ['###', '###'], 1],
  ['Corners do not connect', ['#.', '.#'], 2],
  ['Corners do not connect, the other way', ['.#', '#.'], 2],
  ['A checkerboard', ['#.#', '.#.', '#.#'], 5],
  ['An island shaped like a U', ['#.#', '#.#', '###'], 1],
  ['An island shaped like an upside-down U', ['###', '#.#', '#.#'], 1],
  ['A lake with an island in it', ['#####', '#...#', '#.#.#', '#...#', '#####'], 2],
  ['A single row', ['##.#..###'], 3],
  ['A single column', ['#', '.', '#', '#'], 2],
  ['No wrapping from one edge to the other', ['#..#', '....', '#..#'], 4],
];

export default [
  ...rows.map(([name, grid, expected]) => callCase(name, [grid], expected)),
  callCase('Does not change the input', [['##...', '##...', '..#..', '...##']], 3, { keepsInputs: true }),
  callCase('Large map of big square islands', () => [map(BLOCK_SIDE, (r, c) => r % BLOCK_PERIOD !== BLOCK_PERIOD - 1 && c % BLOCK_PERIOD !== BLOCK_PERIOD - 1)], 64, {
    budgetMs: SCALE_BUDGET_MS,
  }),
  callCase('Large map with 125,000 islands', () => [map(BOARD_SIDE, (r, c) => (r + c) % 2 === 0)], 125_000, { budgetMs: SCALE_BUDGET_MS }),
] satisfies Case[];
