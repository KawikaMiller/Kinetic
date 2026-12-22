import type { Case } from '../types.ts';
import { callCase, scenario, throwsCase, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

type Links = [number, number][];
type Solve = (n: number, links: Links) => number[][];

const CHAINS = 100;
const CHAIN_LENGTH = 2_000;
const STAR_SIZE = 100_000;

/** Order doesn't matter, so sort the members and then the groups before comparing. */
function normalize(value: unknown): unknown {
  if (!Array.isArray(value) || !value.every(Array.isArray)) return value;
  return (value as number[][]).map((group) => [...group].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
}

const rows: [string, number, Links, number[][]][] = [
  ['Two groups', 5, [[0, 1], [1, 2], [3, 4]], [[0, 1, 2], [3, 4]]],
  ['No computers', 0, [], []],
  ['A single computer', 1, [], [[0]]],
  ['No links', 3, [], [[0], [1], [2]]],
  ['A computer linked to itself', 2, [[1, 1]], [[0], [1]]],
  ['Repeated links in both directions', 3, [[0, 1], [1, 0], [0, 1]], [[0, 1], [2]]],
  ['A loop of cables', 4, [[0, 1], [1, 2], [2, 0]], [[0, 1, 2], [3]]],
  ['A later link joins two groups', 6, [[0, 1], [2, 3], [4, 5], [1, 2]], [[0, 1, 2, 3], [4, 5]]],
  ['Neighbouring numbers in different groups', 5, [[4, 0], [3, 4], [2, 1]], [[0, 3, 4], [1, 2]]],
];

export default [
  ...rows.map(([name, n, links, expected]) => callCase(name, [n, links], expected, { normalize })),
  callCase('Does not change the input', [4, [[3, 2], [1, 0], [2, 0]]], [[0, 1, 2, 3]], { normalize, keepsInputs: true }),
  throwsCase('A negative number of computers throws', [-1, []]),
  throwsCase('A computer number that is too high throws', [3, [[0, 3]]]),
  throwsCase('A negative computer number throws', [3, [[-1, 0]]]),
  scenario('Large: 100 long chains', (subject, t) => {
    const links: Links = [];
    for (let start = 0; start < CHAINS * CHAIN_LENGTH; start += CHAIN_LENGTH) {
      for (let i = CHAIN_LENGTH - 1; i > 0; i--) links.push([start + i, start + i - 1]);
    }
    const groups = withinBudget(SCALE_BUDGET_MS, () => (subject as Solve)(CHAINS * CHAIN_LENGTH, links));
    const sorted = normalize(groups) as number[][];
    t.equal(sorted.length, CHAINS, 'number of groups');
    t.ok(
      sorted.every((group, g) => group.length === CHAIN_LENGTH && group.every((v, i) => v === g * CHAIN_LENGTH + i)),
      'each group should be exactly one chain',
    );
  }),
  scenario('Large: everyone plugged into one computer', (subject, t) => {
    const links: Links = Array.from({ length: STAR_SIZE - 1 }, (_, i) => [i, STAR_SIZE - 1]);
    const groups = withinBudget(SCALE_BUDGET_MS, () => (subject as Solve)(STAR_SIZE, links));
    const sorted = normalize(groups) as number[][];
    t.equal(sorted.length, 1, 'number of groups');
    t.equal(sorted[0].length, STAR_SIZE, 'size of the group');
    t.ok(sorted[0].every((v, i) => v === i), 'the group should hold every computer once');
  }),
] satisfies Case[];
