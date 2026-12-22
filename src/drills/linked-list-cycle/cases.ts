import type { Case } from '../types.ts';
import { scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { listFrom } from '../runner/structures.ts';

/** `cycleAt` is the index the tail links back to; leave it out for a list that ends. */
const cycleCase = (name: string, values: () => number[], cycleAt: number | undefined, label: string) =>
  scenario(name, (subject, t) => {
    const list = values();
    const head = listFrom(list, cycleAt);
    // Frozen, so the list cannot be marked or rewired.
    for (let node = head, i = 0; i < list.length && node; i++) {
      const next = node.next;
      Object.freeze(node);
      node = next;
    }
    const answer = withinBudget(SCALE_BUDGET_MS, () => (subject as (h: unknown) => boolean)(head));
    t.equal(answer, cycleAt !== undefined && list.length > 0);
  }, () => `${label}, ${cycleAt === undefined ? 'no cycle' : `tail links back to index ${cycleAt}`}`);

const small = (name: string, values: number[], cycleAt?: number) => cycleCase(name, () => values, cycleAt, `[${values.join(', ')}]`);

const LARGE = 200_000;
const large = (name: string, cycleAt?: number, length = LARGE) => cycleCase(name, () => Array.from({ length }, (_, i) => i), cycleAt, `${length} nodes`);

export default [
  small('Basic cycle', [3, 2, 0, -4], 1),
  small('Back to the head', [1, 2], 0),
  small('One node linked to itself', [1], 0),
  small('Last node linked to itself', [1, 2, 3], 2),
  small('Empty list', []),
  small('One node, no cycle', [1]),
  small('Several nodes, no cycle', [1, 2, 3, 4, 5]),
  small('Repeated values are not a cycle', [7, 7, 7, 7]),
  scenario('Every tail link, lengths 1 to 10', (subject, t) => {
    const has = subject as (h: unknown) => boolean;
    for (let length = 1; length <= 10; length++) {
      const values = Array.from({ length }, () => 0);
      t.equal(has(listFrom(values)), false, `${length} nodes, no cycle`);
      for (let at = 0; at < length; at++) t.equal(has(listFrom(values, at)), true, `${length} nodes, tail links to index ${at}`);
    }
  }),
  large('Very large, no cycle', undefined, 300_000),
  large('Large, cycle back to the head', 0),
  large('Large, short cycle at the end', LARGE - 2),
  large('Large, cycle from the middle', LARGE / 2),
] satisfies Case[];
