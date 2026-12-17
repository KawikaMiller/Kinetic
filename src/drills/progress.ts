import { useCallback } from 'react';
import { createPersistedStore, usePersistedStore, type ShapeGuard } from '../core/storage';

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

const recordStore = createPersistedStore<Record<string, DrillRecord>>('drills', {}, isRecords);
const codeStore = createPersistedStore<Record<string, string>>('drill-code', {}, isCodeMap);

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
    const current = recordStore.get();
    recordStore.set({ ...current, [id]: afterRun(current[id], passed, total) });
  }, []);
  const resetRecord = useCallback((id: string) => {
    const { [id]: _removed, ...rest } = recordStore.get();
    recordStore.set(rest);
  }, []);
  return { records, recordRun, resetRecord };
}

/** The learner's saved code for each drill (what they typed in the browser editor). */
export const drillCode = {
  get: (id: string): string | undefined => codeStore.get()[id],
  set: (id: string, code: string) => codeStore.set({ ...codeStore.get(), [id]: code }),
  clear: (id: string) => {
    const { [id]: _removed, ...rest } = codeStore.get();
    codeStore.set(rest);
  },
};
