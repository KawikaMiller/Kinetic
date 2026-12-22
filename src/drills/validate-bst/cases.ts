import type { Case } from '../types.ts';
import { callCase, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { treeFrom, type TreeNode } from '../runner/structures.ts';

const MIN = -2_147_483_648;
const MAX = 2_147_483_647;
const CHAIN = 5_000;
const LARGE = 200_000;

function chain(length: number, side: 'left' | 'right', valueAt: (depth: number) => number): TreeNode | null {
  let root: TreeNode | null = null;
  for (let depth = length - 1; depth >= 0; depth--) {
    const node: TreeNode = { val: valueAt(depth), left: null, right: null };
    node[side] = root;
    root = node;
  }
  return root;
}

/** An evenly filled search tree holding the whole numbers from `low` to `high`. */
function evenTree(low: number, high: number): TreeNode | null {
  if (low > high) return null;
  const val = Math.floor((low + high) / 2);
  return { val, left: evenTree(low, val - 1), right: evenTree(val + 1, high) };
}

const tree = (name: string, levels: (number | null)[], valid: boolean) =>
  callCase(name, [treeFrom(levels)], valid, { keepsInputs: true });

const scale = { budgetMs: SCALE_BUDGET_MS };

export default [
  tree('Basic valid tree', [2, 1, 3], true),
  tree('Empty tree', [], true),
  tree('Only a root', [1], true),
  tree('Valid tree of three levels', [10, 5, 15, 3, 7, 12, 20], true),
  tree('Valid tree with gaps', [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], true),
  tree('Negative values', [-10, -20, -5, -30, -15], true),
  tree('Left child larger than its parent', [5, 6, 7], false),
  tree('Right child smaller than its parent', [5, 3, 4], false),
  tree('A right child that is too small, with its own children', [5, 1, 4, null, null, 3, 6], false),
  tree('Deep on the right, smaller than the root', [5, 4, 6, null, null, 3, 7], false),
  tree('Deep on the left, larger than the root', [10, 5, 15, null, 12], false),
  tree('Three levels down, past a grandparent', [20, 10, 30, 5, 15, null, null, null, null, 12, 25], false),
  tree('Duplicate on the left', [2, 2, 3], false),
  tree('Duplicate on the right', [2, 1, 2], false),
  tree('Duplicate far below its twin', [5, 3, 8, null, 5], false),
  tree('Only the smallest 32-bit value', [MIN], true),
  tree('Only the largest 32-bit value', [MAX], true),
  tree('Both extremes around zero', [0, MIN, MAX], true),
  tree('Smallest value below the largest', [MAX, MIN], true),
  tree('Smallest value twice', [MIN, MIN], false),
  tree('Largest value twice', [MAX, null, MAX], false),
  tree('Largest value on the wrong side', [0, MAX], false),
  tree('Smallest value on the wrong side', [0, null, MIN], false),
  callCase('Chain rising to the right', () => [chain(CHAIN, 'right', (d) => d)], true, scale),
  callCase('Chain falling to the left', () => [chain(CHAIN, 'left', (d) => -d)], true, scale),
  callCase(
    'Chain broken only at the very bottom',
    () => [chain(CHAIN, 'right', (d) => (d === CHAIN - 1 ? 0 : d))],
    false,
    scale,
  ),
  callCase('Large valid tree', () => [evenTree(1, LARGE)], true, scale),
  callCase(
    'Large tree with one wrong value',
    () => {
      const root = evenTree(1, LARGE)!;
      // The largest value of the left half is made bigger than the root.
      let node = root.left!;
      while (node.right) node = node.right;
      node.val = LARGE;
      return [root];
    },
    false,
    scale,
  ),
] satisfies Case[];
