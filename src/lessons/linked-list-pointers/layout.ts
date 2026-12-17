import type { ListNode } from './model';

/** Drawing constants, in SVG units. Node boxes are a value cell plus a narrower `next` cell. */
export const VAL_W = 38;
export const NEXT_W = 20;
export const BOX_W = VAL_W + NEXT_W;
export const BOX_H = 36;
export const PITCH_X = 78;
export const PITCH_Y = 130;
export const PAD_X = 22;
/** Room above row 0 for up to three stacked pointer tags. */
export const PAD_TOP = 66;
export const PAD_BOTTOM = 70;
export const TAG_H = 17;
export const TAG_GAP = 3;
export const NULL_STUB = 24;

const SWING = 40;
/** Cubic controls reach this far out; a straight link keeps them a third of the way along. */
const STRAIGHT_THIRD = 3;

export interface Pt {
  x: number;
  y: number;
}

/** Top-left corner of a node's box. */
export function nodeOrigin(n: Pick<ListNode, 'row' | 'col'>): Pt {
  return { x: PAD_X + n.col * PITCH_X, y: PAD_TOP + n.row * PITCH_Y };
}

/** Centre of the `next` cell, where every arrow leaves from. */
export const nextCellCentre = (o: Pt): Pt => ({ x: o.x + VAL_W + NEXT_W / 2, y: o.y + BOX_H / 2 });

export function diagramSize(nodes: readonly Pick<ListNode, 'row' | 'col'>[]): { width: number; height: number } {
  const cols = Math.max(1, ...nodes.map((n) => n.col + 1));
  const rows = Math.max(1, ...nodes.map((n) => n.row + 1));
  return { width: PAD_X * 2 + (cols - 1) * PITCH_X + BOX_W, height: PAD_TOP + (rows - 1) * PITCH_Y + BOX_H + PAD_BOTTOM };
}

export interface Arrow {
  /** Always "M x y C x y x y x y", so motion can tween one arrow into another. */
  d: string;
  /** For a null pointer: where the "null" label goes. */
  nullAt: Pt | null;
}

const cubic = (s: Pt, c1: Pt, c2: Pt, e: Pt) => `M ${s.x} ${s.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${e.x} ${e.y}`;

/** The arrow for `from.next`: to `to`, or a short stub with a null label when `to` is null. */
export function arrowFor(from: ListNode, to: ListNode | null): Arrow {
  const fo = nodeOrigin(from);
  const s = nextCellCentre(fo);
  if (to === null) {
    const e = { x: s.x, y: fo.y + BOX_H + NULL_STUB };
    const bottom = { x: s.x, y: fo.y + BOX_H };
    return { d: cubic(bottom, { x: s.x, y: bottom.y + 8 }, { x: e.x, y: e.y - 8 }, e), nullAt: { x: e.x, y: e.y + 13 } };
  }
  const to0 = nodeOrigin(to);
  const targetMid = to0.x + VAL_W / 2;
  const bottom = { x: s.x, y: fo.y + BOX_H };
  const top = { x: s.x, y: fo.y };
  if (from.id === to.id) {
    const e = { x: targetMid, y: fo.y + BOX_H };
    return { d: cubic(bottom, { x: s.x + 34, y: bottom.y + 46 }, { x: e.x - 34, y: e.y + 46 }, e), nullAt: null };
  }
  const sameRow = from.row === to.row;
  if (sameRow && to.col > from.col) {
    if (to.col - from.col <= 1) {
      const e = { x: to0.x, y: to0.y + BOX_H / 2 };
      const dx = (e.x - s.x) / STRAIGHT_THIRD;
      return { d: cubic(s, { x: s.x + dx, y: s.y }, { x: e.x - dx, y: e.y }, e), nullAt: null };
    }
    const e = { x: targetMid, y: to0.y };
    return { d: cubic(top, { x: top.x, y: top.y - SWING }, { x: e.x, y: e.y - SWING }, e), nullAt: null };
  }
  if (sameRow) {
    const e = { x: targetMid, y: to0.y + BOX_H };
    const depth = SWING + Math.min(30, (s.x - e.x) / 6);
    return { d: cubic(bottom, { x: bottom.x, y: bottom.y + depth }, { x: e.x, y: e.y + depth }, e), nullAt: null };
  }
  if (to.row > from.row) {
    const e = { x: targetMid, y: to0.y };
    return { d: cubic(bottom, { x: bottom.x, y: bottom.y + SWING }, { x: e.x, y: e.y - SWING }, e), nullAt: null };
  }
  const e = { x: targetMid, y: to0.y + BOX_H };
  return { d: cubic(top, { x: top.x, y: top.y - SWING }, { x: e.x, y: e.y + SWING }, e), nullAt: null };
}

/** Pointer tags stacked above a node, nearest the box first. */
export function tagPosition(node: Pick<ListNode, 'row' | 'col'>, stackIndex: number): Pt {
  const o = nodeOrigin(node);
  return { x: o.x + BOX_W / 2, y: o.y - TAG_GAP - TAG_H * (stackIndex + 1) - TAG_GAP * stackIndex };
}
