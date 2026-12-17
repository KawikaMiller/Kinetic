import { joinList, plural } from '../../core/format';
import { createRecorder } from '../../core/recorder';
import type { Frame } from '../../core/types';
import { LISTINGS, lineFor } from './listings';
import {
  B_TRIES, CHECKPOINT_EVERY, GC_NEVER, HANDLE_LIMIT, OPEN_AT, RESOURCES, RESOURCE_LABEL, SCOPE_EXIT, SEED, TICKS,
  bSucceeds, disposeCalls, hiddenOutcome, orderViolations, releaseSequence, runHandler, timelineEvents,
  type DisposeCall, type LeakConfig, type LeakRun, type Outcome, type ReleaseOrder, type ResourceId, type ThrowAt, type Variant,
} from './model';

const names = (xs: readonly ResourceId[]) => joinList(xs.map((r) => RESOURCE_LABEL[r].name));
const big = (n: number) => n.toLocaleString('en-US');

// ── Scene 1 · the error path ───────────────────────────────────────

export type ResourceStatus = 'idle' | 'held' | 'released' | 'leaked' | 'failed';

export interface ErrorFrame extends Frame {
  status: Record<ResourceId, ResourceStatus>;
  /** The listing line running now, the line that threw, lines already run, lines the exception skipped. */
  line: number | null;
  badLine: number | null;
  ran: number[];
  cut: number[];
  /** The resource touched by this step (drawn with the "now" ring). */
  flash: ResourceId | null;
}

const IDLE_STATUS: Record<ResourceId, ResourceStatus> = { file: 'idle', lock: 'idle', db: 'idle' };

export function errorFrames(variant: Variant, throwAt: ThrowAt): ErrorFrame[] {
  const trace = runHandler(variant, throwAt);
  const listing = LISTINGS[variant];
  const rec = createRecorder<ErrorFrame>({ status: IDLE_STATUS, line: null, badLine: null, ran: [], cut: [], flash: null });
  const ran: number[] = [];
  let threwBefore = false;

  for (const step of trace.steps) {
    const status = { ...rec.get().status };
    for (const r of RESOURCES) {
      if (step.released.includes(r)) status[r] = 'released';
      else if (step.held.includes(r)) status[r] = step.op === 'exit' && step.threw ? 'leaked' : 'held';
    }
    if (step.op === 'throw' && step.res) status[step.res] = 'failed';
    const line = lineFor(variant, step.op, step.res, threwBefore);
    if (line !== null) ran.push(line);
    const patch: Partial<ErrorFrame> = { status, line, ran: [...ran], flash: step.res ?? null };
    if (step.op === 'throw') {
      threwBefore = true;
      patch.badLine = line;
      patch.cut = Array.from({ length: listing.body[1] - listing.body[0] + 1 }, (_, i) => listing.body[0] + i).filter((l) => l > line!);
    }
    rec.snap(errorCaption(variant, step, trace.leaked, throwAt), step.op === 'exit' ? 2 : undefined, patch);
  }
  return rec.frames;
}

function errorCaption(variant: Variant, step: ReturnType<typeof runHandler>['steps'][number], leaked: ResourceId[], throwAt: ThrowAt) {
  const res = step.res;
  switch (step.op) {
    case 'enter':
      return (
        <>
          A request arrives. <code>Handle</code> will take a file handle, then a lock, then a DB connection.{' '}
          {throwAt === 'never' ? 'Nothing goes wrong this time.' : <>This time something <span className="hl bad">throws</span> partway through.</>}{' '}
          (The API names are made up for the lesson.)
        </>
      );
    case 'acquire':
      return (
        <>
          The handler {RESOURCE_LABEL[res!].verb}. The <span className="hl info">{RESOURCE_LABEL[res!].name}</span> is held now, and it stays held until someone releases it.
        </>
      );
    case 'work':
      return <><code>Process</code> finishes without a problem. Now the handler has to give everything back.</>;
    case 'throw':
      return res ? (
        <>
          <span className="hl bad">Exception</span>: the handler could not get the {RESOURCE_LABEL[res].name}, so it was never acquired. {step.held.length > 0 ? <>The {names(step.held)} {step.held.length === 1 ? 'is' : 'are'} already held.</> : 'Nothing is held yet.'}{' '}
          The rest of the method is skipped.
        </>
      ) : (
        <>
          <span className="hl bad">Exception</span> inside <code>Process</code>. All three resources are held, and execution leaves the method from this line.
        </>
      );
    case 'release':
      if (variant === 'using') return <>The scope ends, so <code>using</code> disposes the <span className="hl ok">{RESOURCE_LABEL[res!].name}</span>. Newest first.</>;
      if (variant === 'finally') return <>The <code>finally</code> block runs, even though an exception is in flight: it releases the <span className="hl ok">{RESOURCE_LABEL[res!].name}</span>.</>;
      return <>The happy path reaches the <code>Dispose</code> line and releases the <span className="hl ok">{RESOURCE_LABEL[res!].name}</span>.</>;
    case 'exit':
      if (!step.threw) {
        return <>The handler returns. Everything was released, newest first. On the happy path all three versions behave the same, which is why this bug survives testing.</>;
      }
      if (variant === 'none') {
        return (
          <>
            The exception leaves <code>Handle</code>. The <code>Dispose</code> calls sat below the line that threw, so they never ran:{' '}
            <span className="hl bad wrap">{names(leaked)} {leaked.length === 1 ? 'is' : 'are'} still held</span>. Nothing will release {leaked.length === 1 ? 'it' : 'them'} until the process dies.
          </>
        );
      }
      return (
        <>
          The exception still leaves <code>Handle</code> and the caller still sees it, but on the way out{' '}
          {variant === 'using' ? <code>using</code> : <code>finally</code>} released {step.released.length === 0 ? 'everything there was to release (nothing)' : names(step.released)}.{' '}
          <span className="hl ok">Nothing leaked.</span>
          {variant === 'using' ? ' Same safety as try/finally in a fraction of the lines.' : ' It works, but notice the null checks and the extra lines.'}
        </>
      );
  }
}

// ── Scene 2 · leak at scale ────────────────────────────────────────

export interface LeakFrame extends Frame {
  /** Requests handled so far. */
  n: number;
  open: number;
  failed: boolean;
  /** A short label for the stat row. */
  threw: number;
}

export function leakFrames(cfg: LeakConfig, run: LeakRun): LeakFrame[] {
  const rec = createRecorder<LeakFrame>({ n: 0, open: 0, failed: false, threw: 0 });
  rec.snap(
    <>
      Every request opens one file handle. {cfg.cleanup ? <>Here the handler uses <code>using</code>, so the handle is closed on every path.</> : <>Here a request that throws never closes its handle.</>}{' '}
      <span className="hl">Simulated</span>: seed {SEED}, {cfg.errorPct}% of requests throw, and the limit is {HANDLE_LIMIT} open handles (a real process allows far more).
    </>,
  );
  let threw = 0;
  const failed = run.requests.at(-1)?.failed ? run.requests.at(-1)! : null;

  if (!cfg.cleanup) {
    for (const r of run.requests) {
      if (r.failed) break;
      if (!r.threw) continue;
      threw++;
      rec.snap(
        <>Request {r.n} threw. Its handle was never closed: <span className="hl bad">{r.open} of {HANDLE_LIMIT}</span> handles are leaked now.</>,
        0.4,
        { n: r.n, open: r.open, threw },
      );
    }
  } else {
    for (const r of run.requests) {
      if (r.threw) threw++;
      if (r.n % CHECKPOINT_EVERY !== 0 || r.n === cfg.requests) continue;
      rec.snap(
        <>After {big(r.n)} requests, {threw} threw. Every handle was closed anyway: <span className="hl ok">{r.open} open</span>.</>,
        0.6,
        { n: r.n, open: r.open, threw },
      );
    }
  }

  if (failed) {
    rec.snap(
      <>
        Request {failed.n} tries to open its handle and the limit is already used up: <span className="hl bad">IOException: Too many open files</span>. This request did nothing wrong. The mistake was made by the {big(run.open)} earlier requests that threw.
      </>,
      2,
      { n: failed.n, open: run.open, failed: true, threw },
    );
    rec.close(<>The leak happened on the error path, but the crash lands on an unrelated request, much later. That gap is what makes leaks hard to debug.</>, 2);
    return rec.frames;
  }

  const total = run.requests.length;
  rec.snap(
    cfg.cleanup ? (
      <>
        All {big(total)} requests served, {threw} of them threw, and <span className="hl ok">{run.open} handles are open</span>. With <code>using</code> the error rate does not matter to the handle count.
      </>
    ) : run.open === 0 ? (
      <>All {big(total)} requests served and none threw, so nothing leaked. The leak only exists on the error path, which is why happy-path tests never find it.</>
    ) : (
      <>
        {big(total)} requests served. {run.open} handles are leaked, <span className="hl bad">still under the limit</span>, so nothing has failed yet. They never come back, so a longer run (or a higher error rate) gets there.
      </>
    ),
    2,
    { n: total, open: run.open, threw },
  );
  return rec.frames;
}

// ── Scene 3 · release order ────────────────────────────────────────

export interface OrderFrame extends Frame {
  /** Held resources, oldest first (the stack, bottom to top). */
  held: ResourceId[];
  released: ResourceId[];
  /** Held resources that were built on something already released. */
  exposed: ResourceId[];
  flash: ResourceId | null;
}

export function orderFrames(order: ReleaseOrder): OrderFrame[] {
  const rec = createRecorder<OrderFrame>({ held: [], released: [], exposed: [], flash: null });
  rec.snap(<>Resources pile up like plates on a stack: each one is acquired after, and usually built on, the ones below it. The lock protects the file work; the connection is used inside the lock.</>);
  const held: ResourceId[] = [];
  for (const r of RESOURCES) {
    held.push(r);
    rec.snap(<>The handler {RESOURCE_LABEL[r].verb}: <span className="hl info">#{held.length}</span> goes on the stack.</>, undefined, { held: [...held], flash: r });
  }
  const sequence = releaseSequence(RESOURCES, order);
  const released: ResourceId[] = [];
  for (const r of sequence) {
    held.splice(held.indexOf(r), 1);
    released.push(r);
    const exposed = held.filter((h) => released.some((x) => RESOURCES.indexOf(x) < RESOURCES.indexOf(h)));
    const say =
      exposed.length === 0 ? (
        <>The {RESOURCE_LABEL[r].name} is <span className="hl ok">released</span>. Everything still held was acquired before it, so nothing is left depending on it.</>
      ) : (
        <>
          The {RESOURCE_LABEL[r].name} is released while the <span className="hl bad wrap">{names(exposed)}</span> {exposed.length === 1 ? 'is' : 'are'} still held and still in use, and that was built on the one just released.
        </>
      );
    rec.snap(say, undefined, { held: [...held], released: [...released], exposed, flash: r });
  }
  const bad = orderViolations(RESOURCES, sequence);
  rec.close(
    bad.length === 0 ? (
      <><span className="hl ok">Reverse order</span>: last acquired, first released, like popping a stack. <code>using</code> and <code>finally</code> blocks nest this way automatically, which is the second reason to prefer them to hand-written Dispose calls.</>
    ) : (
      <>
        <span className="hl bad">{plural(bad.length, 'pair')}</span> went the wrong way: a resource was released before something acquired after it. A DB connection used outside its lock, or a stream flushed into a file that is already closed, are real bugs of this shape.
      </>
    ),
    2,
  );
  return rec.frames;
}

// ── Scene 4 · Dispose twice ────────────────────────────────────────

export interface DisposeFrame extends Frame {
  guarded: boolean;
  /** Calls made so far. */
  calls: DisposeCall[];
}

export function disposeFrames(guarded: boolean): DisposeFrame[] {
  const all = disposeCalls(guarded, 2);
  const rec = createRecorder<DisposeFrame>({ guarded, calls: [] });
  rec.snap(
    <>
      A pooled DB connection can be disposed twice without anyone meaning to: an early <code>conn.Close()</code> in the middle of the method, then the <code>using</code> at the end. The .NET rule is that <code>Dispose</code> must tolerate that.
    </>,
  );
  rec.snap(
    <>First call: the explicit <code>conn.Close()</code>. The connection goes back to the pool. <span className="hl ok">1 release</span>, as intended.</>,
    undefined,
    { calls: all.slice(0, 1) },
  );
  rec.snap(
    guarded ? (
      <>Second call: the scope ends and <code>using</code> calls <code>Dispose</code> again. The <code>disposed</code> flag is set, so it returns at once: <span className="hl ok">a no-op</span>.</>
    ) : (
      <>Second call: <code>using</code> calls <code>Dispose</code> again, and there is no flag. <code>pool.Return</code> runs a second time: <span className="hl bad">2 releases</span> of one connection.</>
    ),
    undefined,
    { calls: all },
  );
  rec.close(
    guarded ? (
      <>A flag makes <code>Dispose</code> idempotent: any number of calls, one release. It costs two lines, and it is why you may call <code>Close()</code> early and still use <code>using</code>.</>
    ) : (
      <>The pool now lists the same connection twice, so two later requests can be handed one connection and trample each other&apos;s transactions. The fault shows up far from this code. Guard with a flag.</>
    ),
    2,
  );
  return rec.frames;
}

// ── Scene 5 · a failing cleanup hides the original exception ───────

export interface HiddenFrame extends Frame {
  bodyThrown: boolean;
  cleanupThrown: boolean;
  cleanupCaught: boolean;
  /** Set on the last frame: what the caller ends up seeing. */
  outcome: Outcome | null;
}

export function hiddenFrames(cleanupCatches: boolean): HiddenFrame[] {
  const outcome = hiddenOutcome(true, true, cleanupCatches);
  const rec = createRecorder<HiddenFrame>({ bodyThrown: false, cleanupThrown: false, cleanupCaught: false, outcome: null });
  rec.snap(<>The request fails, and then the cleanup fails too. Which exception does the caller see? Both have the same cause in real life: a broken connection.</>);
  rec.snap(
    <><code>Process</code> throws <span className="hl bad">InvalidOperationException</span>: the real reason the request failed. The <code>finally</code> block starts to run.</>,
    undefined,
    { bodyThrown: true },
  );
  rec.snap(
    cleanupCatches ? (
      <><code>conn.Close()</code> throws <span className="hl bad">IOException</span>, but the cleanup has its own <code>catch</code>: it logs the failure and moves on.</>
    ) : (
      <><code>conn.Close()</code> throws <span className="hl bad">IOException</span> inside the <code>finally</code>. A new exception while one is in flight does not queue up behind it: it takes over.</>
    ),
    undefined,
    { cleanupThrown: true, cleanupCaught: cleanupCatches },
  );
  rec.set({ outcome });
  rec.close(
    outcome.lost ? (
      <>
        The caller catches <span className="hl bad">IOException</span> and the <span className="hl bad wrap">InvalidOperationException is gone</span>: no stack trace, no message. The symptom you debug is the cleanup failure, not the cause. (Java&apos;s try-with-resources keeps the lost one as &quot;suppressed&quot;, and Python chains it; C# does not.)
      </>
    ) : (
      <>The caller catches <span className="hl ok">InvalidOperationException</span>, the real cause, and the log has the close failure. Cleanup code should not throw: catch and log inside it.</>
    ),
    2,
  );
  return rec.frames;
}

// ── Scene 6 · Dispose vs the finalizer ─────────────────────────────

export interface FinalizerFrame extends Frame {
  /** How far the timeline has run. */
  cursor: number;
}

export function finalizerFrames(gcAt: number): FinalizerFrame[] {
  const rec = createRecorder<FinalizerFrame>({ cursor: 0 });
  const never = gcAt >= GC_NEVER;
  rec.snap(
    <>
      Two lanes, same code except one line. Time runs left to right in made-up ticks. Request A opens a file; request B wants the same file later. The GC time is yours to set with the slider (<span className="hl">simulated</span>: real GC timing depends on memory pressure, not on your handles).
    </>,
  );
  for (const e of timelineEvents(gcAt)) {
    rec.set({ cursor: e.tick });
    if (e.kind === 'open') {
      rec.snap(<>Tick {OPEN_AT}: request A opens the file. Both lanes <span className="hl info">hold</span> the handle.</>);
    } else if (e.kind === 'exit') {
      rec.snap(
        <>
          Tick {SCOPE_EXIT}: A&apos;s scope ends. Top lane: <code>Dispose</code> runs right here, <span className="hl ok">on this tick, every time</span>. Bottom lane: nobody called it. The file object is now unreachable, but the handle is <span className="hl bad">still open</span>.
        </>,
      );
    } else if (e.kind === 'gc') {
      rec.snap(<>Tick {e.tick}: the GC finally runs, finds the unreachable object and runs its finalizer, which closes the handle. The safety net worked, just late.</>);
    } else {
      rec.snap(
        bSucceeds('finalizer', gcAt) ? (
          <>Tick {B_TRIES}: request B opens the same file. Both lanes succeed, because here the GC happened to run first. Nothing in the code made that so.</>
        ) : (
          <>
            Tick {B_TRIES}: request B opens the same file. Top lane: fine. Bottom lane: <span className="hl bad">IOException, file in use</span>. The handle belongs to an object nobody can use any more, waiting for a GC that has not come.
          </>
        ),
      );
    }
  }
  rec.set({ cursor: TICKS - 1 });
  rec.close(
    never ? (
      <>The GC never ran before the process ended, so the bottom lane never released the handle. A finalizer is a safety net: <span className="hl bad">it may run late, or not at all</span>. (.NET Core and later do not run finalizers at exit.)</>
    ) : (
      <>
        <code>Dispose</code> released at tick {SCOPE_EXIT}; the finalizer at tick {gcAt}: {gcAt - SCOPE_EXIT} ticks of holding a handle nobody could use. Treat the finalizer as a last resort, never the plan.
      </>
    ),
    2,
  );
  return rec.frames;
}
