import { useSyncExternalStore } from 'react';

const PREFIX = 'kinetic:';

/** Checks that a parsed value has the shape the store expects. */
export type ShapeGuard<T> = (value: unknown) => value is T;

/**
 * Parse a stored string, falling back when it's missing, not JSON, or valid JSON of
 * the wrong shape (a hand-edited value, or data from an older schema). Pure, for testing.
 */
export function parseStored<T>(raw: string | null, fallback: T, isValid: ShapeGuard<T>): T {
  if (raw == null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export interface PersistedStore<T> {
  get: () => T;
  set: (next: T) => void;
  /** `set` from the latest stored value, including what another tab has written since. Use it for changes to part of a value. */
  update: (change: (current: T) => T) => void;
  /** True while the latest value could not be written (blocked or full storage), so it lasts for this session only. */
  saveFailed: () => boolean;
  subscribe: (listener: () => void) => () => void;
}

export interface StoreOptions<T> {
  /** Salvage what it can from JSON that fails the guard, or return undefined to use the fallback. */
  repair?: (value: unknown) => T | undefined;
}

/** How many earlier unreadable values of one key are kept before writing to it is refused. */
const MAX_BACKUPS = 20;

/** Keep a copy of a stored value the app couldn't fully read, before writing over it. Throws if it can't. */
function backUp(key: string, raw: string) {
  for (let n = 1; n <= MAX_BACKUPS; n++) {
    const name = `${PREFIX}${key}:backup${n === 1 ? '' : `-${n}`}`;
    const held = localStorage.getItem(name);
    if (held === raw) return;
    if (held === null) return localStorage.setItem(name, raw);
  }
  throw new Error('no free backup slot');
}

/**
 * A tiny localStorage-backed store that React can subscribe to. It never throws and
 * never hands back a value of the wrong shape: anything that fails `isValid` is
 * repaired or becomes `fallback`, and the stored original is backed up before it is
 * overwritten. It follows writes from other tabs, and if storage is unavailable it
 * keeps working in memory and says so through `failed`.
 */
export function createPersistedStore<T>(key: string, fallback: T, isValid: ShapeGuard<T>, { repair }: StoreOptions<T> = {}): PersistedStore<T> {
  let value = fallback;
  let failed = false;
  /** The stored string `value` came from, and whether all of it was understood. */
  let seen: string | null = null;
  let lossy = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  /** Re-read storage; true when something else has changed it. */
  const sync = (): boolean => {
    // After a failed write the value in memory is newer than the stored one.
    if (failed) return false;
    let raw: string | null;
    try {
      raw = localStorage.getItem(PREFIX + key);
    } catch {
      return false; // private window or blocked storage
    }
    if (raw === seen) return false;
    seen = raw;
    let parsed: unknown;
    try {
      parsed = raw === null ? fallback : JSON.parse(raw);
    } catch {
      parsed = undefined;
    }
    lossy = raw !== null && !isValid(parsed);
    value = lossy ? ((parsed === undefined ? undefined : repair?.(parsed)) ?? fallback) : (parsed as T);
    return true;
  };

  const set = (next: T) => {
    value = next;
    try {
      if (lossy && seen !== null) backUp(key, seen);
      const raw = JSON.stringify(next);
      localStorage.setItem(PREFIX + key, raw);
      seen = raw;
      lossy = false;
      failed = false;
    } catch {
      failed = true;
    }
    notify();
  };

  sync();
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      // a null key means storage was cleared
      if ((event.key === null || event.key === PREFIX + key) && sync()) notify();
    });
  }

  return {
    get: () => value,
    set,
    update(change) {
      sync();
      set(change(value));
    },
    saveFailed: () => failed,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** Current value of a persisted store; re-renders when it changes. */
export function usePersistedStore<T>(store: PersistedStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get);
}

/** True while the store's latest value is not saved; show it beside anything the learner wrote. */
export function useSaveFailed<T>(store: PersistedStore<T>): boolean {
  return useSyncExternalStore(store.subscribe, store.saveFailed);
}

// Shape guards for the stores the app keeps.

export const isStringArray: ShapeGuard<string[]> = (v): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

export const isBooleanRecord: ShapeGuard<Record<string, boolean>> = (v): v is Record<string, boolean> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'boolean');

/** A `repair` for a map of independent entries: one bad entry doesn't cost the others. */
export function repairEntries<V>(fix: (value: unknown) => V | undefined) {
  return (value: unknown): Record<string, V> | undefined => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
    return Object.fromEntries(
      Object.entries(value).flatMap(([id, entry]) => {
        const fixed = fix(entry);
        return fixed === undefined ? [] : [[id, fixed] as const];
      }),
    );
  };
}
