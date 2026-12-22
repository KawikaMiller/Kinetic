import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { treeFrom, type TreeNode } from '../runner/structures.ts';

const CHAIN = 5_000;
const LEVELS = 15;
const FILLED = 2 ** LEVELS - 1;

function chain(length: number, side: 'left' | 'right'): TreeNode | null {
  let root: TreeNode | null = null;
  for (let depth = length - 1; depth >= 0; depth--) {
    const node: TreeNode = { val: depth, left: null, right: null };
    node[side] = root;
    root = node;
  }
  return root;
}

const tree = (name: string, levels: (number | null)[], expected: number[][]) =>
  callCase(name, [treeFrom(levels)], expected, { keepsInputs: true });

const oneNodePerLevel = () => Array.from({ length: CHAIN }, (_, i) => [i]);

export default [
  tree('Basic', [3, 9, 20, null, null, 15, 7], [[3], [9, 20], [15, 7]]),
  tree('Empty tree', [], []),
  tree('Only a root', [1], [[1]]),
  tree('Full tree of three levels', [1, 2, 3, 4, 5, 6, 7], [[1], [2, 3], [4, 5, 6, 7]]),
  tree('Cousins share a level', [1, 2, 3, null, 4, 5], [[1], [2, 3], [4, 5]]),
  tree('Gaps inside a level', [1, 2, 3, 4, null, null, 5], [[1], [2, 3], [4, 5]]),
  tree('One side much deeper than the other', [1, 2, 3, 4, null, null, null, 5], [[1], [2, 3], [4], [5]]),
  tree('Order is by position, not by value', [5, 9, 1, 8, 2, 7, 3], [[5], [9, 1], [8, 2, 7, 3]]),
  tree('Duplicate values', [2, 2, 2, 2, null, 2], [[2], [2, 2], [2, 2]]),
  tree('Zero and negative values', [0, -1, -2, null, -3], [[0], [-1, -2], [-3]]),
  callCase('Chain of right children', () => [chain(CHAIN, 'right')], oneNodePerLevel, { budgetMs: SCALE_BUDGET_MS }),
  callCase('Chain of left children', () => [chain(CHAIN, 'left')], oneNodePerLevel, { budgetMs: SCALE_BUDGET_MS }),
  callCase(
    'Large, evenly filled tree',
    () => [treeFrom(Array.from({ length: FILLED }, (_, i) => i + 1))],
    // Numbered top to bottom, so level d holds 2^d .. 2^(d+1) - 1.
    () => Array.from({ length: LEVELS }, (_, d) => Array.from({ length: 2 ** d }, (_, i) => 2 ** d + i)),
    { budgetMs: SCALE_BUDGET_MS },
  ),
] satisfies Case[];
