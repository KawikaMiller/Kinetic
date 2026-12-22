import { useCallback } from 'react';
import { createPersistedStore, isStringArray, repairEntries, usePersistedStore, useSaveFailed, type ShapeGuard } from '../core/storage';
import type { Countdown } from './countdown.ts';

/** What the learner has achieved on one drill. Their code lives in a separate store. */
export interface DrillRecord {
  /** Every case passed at least once. */
  solved: boolean;
  /** How many times they pressed Run. */
  attempts: number;
  /** Cases passing on the latest run. */
  passed: number;
  total: number;
}

const isRecord: ShapeGuard<DrillRecord> = (v): v is DrillRecord => {
  if (typeof v !== 'object' || v === null) return false;
  const r = v as Record<string, unknown>;
  return typeof r.solved === 'boolean' && Number.isInteger(r.attempts) && Number.isInteger(r.passed) && Number.isInteger(r.total);
};

const isRecords: ShapeGuard<Record<string, DrillRecord>> = (v): v is Record<string, DrillRecord> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.values(v).every(isRecord);

const isCodeMap: ShapeGuard<Record<string, string>> = (v): v is Record<string, string> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'string');

const recordStore = createPersistedStore<Record<string, DrillRecord>>('drills', {}, isRecords, {
  repair: repairEntries((v) => (isRecord(v) ? v : undefined)),
});
const codeStore = createPersistedStore<Record<string, string>>('drill-code', {}, isCodeMap, {
  repair: repairEntries((v) => (typeof v === 'string' ? v : undefined)),
});

/** Pure: the record after one more run. `solved` never goes back to false. */
export function afterRun(previous: DrillRecord | undefined, passed: number, total: number): DrillRecord {
  return {
    solved: (previous?.solved ?? false) || (total > 0 && passed === total),
    attempts: (previous?.attempts ?? 0) + 1,
    passed,
    total,
  };
}

export function useDrillProgress() {
  const records = usePersistedStore(recordStore);
  const recordRun = useCallback((id: string, passed: number, total: number) => {
    recordStore.update((current) => ({ ...current, [id]: afterRun(current[id], passed, total) }));
  }, []);
  const resetRecord = useCallback((id: string) => {
    recordStore.update(({ [id]: _removed, ...rest }) => rest);
  }, []);
  return { records, recordRun, resetRecord };
}

/** Everything the learner has put into one write-up worksheet. */
export interface WriteUpRecord {
  /** Set and cleared by the learner, never by the page. */
  done: boolean;
  /** Section id → what they wrote. */
  text: Record<string, string>;
  /** The self-check questions they ticked, by their text (so reordering them loses nothing). */
  checks: string[];
  /** Ids of the drills picked for a timed set. */
  picks: string[];
  timer: Countdown | null;
}

export const EMPTY_WRITE_UP: WriteUpRecord = { done: false, text: {}, checks: [], picks: [], timer: null };

const isCountdown = (v: unknown) => {
  if (typeof v !== 'object' || v === null) return false;
  const c = v as Record<string, unknown>;
  return (c.endsAt === null || Number.isFinite(c.endsAt)) && Number.isFinite(c.leftMs);
};

const isWriteUp = (v: unknown): v is WriteUpRecord => {
  if (typeof v !== 'object' || v === null) return false;
  const r = v as Record<string, unknown>;
  return typeof r.done === 'boolean' && isCodeMap(r.text) && isStringArray(r.checks) && isStringArray(r.picks) && (r.timer === null || isCountdown(r.timer));
};

export const isWriteUps: ShapeGuard<Record<string, WriteUpRecord>> = (v): v is Record<string, WriteUpRecord> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.values(v).every(isWriteUp);

const stringsOf = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** A record with its missing or damaged fields made empty, keeping everything readable. */
export function repairWriteUp(v: unknown): WriteUpRecord | undefined {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return undefined;
  const r = v as Record<string, unknown>;
  return {
    done: r.done === true,
    text: repairEntries((t) => (typeof t === 'string' ? t : undefined))(r.text) ?? {},
    checks: stringsOf(r.checks),
    picks: stringsOf(r.picks),
    timer: isCountdown(r.timer) ? (r.timer as Countdown) : null,
  };
}

const writeUpStore = createPersistedStore<Record<string, WriteUpRecord>>('write-ups', {}, isWriteUps, { repair: repairEntries(repairWriteUp) });

/** Where a write-up stands: done when the learner says so, started as soon as they have put anything in it. */
export function writeUpStatus(record: WriteUpRecord | undefined): 'done' | 'started' | 'todo' {
  if (!record) return 'todo';
  if (record.done) return 'done';
  const touched = Object.values(record.text).some((t) => t.trim() !== '') || record.checks.length > 0 || record.picks.length > 0 || record.timer !== null;
  return touched ? 'started' : 'todo';
}

export function useWriteUps() {
  const writeUps = usePersistedStore(writeUpStore);
  const saveFailed = useSaveFailed(writeUpStore);
  const update = useCallback((id: string, change: (current: WriteUpRecord) => Partial<WriteUpRecord>) => {
    writeUpStore.update((all) => {
      const current = all[id] ?? EMPTY_WRITE_UP;
      return { ...all, [id]: { ...current, ...change(current) } };
    });
  }, []);
  const clear = useCallback((id: string) => {
    writeUpStore.update(({ [id]: _removed, ...rest }) => rest);
  }, []);
  return { writeUps, saveFailed, update, clear };
}

/** The learner's saved code for each drill (what they typed in the browser editor). */
export const drillCode = {
  get: (id: string): string | undefined => codeStore.get()[id],
  set: (id: string, code: string) => codeStore.update((all) => ({ ...all, [id]: code })),
  clear: (id: string) => codeStore.update(({ [id]: _removed, ...rest }) => rest),
};

/** All saved code, re-rendering when it changes. */
export const useSavedCode = () => usePersistedStore(codeStore);
