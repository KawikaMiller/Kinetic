import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { treeFrom, type TreeNode } from '../runner/structures.ts';

const CHAIN = 5_000;
const LARGE = 200_000;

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
  callCase('Chain of right children', () => [chain(CHAIN, () => 'right')], CHAIN, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Chain of left children', () => [chain(CHAIN, () => 'left')], CHAIN, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Zigzag chain', () => [chain(CHAIN, (d) => (d % 2 === 0 ? 'left' : 'right'))], CHAIN, {
    budgetMs: SCALE_BUDGET_MS,
  }),
  callCase('Large, evenly filled tree', () => [treeFrom(Array.from({ length: LARGE }, (_, i) => i))], 18, {
    budgetMs: SCALE_BUDGET_MS,
  }),
] satisfies Case[];
