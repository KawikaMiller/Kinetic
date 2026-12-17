import { mulberry32, randInt, shuffle, type Rnd } from '../../core/random';
import { DELETE_HEAD_LINE, DELETE_LINE, INSERT_LINE, MERGE_LINE, NTH_LINE, REVERSE_LINE } from './code';

/**
 * Pure logic for the pointer-surgery lesson. Each trace* function runs the real algorithm on a small
 * list model and records a Step after every line the code panel highlights. Captions live in frames.tsx;
 * this file only says what happened.
 */

export type NodeId = string;
export type Order = 'right' | 'wrong';

export interface ListNode {
  id: NodeId;
  value: number;
  next: NodeId | null;
  /** Where the box is drawn: row, and column (fractions allowed, e.g. a node tucked between two). */
  row: number;
  col: number;
  role?: 'dummy' | 'new';
}

/** Named pointer variables. `undefined` means not declared yet (or out of scope). */
export type Vars = Record<string, NodeId | null | undefined>;

export type StepEvent =
  | 'start'
  // reverse
  | 'init-prev' | 'init-curr' | 'save-next' | 'flip' | 'advance-prev' | 'advance-curr' | 'flip-first' | 'save-late' | 'loop-end' | 'return'
  // insert
  | 'create' | 'link-new' | 'link-list' | 'link-list-first' | 'link-new-late'
  // delete
  | 'skip' | 'garbage' | 'head-move' | 'head-special'
  // merge
  | 'dummy' | 'tail' | 'compare' | 'attach-a' | 'attach-b' | 'advance-a' | 'advance-b' | 'tail-step' | 'attach-rest'
  // remove n-th
  | 'fast-init' | 'slow-init' | 'gap' | 'walk-fast' | 'walk-slow' | 'stop' | 'unlink';

export interface Step {
  /** The code line to highlight (0-based). */
  line: number;
  event: StepEvent;
  nodes: ListNode[];
  vars: Vars;
  /** Nodes no root variable can reach any more: lost, or garbage after a deliberate unlink. */
  orphans: NodeId[];
  /** The node whose `next` arrow was just assigned, if any. */
  touched: NodeId | null;
}

export const MAX_LIST = 6;
const VALUE_POOL = 60;
const SORTED_POOL = 12;
export const NEW_VALUE = 42;

/** A chain of nodes laid out left to right on one row, linked in order. */
export function chain(values: readonly number[], prefix: string, row: number, colOffset = 0): ListNode[] {
  return values.map((value, i) => ({
    id: `${prefix}${i}`,
    value,
    next: i + 1 < values.length ? `${prefix}${i + 1}` : null,
    row,
    col: colOffset + i,
  }));
}

/** Everything reachable by following `next` from the start ids. Safe on cycles. */
export function reachable(nodes: readonly ListNode[], startIds: readonly (NodeId | null | undefined)[]): Set<NodeId> {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<NodeId>();
  for (const start of startIds) {
    let at = start ?? null;
    while (at !== null && !seen.has(at)) {
      seen.add(at);
      at = byId.get(at)?.next ?? null;
    }
  }
  return seen;
}

/** The values along a chain, and whether the walk ran into a node it had already seen (a loop). */
export function readChain(nodes: readonly ListNode[], startId: NodeId | null | undefined): { values: number[]; looped: boolean } {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<NodeId>();
  const values: number[] = [];
  let at = startId ?? null;
  while (at !== null) {
    if (seen.has(at)) return { values, looped: true };
    seen.add(at);
    const node = byId.get(at);
    if (!node) break;
    values.push(node.value);
    at = node.next;
  }
  return { values, looped: false };
}

/** Records a Step after each snap(), working on a mutable copy of the nodes. */
class Tracer {
  readonly steps: Step[] = [];
  vars: Vars = {};
  private readonly nodes = new Map<NodeId, ListNode>();
  private readonly roots: readonly string[];

  /** `roots` names the variables that keep a node alive: whatever they can't reach is an orphan. */
  constructor(nodes: readonly ListNode[], roots: readonly string[]) {
    this.roots = roots;
    nodes.forEach((n) => this.nodes.set(n.id, { ...n }));
  }

  node(id: NodeId | null | undefined): ListNode {
    const n = id == null ? undefined : this.nodes.get(id);
    if (!n) throw new Error(`no node ${String(id)}`);
    return n;
  }

  /** The id a pointer variable holds. A declared variable is never undefined when used. */
  at(name: string): NodeId | null {
    return this.vars[name] ?? null;
  }

  nextOf(id: NodeId | null | undefined): NodeId | null {
    return this.node(id).next;
  }

  add(node: ListNode) {
    this.nodes.set(node.id, { ...node });
  }

  link(from: NodeId | null | undefined, to: NodeId | null) {
    this.node(from).next = to;
  }

  place(id: NodeId, row: number, col: number) {
    Object.assign(this.node(id), { row, col });
  }

  snap(line: number, event: StepEvent, touched: NodeId | null = null) {
    const nodes = [...this.nodes.values()].map((n) => ({ ...n }));
    const held = reachable(nodes, this.roots.map((name) => this.vars[name]));
    const orphans = nodes.filter((n) => n.role !== 'dummy' && !held.has(n.id)).map((n) => n.id);
    this.steps.push({ line, event, nodes, vars: { ...this.vars }, orphans, touched });
  }
}

/** Reverse in place. 'wrong' flips the arrow before saving `next`, so the rest of the list is lost. */
export function traceReverse(values: readonly number[], order: Order): Step[] {
  const t = new Tracer(chain(values, 'n', 0), ['head', 'prev', 'curr', 'next', 'result']);
  const L = REVERSE_LINE;
  t.vars = { head: values.length ? 'n0' : null };
  t.snap(0, 'start');
  t.vars.prev = null;
  t.snap(L.prev, 'init-prev');
  t.vars.curr = t.vars.head;
  t.snap(L.curr, 'init-curr');
  while (t.at('curr') !== null) {
    const curr = t.at('curr')!;
    t.vars.next = undefined;
    if (order === 'right') {
      t.vars.next = t.nextOf(curr);
      t.snap(L.first, 'save-next');
      t.link(curr, t.at('prev'));
      t.snap(L.second, 'flip', curr);
    } else {
      t.link(curr, t.at('prev'));
      t.snap(L.first, 'flip-first', curr);
      t.vars.next = t.nextOf(curr);
      t.snap(L.second, 'save-late');
    }
    t.vars.prev = curr;
    t.snap(L.prevStep, 'advance-prev');
    t.vars.curr = t.vars.next;
    t.snap(L.currStep, 'advance-curr');
  }
  t.snap(L.check, 'loop-end');
  t.vars = { result: t.vars.prev };
  t.snap(L.ret, 'return');
  return t.steps;
}

/** Insert a new node after node number `after` (0-based). 'wrong' links the list to it first. */
export function traceInsert(values: readonly number[], after: number, order: Order): Step[] {
  const t = new Tracer(chain(values, 'n', 0), ['head', 'node', 'newNode']);
  const L = INSERT_LINE;
  t.vars = { head: 'n0', node: `n${after}` };
  t.snap(0, 'start');
  t.add({ id: 'x', value: NEW_VALUE, next: null, row: 1, col: after + 0.5, role: 'new' });
  t.vars.newNode = 'x';
  t.snap(L.create, 'create');
  if (order === 'right') {
    t.link('x', t.nextOf(t.at('node')));
    t.snap(L.first, 'link-new', 'x');
    t.link(t.at('node'), 'x');
    t.snap(L.second, 'link-list', t.at('node'));
  } else {
    t.link(t.at('node'), 'x');
    t.snap(L.first, 'link-list-first', t.at('node'));
    t.link('x', t.nextOf(t.at('node')));
    t.snap(L.second, 'link-new-late', 'x');
  }
  return t.steps;
}

/** Delete the node after node number `after`: one assignment skips it. */
export function traceDeleteAfter(values: readonly number[], after: number): Step[] {
  const t = new Tracer(chain(values, 'n', 0), ['head', 'node']);
  t.vars = { head: 'n0', node: `n${after}` };
  t.snap(0, 'start');
  t.link(t.at('node'), t.nextOf(t.nextOf(t.at('node'))));
  t.snap(DELETE_LINE.skip, 'skip', t.at('node'));
  t.snap(DELETE_LINE.skip + 1, 'garbage');
  return t.steps;
}

/** Delete the head: the head pointer itself moves, because no node comes before it. */
export function traceDeleteHead(values: readonly number[]): Step[] {
  const t = new Tracer(chain(values, 'n', 0), ['head']);
  t.vars = { head: 'n0' };
  t.snap(0, 'start');
  t.vars.head = t.nextOf('n0');
  t.snap(DELETE_HEAD_LINE.move, 'head-move');
  t.snap(DELETE_HEAD_LINE.move, 'head-special');
  return t.steps;
}

/** Merge two sorted lists by relinking their own nodes behind a dummy head. Ties take from `a`. */
export function traceMerge(a: readonly number[], b: readonly number[]): Step[] {
  const t = new Tracer([...chain(a, 'a', 0), ...chain(b, 'b', 1)], ['a', 'b', 'dummy', 'tail', 'result']);
  const L = MERGE_LINE;
  t.vars = { a: a.length ? 'a0' : null, b: b.length ? 'b0' : null };
  t.snap(0, 'start');
  t.add({ id: 'd', value: 0, next: null, row: 2, col: 0, role: 'dummy' });
  t.vars.dummy = 'd';
  t.snap(L.dummy, 'dummy');
  t.vars.tail = 'd';
  t.snap(L.tail, 'tail');
  let placed = 0;
  while (t.at('a') !== null && t.at('b') !== null) {
    t.snap(L.check, 'compare');
    const takeA = t.node(t.at('a')).value <= t.node(t.at('b')).value;
    const side = takeA ? 'a' : 'b';
    const pick = t.at(side)!;
    t.link(t.at('tail'), pick);
    t.place(pick, 2, (placed += 1));
    t.snap(takeA ? L.attachA : L.attachB, takeA ? 'attach-a' : 'attach-b', t.at('tail'));
    t.vars[side] = t.nextOf(pick);
    t.snap(takeA ? L.advanceA : L.advanceB, takeA ? 'advance-a' : 'advance-b');
    t.vars.tail = pick;
    t.snap(L.tailStep, 'tail-step');
  }
  t.snap(L.check, 'loop-end');
  const rest = t.at('a') ?? t.at('b');
  t.link(t.at('tail'), rest);
  for (let at = rest; at !== null; at = t.nextOf(at)) t.place(at, 2, (placed += 1));
  t.snap(L.rest, 'attach-rest', t.at('tail'));
  t.vars = { result: t.nextOf('d') };
  t.snap(L.ret, 'return');
  return t.steps;
}

/** Remove the n-th node from the end (1 = the last) in one pass: fast runs n ahead, then both walk. */
export function traceRemoveNth(values: readonly number[], n: number): Step[] {
  const dummy: ListNode = { id: 'd', value: 0, next: values.length ? 'n0' : null, row: 0, col: 0, role: 'dummy' };
  const t = new Tracer([dummy, ...chain(values, 'n', 0, 1)], ['dummy', 'result']);
  const L = NTH_LINE;
  t.vars = { dummy: 'd' };
  t.snap(L.dummy, 'dummy');
  t.vars.fast = 'd';
  t.snap(L.fast, 'fast-init');
  t.vars.slow = 'd';
  t.snap(L.slow, 'slow-init');
  for (let i = 0; i < n; i++) {
    t.vars.fast = t.nextOf(t.at('fast'));
    t.snap(L.gap, 'gap');
  }
  while (t.nextOf(t.at('fast')) !== null) {
    t.vars.fast = t.nextOf(t.at('fast'));
    t.snap(L.fastStep, 'walk-fast');
    t.vars.slow = t.nextOf(t.at('slow'));
    t.snap(L.slowStep, 'walk-slow');
  }
  t.snap(L.check, 'stop');
  t.link(t.at('slow'), t.nextOf(t.nextOf(t.at('slow'))));
  t.snap(L.unlink, 'unlink', t.at('slow'));
  t.vars = { result: t.nextOf('d') };
  t.snap(L.ret, 'return');
  return t.steps;
}

/** The value a pointer variable points at in a step (null for a null pointer, undefined when unset). */
export function valueAt(step: Step, name: string): number | null | undefined {
  const id = step.vars[name];
  if (id === undefined) return undefined;
  return id === null ? null : (step.nodes.find((n) => n.id === id)?.value ?? null);
}

/** How many nodes apart two pointers are, along their row-0 chain (remove-nth's gap). */
export function columnGap(step: Step, ahead: string, behind: string): number {
  const col = (name: string) => step.nodes.find((n) => n.id === step.vars[name])?.col ?? 0;
  return col(ahead) - col(behind);
}

/** Distinct values 1-60 in random order, from a seed (the lesson's "new values" button bumps the seed). */
export function randomValues(count: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  return shuffle(Array.from({ length: VALUE_POOL }, (_, i) => i + 1), rnd).slice(0, count);
}

/** A sorted list of `count` values, ties allowed, so the merge sometimes has to break one. */
export function randomSorted(count: number, rnd: Rnd): number[] {
  return Array.from({ length: count }, () => randInt(1, SORTED_POOL, rnd)).sort((x, y) => x - y);
}
