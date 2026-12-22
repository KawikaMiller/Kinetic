import type { ReactNode } from 'react';
import { joinList, plural } from '../../core/format';
import { createRecorder } from '../../core/recorder';
import type { Frame } from '../../core/types';
import { NAMES, span } from '../sweep-line/frames';
import { mergeIntervals, type Interval } from '../sweep-line/intervals';
import { insertSteps, scan, type Phase, type ScanOptions } from './model';

const hl = (v: ReactNode, tone = '') => <span className={`hl ${tone}`.trim()}>{v}</span>;
const spans = (list: readonly Interval[]) => joinList(list.map(span));
export const sameList = (a: readonly Interval[], b: readonly Interval[]) =>
  a.length === b.length && a.every((x, i) => x.start === b[i].start && x.end === b[i].end);

export interface ScanFrame extends Frame {
  current: number | null;
  done: number[];
  out: Interval[];
  /** Set on the closing frame only: whether the output is the true union. */
  correct: boolean | null;
}

export function scanFrames(input: readonly Interval[], options: ScanOptions) {
  const rec = createRecorder<ScanFrame>({ current: null, done: [], out: [], correct: null });
  rec.snap(
    <>
      One pass, and each interval is compared with the {hl('last output block only', 'ok')}. {options.sorted ? 'The intervals are visited by start.' : 'The intervals are visited in the order typed, with no sort.'}
    </>,
  );
  const steps = scan(input, options);
  for (const s of steps) {
    const x = input[s.id];
    const block = s.out[s.out.length - 1];
    rec.snap(
      s.last === null ? (
        <>{NAMES[s.id]} = {span(x)} is the first one visited: it starts the output.</>
      ) : s.joined ? (
        <>
          {NAMES[s.id]} = {span(x)} starts at {x.start}, not after the last block ends ({s.last.end}): it joins, and the block is now {hl(span(block), 'ok')}.
          {block.end < s.last.end && <> The end moved {hl('backwards', 'bad')}, so covered time was dropped.</>}
          {x.start < s.last.start && <> It begins {hl('before', 'bad')} the block, and that earlier part is lost.</>}
        </>
      ) : (
        <>{NAMES[s.id]} = {span(x)} starts at {x.start}, after the last block ends ({s.last.end}): there is a gap, so it starts a new block.</>
      ),
      undefined,
      { current: s.id, done: [...rec.get().done, s.id], out: s.out },
    );
  }
  const out = steps.length ? steps[steps.length - 1].out : [];
  const truth = mergeIntervals(input).merged;
  const correct = sameList([...out].sort((a, b) => a.start - b.start), truth);
  rec.set({ current: null, correct });
  rec.close(
    correct ? (
      <>Done: {hl(plural(out.length, 'block'), 'ok')}, {spans(out)}. That is exactly the time the intervals cover.{(!options.sorted || !options.keepLaterEnd) && ' This input happens not to trip the bug: try another preset.'}</>
    ) : (
      <>Done, and {hl('wrong', 'bad')}: the output is {spans(out)}, but the intervals cover {hl(spans(truth), 'ok')}.</>
    ),
    2,
  );
  return { frames: rec.frames, out, truth, correct };
}

export interface InsertFrame extends Frame {
  phase: Phase | null;
  current: number | null;
  done: number[];
  out: Interval[];
  /** The new block as grown so far, while it is still waiting to be written. */
  waiting: Interval | null;
}

export function insertFrames(list: readonly Interval[], added: Interval) {
  const rec = createRecorder<InsertFrame>({ phase: null, current: null, done: [], out: [], waiting: null });
  const newName = NAMES[list.length];
  rec.snap(
    <>
      The list is already sorted and has gaps between its intervals. {newName} = {span(added)} is the newcomer. No sort is needed: one pass, in three stretches.
    </>,
  );
  const steps = insertSteps(list, added);
  let block = added;
  for (const s of steps) {
    const x = s.id === null ? null : list[s.id];
    const done = x === null ? rec.get().done : [...rec.get().done, s.id!];
    let say: ReactNode;
    if (x === null) {
      say = <>Nothing further can reach the block, so write {hl(span(s.block), 'ok')} to the output.</>;
    } else if (s.phase === 'before') {
      say = <>Before: {NAMES[s.id!]} = {span(x)} ends before {added.start}, where the newcomer starts. Copy it unchanged.</>;
    } else if (s.phase === 'absorb') {
      say = <>Absorb: {NAMES[s.id!]} = {span(x)} starts no later than the block ends ({block.end}), so they overlap or touch. The block grows to {hl(span(s.block), 'ok')}.</>;
    } else {
      say = <>After: {NAMES[s.id!]} = {span(x)} starts past the block's end. Copy it unchanged.</>;
    }
    const written = x === null || s.phase === 'after';
    rec.snap(say, undefined, {
      phase: s.phase,
      current: s.id,
      done,
      out: s.out,
      waiting: !written && s.phase === 'absorb' ? s.block : null,
    });
    block = s.block;
  }
  const out = steps[steps.length - 1].out;
  rec.set({ current: null, phase: null });
  rec.close(<>Done: {hl(plural(out.length, 'interval'), 'ok')}, {spans(out)}. Every interval was looked at once.</>, 2);
  return { frames: rec.frames, out };
}
