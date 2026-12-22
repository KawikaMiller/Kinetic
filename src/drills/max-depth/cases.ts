import type { Case } from '../types.ts';
import { callCase, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { treeFrom, type TreeNode } from '../runner/structures.ts';

const CHAIN = 5_000;
const SHORT_CHAIN = 27;
const SHORT_BUDGET_MS = 500;
const LEVELS = 15;

type Side = 'left' | 'right';

/** A tree of `length` nodes with one child each, on the side `sideAt` picks for each depth. */
function chain(length: number, sideAt: (depth: number) => Side): TreeNode | null {
  let root: TreeNode | null = null;
  for (let depth = length - 1; depth >= 0; depth--) {
    const node: TreeNode = { val: depth, left: null, right: null };
    node[sideAt(depth)] = root;
    root = node;
  }
  return root;
}

const tree = (name: string, levels: (number | null)[], depth: number) =>
  callCase(name, [treeFrom(levels)], depth, { keepsInputs: true });

/** A short chain with a tight allowance first, so runaway work is reported instead of hanging on the long one. */
const chainCase = (name: string, sideAt: (depth: number) => Side) =>
  scenario(name, (subject, t) => {
    const fn = subject as (root: TreeNode | null) => number;
    for (const [length, budget] of [
      [SHORT_CHAIN, SHORT_BUDGET_MS],
      [CHAIN, SCALE_BUDGET_MS],
    ]) {
      const root = chain(length, sideAt);
      t.equal(withinBudget(budget, () => fn(root)), length, `chain of ${length}`);
    }
  });

export default [
  tree('Basic', [3, 9, 20, null, null, 15, 7], 3),
  tree('Empty tree', [], 0),
  tree('Only a root', [1], 1),
  tree('Root with a right child only', [1, null, 2], 2),
  tree('Root with a left child only', [1, 2], 2),
  tree('Full tree of three levels', [1, 2, 3, 4, 5, 6, 7], 3),
  tree('Longest path is on the left', [1, 2, 3, 4, null, null, null, 5], 4),
  tree('Longest path is on the right', [1, 2, 3, null, null, null, 4, null, 5], 4),
  tree('Longest path turns both ways', [1, 2, 3, null, 4, null, null, 5], 4),
  tree('Equal values everywhere', [7, 7, 7, 7], 3),
  tree('Zero and negative values', [0, -1, -2, null, null, -3], 3),
  chainCase('Chain of right children', () => 'right'),
  chainCase('Chain of left children', () => 'left'),
  chainCase('Zigzag chain', (d) => (d % 2 === 0 ? 'left' : 'right')),
  callCase('Large, evenly filled tree', () => [treeFrom(Array.from({ length: 2 ** LEVELS - 1 }, (_, i) => i))], LEVELS, {
    budgetMs: SCALE_BUDGET_MS,
  }),
] satisfies Case[];
