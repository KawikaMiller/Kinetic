// Pure logic for the resource-cleanup lesson: a tiny scope simulator, the leak-at-scale model,
// and the small models behind each gotcha. No React, no clocks, no Math.random.
import { mulberry32 } from '../../core/random';

// ── The handler: acquire, throw, unwind ────────────────────────────

export type ResourceId = 'file' | 'lock' | 'db';
/** Acquisition order: the file first, then the lock, then the database connection. */
export const RESOURCES: readonly ResourceId[] = ['file', 'lock', 'db'];

export const RESOURCE_LABEL: Record<ResourceId, { name: string; type: string; verb: string }> = {
  file: { name: 'file handle', type: 'FileStream', verb: 'opens the file' },
  lock: { name: 'lock', type: 'Gate', verb: 'takes the lock' },
  db: { name: 'DB connection', type: 'DbConnection', verb: 'opens a DB connection' },
};

/** How the handler ends cleanup: nothing, a try/finally, or a using. */
export type Variant = 'none' | 'finally' | 'using';
/** Where the exception comes from: never, taking the lock, opening the connection, or the work itself. */
export type ThrowAt = 'never' | 'lock' | 'db' | 'work';

export type Op = 'enter' | 'acquire' | 'work' | 'throw' | 'release' | 'exit';

export interface Step {
  op: Op;
  /** The resource acquired, released, or (for a throw) the acquisition that failed. */
  res?: ResourceId;
  /** Resources held right after this step, in acquisition order. */
  held: ResourceId[];
  /** Resources released so far, in the order they were released. */
  released: ResourceId[];
  /** True once an exception is in flight. */
  threw: boolean;
}

export interface Trace {
  steps: Step[];
  /** Still held when the handler is over: the leak. */
  leaked: ResourceId[];
  /** Release order, first to last. */
  releaseOrder: ResourceId[];
}

/**
 * Run one request through the handler. `none` never releases on the error path (the Dispose calls
 * sit after the line that threw); `finally` and `using` release every held resource, newest first.
 * The happy path releases newest first for all three variants.
 */
export function runHandler(variant: Variant, throwAt: ThrowAt): Trace {
  const steps: Step[] = [];
  const held: ResourceId[] = [];
  const released: ResourceId[] = [];
  let threw = false;
  const push = (op: Op, res?: ResourceId) => steps.push({ op, res, held: [...held], released: [...released], threw });

  push('enter');
  for (const res of RESOURCES) {
    if (throwAt === res) {
      threw = true;
      push('throw', res);
      break;
    }
    held.push(res);
    push('acquire', res);
  }
  if (!threw) {
    if (throwAt === 'work') {
      threw = true;
      push('throw');
    } else {
      push('work');
    }
  }

  const cleansUp = !threw || variant !== 'none';
  if (cleansUp) {
    for (const res of [...held].reverse()) {
      held.splice(held.indexOf(res), 1);
      released.push(res);
      push('release', res);
    }
  }
  push('exit');
  return { steps, leaked: [...held], releaseOrder: released };
}

/** The resources that were acquired before the exception: what a cleanup has to cover. */
export const acquiredBefore = (throwAt: ThrowAt): ResourceId[] => {
  const at = RESOURCES.indexOf(throwAt as ResourceId);
  return at >= 0 ? RESOURCES.slice(0, at) : [...RESOURCES];
};

// ── Leak at scale ──────────────────────────────────────────────────

/** The demo's handle limit. Real Linux processes default to 1024; 50 keeps the picture small. */
export const HANDLE_LIMIT = 50;
export const REQUESTS = 1000;
export const SEED = 7;
/** With cleanup on, a checkpoint frame every this many requests. */
export const CHECKPOINT_EVERY = 100;

export interface LeakConfig {
  seed: number;
  /** Chance a request throws, 0 to 100. */
  errorPct: number;
  /** True: the handler releases its handle on every path (using). False: it leaks on the error path. */
  cleanup: boolean;
  requests: number;
  limit: number;
}

export interface LeakRequest {
  /** 1-based request number. */
  n: number;
  threw: boolean;
  /** Opening the handle failed: the limit was already reached. */
  failed: boolean;
  /** Handles open once this request is over. */
  open: number;
}

export interface LeakRun {
  requests: LeakRequest[];
  /** The request that failed with "too many open files", or null if none did. */
  failedAt: number | null;
  /** Handles open at the end (all of them leaked: a handled request closes its own). */
  open: number;
}

/**
 * Each request draws one number from the seeded generator (below `errorPct` percent: it throws),
 * then opens one handle. If the limit is already reached the open fails and the run stops.
 * Otherwise the handle stays open only when the request threw and there is no cleanup.
 */
export function leakRun(cfg: LeakConfig): LeakRun {
  const rnd = mulberry32(cfg.seed);
  const requests: LeakRequest[] = [];
  let open = 0;
  let failedAt: number | null = null;
  for (let n = 1; n <= cfg.requests; n++) {
    const threw = rnd() * 100 < cfg.errorPct;
    if (open >= cfg.limit) {
      failedAt = n;
      requests.push({ n, threw, failed: true, open });
      break;
    }
    if (threw && !cfg.cleanup) open++;
    requests.push({ n, threw, failed: false, open });
  }
  return { requests, failedAt, open };
}

// ── Release order ──────────────────────────────────────────────────

export type ReleaseOrder = 'reverse' | 'forward';

export const releaseSequence = (acquired: readonly ResourceId[], order: ReleaseOrder): ResourceId[] =>
  order === 'reverse' ? [...acquired].reverse() : [...acquired];

/**
 * Pairs [early, late] where `early` was acquired first but released first, so `late` outlived the
 * thing it was built on. Reverse order has none.
 */
export function orderViolations(acquired: readonly ResourceId[], released: readonly ResourceId[]): [ResourceId, ResourceId][] {
  const pairs: [ResourceId, ResourceId][] = [];
  for (let i = 0; i < acquired.length; i++) {
    for (let j = i + 1; j < acquired.length; j++) {
      if (released.indexOf(acquired[i]) < released.indexOf(acquired[j])) pairs.push([acquired[i], acquired[j]]);
    }
  }
  return pairs;
}

// ── Dispose twice ──────────────────────────────────────────────────

export interface DisposeCall {
  /** 1-based call number. */
  n: number;
  /** The real release ran on this call. */
  released: boolean;
  /** Releases performed so far (should never pass 1). */
  total: number;
}

/**
 * Call Dispose `calls` times on one resource. Guarded: a `disposed` flag makes every call after
 * the first a no-op. Unguarded: every call releases again, e.g. returns a connection to a pool
 * that already has it.
 */
export function disposeCalls(guarded: boolean, calls: number): DisposeCall[] {
  const out: DisposeCall[] = [];
  let disposed = false;
  let total = 0;
  for (let n = 1; n <= calls; n++) {
    const released = !(guarded && disposed);
    if (released) total++;
    disposed = true;
    out.push({ n, released, total });
  }
  return out;
}

// ── A failing cleanup hides the original exception ─────────────────

export type Who = 'body' | 'cleanup';

export interface Outcome {
  /** Which exception reaches the caller, or null for none. */
  surfaced: Who | null;
  /** An exception that was thrown but never seen by the caller. */
  lost: Who | null;
}

/**
 * In C# an exception thrown from `finally` or `Dispose` while another is unwinding replaces it.
 * `cleanupCatches`: the cleanup code catches and logs its own failure, so nothing replaces anything.
 */
export function hiddenOutcome(bodyThrows: boolean, cleanupThrows: boolean, cleanupCatches: boolean): Outcome {
  const cleanupEscapes = cleanupThrows && !cleanupCatches;
  if (cleanupEscapes) return { surfaced: 'cleanup', lost: bodyThrows ? 'body' : null };
  return { surfaced: bodyThrows ? 'body' : null, lost: null };
}

// ── Dispose vs the finalizer ───────────────────────────────────────

export const TICKS = 16;
/** Request A opens the file here, leaves its scope at SCOPE_EXIT, and request B wants the file at B_TRIES. */
export const OPEN_AT = 1;
export const SCOPE_EXIT = 4;
export const B_TRIES = 8;
/** The slider's last value: the GC does not collect A's file before the process ends. */
export const GC_NEVER = TICKS;
export const GC_EARLIEST = SCOPE_EXIT + 1;

export type Lane = 'dispose' | 'finalizer';
/** idle: not open yet; held: in use; orphaned: nothing can reach it any more, but it is still open; released: closed. */
export type CellState = 'idle' | 'held' | 'orphaned' | 'released';

export function laneCell(lane: Lane, gcAt: number, tick: number): CellState {
  if (tick < OPEN_AT) return 'idle';
  if (tick < SCOPE_EXIT) return 'held';
  if (lane === 'dispose') return 'released';
  return tick < gcAt ? 'orphaned' : 'released';
}

export const laneCells = (lane: Lane, gcAt: number): CellState[] =>
  Array.from({ length: TICKS }, (_, t) => laneCell(lane, gcAt, t));

/** Can request B open the file when it tries? */
export const bSucceeds = (lane: Lane, gcAt: number): boolean => laneCell(lane, gcAt, B_TRIES) === 'released';

export interface TimelineEvent {
  tick: number;
  kind: 'open' | 'exit' | 'gc' | 'b';
}

/** The moments worth stopping at, in time order (a GC in the same tick as B's try comes first). */
export function timelineEvents(gcAt: number): TimelineEvent[] {
  const events: TimelineEvent[] = [
    { tick: OPEN_AT, kind: 'open' },
    { tick: SCOPE_EXIT, kind: 'exit' },
    { tick: B_TRIES, kind: 'b' },
  ];
  if (gcAt < GC_NEVER) events.push({ tick: gcAt, kind: 'gc' });
  const rank = { open: 0, exit: 1, gc: 2, b: 3 } as const;
  return events.sort((a, b) => a.tick - b.tick || rank[a.kind] - rank[b.kind]);
}
