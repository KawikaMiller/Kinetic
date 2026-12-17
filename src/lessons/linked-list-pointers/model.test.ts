import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../core/random';
import { captionText } from '../../core/testing/captions';
import {
  DELETE_CODE, DELETE_HEAD_CODE, DELETE_HEAD_LINE, DELETE_LINE, INSERT_CODE, INSERT_LINE, INSERT_WRONG_CODE, MERGE_CODE, MERGE_LINE, NTH_CODE, NTH_LINE, REVERSE_CODE,
  REVERSE_LINE, REVERSE_WRONG_CODE,
} from './code';
import { deleteFrames, deleteHeadFrames, insertFrames, mergeFrames, nthFrames, reverseFrames } from './frames';
import {
  MAX_LIST, NEW_VALUE, randomSorted, randomValues, readChain, traceDeleteAfter, traceDeleteHead, traceInsert, traceMerge, traceRemoveNth, traceReverse, type Step,
} from './model';

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
const lengths = Array.from({ length: MAX_LIST + 1 }, (_, i) => i);
const last = (steps: Step[]) => steps[steps.length - 1];
const ids = (step: Step) => step.nodes.map((n) => n.id).sort();

/** Following next from `start` in the final state, as plain values. */
const values = (step: Step, start: string | null | undefined) => readChain(step.nodes, start).values;

describe('code panel line numbers', () => {
  const has = (code: readonly string[], line: number, text: string) => expect(code[line]).toContain(text);

  it('every traced line is the line it claims to be', () => {
    has(REVERSE_CODE, REVERSE_LINE.prev, 'prev = null');
    has(REVERSE_CODE, REVERSE_LINE.curr, 'curr = head');
    has(REVERSE_CODE, REVERSE_LINE.check, 'while (curr != null)');
    has(REVERSE_CODE, REVERSE_LINE.first, 'next = curr.next');
    has(REVERSE_CODE, REVERSE_LINE.second, 'curr.next = prev');
    has(REVERSE_CODE, REVERSE_LINE.prevStep, 'prev = curr');
    has(REVERSE_CODE, REVERSE_LINE.currStep, 'curr = next');
    has(REVERSE_CODE, REVERSE_LINE.ret, 'return prev');
    has(REVERSE_WRONG_CODE, REVERSE_LINE.first, 'curr.next = prev');
    has(REVERSE_WRONG_CODE, REVERSE_LINE.second, 'next = curr.next');
    has(INSERT_CODE, INSERT_LINE.create, 'new Node');
    has(INSERT_CODE, INSERT_LINE.first, 'newNode.next = node.next');
    has(INSERT_CODE, INSERT_LINE.second, 'node.next = newNode');
    has(INSERT_WRONG_CODE, INSERT_LINE.first, 'node.next = newNode');
    has(INSERT_WRONG_CODE, INSERT_LINE.second, 'newNode.next = node.next');
    has(DELETE_CODE, DELETE_LINE.skip, 'node.next = node.next.next');
    has(DELETE_HEAD_CODE, DELETE_HEAD_LINE.move, 'head = head.next');
    has(MERGE_CODE, MERGE_LINE.dummy, 'new Node');
    has(MERGE_CODE, MERGE_LINE.tail, 'tail = dummy');
    has(MERGE_CODE, MERGE_LINE.check, 'while');
    has(MERGE_CODE, MERGE_LINE.compare, 'a.val <= b.val');
    has(MERGE_CODE, MERGE_LINE.attachA, 'tail.next = a');
    has(MERGE_CODE, MERGE_LINE.advanceA, 'a = a.next');
    has(MERGE_CODE, MERGE_LINE.attachB, 'tail.next = b');
    has(MERGE_CODE, MERGE_LINE.advanceB, 'b = b.next');
    has(MERGE_CODE, MERGE_LINE.tailStep, 'tail = tail.next');
    has(MERGE_CODE, MERGE_LINE.rest, 'a ?? b');
    has(MERGE_CODE, MERGE_LINE.ret, 'return dummy.next');
    has(NTH_CODE, NTH_LINE.dummy, 'new Node');
    has(NTH_CODE, NTH_LINE.fast, 'fast = dummy');
    has(NTH_CODE, NTH_LINE.slow, 'slow = dummy');
    has(NTH_CODE, NTH_LINE.gap, 'fast = fast.next');
    has(NTH_CODE, NTH_LINE.check, 'fast.next != null');
    has(NTH_CODE, NTH_LINE.fastStep, 'fast = fast.next');
    has(NTH_CODE, NTH_LINE.slowStep, 'slow = slow.next');
    has(NTH_CODE, NTH_LINE.unlink, 'slow.next = slow.next.next');
    has(NTH_CODE, NTH_LINE.ret, 'return dummy.next');
  });
});

describe('reverse', () => {
  it('right order reverses every list, losing and duplicating nothing (all lengths, many value sets)', () => {
    for (const n of lengths) {
      for (const seed of SEEDS) {
        const vals = randomValues(n, seed);
        const steps = traceReverse(vals, 'right');
        const end = last(steps);
        expect(values(end, end.vars.result)).toEqual([...vals].reverse());
        expect(readChain(end.nodes, end.vars.result).looped).toBe(false);
        expect(end.orphans).toEqual([]);
        for (const s of steps) {
          expect(s.orphans).toEqual([]);
          expect(ids(s)).toEqual(ids(steps[0]));
        }
      }
    }
  });

  it('wrong order loses exactly every node after the first, at the very step the arrow is overwritten', () => {
    for (const n of lengths) {
      const vals = randomValues(n, n + 7);
      const steps = traceReverse(vals, 'wrong');
      const expectedLost = vals.slice(1).map((_, i) => `n${i + 1}`);
      const flip = steps.find((s) => s.event === 'flip-first');
      const end = last(steps);
      if (n === 0) {
        expect(flip).toBeUndefined();
        expect(end.orphans).toEqual([]);
        continue;
      }
      expect(flip!.orphans).toEqual(expectedLost);
      expect([...end.orphans].sort()).toEqual([...expectedLost].sort());
      expect(values(end, end.vars.result)).toEqual([vals[0]]);
      expect(steps.filter((s) => s.event === 'flip-first')).toHaveLength(1);
    }
  });

  it('wrong order with three nodes orphans exactly n1 and n2', () => {
    const end = last(traceReverse([5, 6, 7], 'wrong'));
    expect(end.orphans).toEqual(['n1', 'n2']);
  });

  it('frame count is 4n + 5 and always bounded', () => {
    for (const n of lengths) {
      for (const order of ['right', 'wrong'] as const) {
        const count = traceReverse(randomValues(n, 3), order).length;
        expect(count).toBeLessThanOrEqual(4 * MAX_LIST + 5);
      }
      expect(traceReverse(randomValues(n, 3), 'right')).toHaveLength(4 * n + 5);
    }
  });
});

describe('splice', () => {
  const base = [10, 20, 30, 40];

  it('insert after any position gives the list with the new value in place, for every position', () => {
    for (let after = 0; after < base.length; after++) {
      const end = last(traceInsert(base, after, 'right'));
      expect(values(end, 'n0')).toEqual([...base.slice(0, after + 1), NEW_VALUE, ...base.slice(after + 1)]);
      expect(end.orphans).toEqual([]);
      for (const s of traceInsert(base, after, 'right')) expect(s.orphans).toEqual([]);
    }
  });

  it('insert in the wrong order orphans everything after the node and makes the new node point at itself', () => {
    for (let after = 0; after < base.length; after++) {
      const end = last(traceInsert(base, after, 'wrong'));
      const lost = base.slice(after + 1).map((_, i) => `n${after + 1 + i}`);
      expect(end.orphans).toEqual(lost);
      expect(end.nodes.find((n) => n.id === 'x')!.next).toBe('x');
      expect(readChain(end.nodes, 'n0').looped).toBe(true);
    }
  });

  it('delete after any node removes exactly that value and leaves exactly it as garbage', () => {
    for (let after = 0; after < base.length - 1; after++) {
      const steps = traceDeleteAfter(base, after);
      const end = last(steps);
      expect(values(end, 'n0')).toEqual(base.filter((_, i) => i !== after + 1));
      expect(end.orphans).toEqual([`n${after + 1}`]);
      expect(steps[0].orphans).toEqual([]);
      expect(steps).toHaveLength(3);
    }
  });

  it('delete the head moves the head variable and orphans the old head', () => {
    const steps = traceDeleteHead(base);
    const end = last(steps);
    expect(values(end, end.vars.head)).toEqual(base.slice(1));
    expect(end.orphans).toEqual(['n0']);
    const single = last(traceDeleteHead([9]));
    expect(single.vars.head).toBeNull();
    expect(single.orphans).toEqual(['n0']);
  });
});

describe('merge', () => {
  const reference = (a: number[], b: number[]) => [...a, ...b].sort((x, y) => x - y);
  const cases = (() => {
    const rnd = mulberry32(2024);
    return Array.from({ length: 120 }, () => ({
      a: randomSorted(Math.floor(rnd() * 4), rnd),
      b: randomSorted(Math.floor(rnd() * 4), rnd),
    }));
  })();

  it('matches a sort of the concatenation, including empty and one-node lists and ties', () => {
    expect(cases.some((c) => c.a.length === 0)).toBe(true);
    expect(cases.some((c) => c.b.length === 0)).toBe(true);
    expect(cases.some((c) => c.a.length === 1)).toBe(true);
    for (const { a, b } of cases) {
      const end = last(traceMerge(a, b));
      expect(values(end, end.vars.result)).toEqual(reference(a, b));
      expect(readChain(end.nodes, end.vars.result).looped).toBe(false);
    }
  });

  it('never loses or duplicates a node, and never places two nodes on one spot', () => {
    for (const { a, b } of cases) {
      const steps = traceMerge(a, b);
      for (const s of steps) {
        expect(s.orphans).toEqual([]);
        const spots = s.nodes.map((n) => `${n.row}:${n.col}`);
        expect(new Set(spots).size).toBe(spots.length);
      }
      const end = last(steps);
      expect(end.nodes.filter((n) => n.role !== 'dummy')).toHaveLength(a.length + b.length);
      const placed = readChain(end.nodes, 'd').values.slice(1);
      expect(placed).toHaveLength(a.length + b.length);
    }
  });

  it('is stable: on a tie the node from a comes first', () => {
    const end = last(traceMerge([2, 4], [2, 5]));
    const order = [];
    for (let at = end.nodes.find((n) => n.id === 'd')!.next; at; at = end.nodes.find((n) => n.id === at)!.next) order.push(at);
    expect(order).toEqual(['a0', 'b0', 'a1', 'b1']);
  });

  it('frames stay bounded: at most 4 per node plus 6', () => {
    for (const { a, b } of cases) expect(traceMerge(a, b).length).toBeLessThanOrEqual(4 * (a.length + b.length) + 6);
  });
});

describe('remove the n-th node from the end', () => {
  it('matches removing index length - n, for every length and every n (head and tail included)', () => {
    for (const len of [1, 2, 3, 4, 5, 6]) {
      for (const seed of SEEDS.slice(0, 6)) {
        const vals = randomValues(len, seed);
        for (let n = 1; n <= len; n++) {
          const steps = traceRemoveNth(vals, n);
          const end = last(steps);
          const expected = vals.filter((_, i) => i !== len - n);
          expect(values(end, end.vars.result)).toEqual(expected);
          expect(end.orphans).toEqual([`n${len - n}`]);
          expect(steps.slice(0, -2).every((s) => s.orphans.length === 0)).toBe(true);
          expect(steps.length).toBeLessThanOrEqual(3 * len + 8);
        }
      }
    }
  });

  it('keeps fast exactly n ahead of slow once the walk starts, in one pass over the list', () => {
    const vals = randomValues(6, 9);
    for (let n = 1; n <= 6; n++) {
      const steps = traceRemoveNth(vals, n);
      const col = (s: Step, name: string) => s.nodes.find((x) => x.id === s.vars[name])!.col;
      const walkSlow = steps.filter((s) => s.event === 'walk-slow' || s.event === 'stop');
      for (const s of walkSlow) expect(col(s, 'fast') - col(s, 'slow')).toBe(n);
      // fast visits each node once: n set-up steps plus (len - n) walking steps = len steps in all
      expect(steps.filter((s) => s.event === 'gap' || s.event === 'walk-fast')).toHaveLength(6);
    }
  });

  it('removing the head leaves slow on the dummy', () => {
    const end = last(traceRemoveNth([4, 5, 6], 3));
    expect(values(end, end.vars.result)).toEqual([5, 6]);
    const stop = traceRemoveNth([4, 5, 6], 3).find((s) => s.event === 'stop')!;
    expect(stop.vars.slow).toBe('d');
  });
});

describe('captions', () => {
  it('every frame of every mode has a caption with no glued sentences', () => {
    const all = [
      ...lengths.flatMap((n) => (['right', 'wrong'] as const).flatMap((o) => reverseFrames(randomValues(n, 2), o))),
      ...[0, 1, 2, 3].flatMap((a) => (['right', 'wrong'] as const).flatMap((o) => insertFrames([1, 2, 3, 4], a, o))),
      ...[0, 1, 2].flatMap((a) => deleteFrames([1, 2, 3, 4], a)),
      ...deleteHeadFrames([1, 2]),
      ...deleteHeadFrames([1]),
      ...mergeFrames([1, 4], [2, 3]),
      ...mergeFrames([], [2, 3]),
      ...mergeFrames([], []),
      ...[1, 2, 3, 4, 5].flatMap((n) => nthFrames([1, 2, 3, 4, 5], n)),
    ];
    for (const f of all) expect(captionText(f.say, { strict: true }).length).toBeGreaterThan(10);
  });
});
