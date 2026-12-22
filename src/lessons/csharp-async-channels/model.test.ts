import { describe, expect, it } from 'vitest';
import {
  CONTEXT_CODE, EMPTY_BUFFER, FEE, FULL_MODES, ITEM_COUNT, MACHINE_CODE, PRICE, contextSteps, machineSteps, read, runPipe, write,
  type ContextVariant, type FullMode, type PipeOptions,
} from './model';

/**
 * Recorded from .NET 10: a channel of capacity 3, TryWrite of 1..5 with no reader, then
 * WriteAsync(6) not awaited, then TryRead until false, with an itemDropped callback.
 */
const DOTNET: Record<FullMode, { read: number[]; dropped: number[]; pending: boolean }> = {
  Wait: { read: [1, 2, 3, 6], dropped: [], pending: true },
  DropNewest: { read: [1, 2, 6], dropped: [3, 4, 5], pending: false },
  DropOldest: { read: [4, 5, 6], dropped: [1, 2, 3], pending: false },
  DropWrite: { read: [1, 2, 3], dropped: [4, 5, 6], pending: false },
};

describe('bounded buffer', () => {
  it.each(FULL_MODES)('%s keeps and drops what System.Threading.Channels does', (mode) => {
    let buffer = EMPTY_BUFFER;
    for (let i = 1; i <= 6; i++) {
      // In Wait mode TryWrite(4) and TryWrite(5) just return false; only the final WriteAsync waits.
      if (mode === 'Wait' && (i === 4 || i === 5)) continue;
      buffer = write(buffer, i, 3, mode);
    }
    expect(buffer.waiting !== null).toBe(DOTNET[mode].pending);
    const out: number[] = [];
    for (;;) {
      const next = read(buffer);
      if (next.item === null) break;
      buffer = next.buffer;
      out.push(next.item);
    }
    expect(out).toEqual(DOTNET[mode].read);
    expect(buffer.dropped).toEqual(DOTNET[mode].dropped);
  });
});

const every: PipeOptions[] = [1, 3, Infinity].flatMap((capacity) =>
  FULL_MODES.flatMap((mode) =>
    [1, 3].flatMap((e) => [1, 3].flatMap((takes) => [true, false].map((complete) => ({ capacity, mode, every: e, takes, complete }))))),
);

describe('pipeline', () => {
  /** .NET 10, capacity 1, a ReadAsync already pending: TryWrite(1) leaves Count at 0 and TryWrite(2) succeeds. */
  it('hands an item straight to a waiting consumer without using a buffer slot', () => {
    const first = runPipe({ capacity: 1, mode: 'Wait', every: 3, takes: 1, complete: true })[1];
    expect(first.events).toEqual([{ kind: 'handoff', item: 1 }]);
    expect(first.buffer.items).toEqual([]);
    expect(first.working).toBe(1);
  });

  it('never holds more than the capacity and loses no item, for every setting', () => {
    for (const o of every) {
      for (const f of runPipe(o)) {
        expect(f.buffer.items.length).toBeLessThanOrEqual(o.capacity);
        const held = f.buffer.items.length + (f.working === null ? 0 : 1) + (f.buffer.waiting === null ? 0 : 1);
        expect(f.processed.length + f.buffer.dropped.length + held).toBe(f.produced);
      }
    }
  });

  it('processes in order, drops only when a drop mode fills up', () => {
    for (const o of every) {
      const last = runPipe(o).at(-1)!;
      expect(last.processed).toEqual([...last.processed].sort((a, b) => a - b));
      if (o.mode === 'Wait' || o.capacity === Infinity) expect(last.processed).toHaveLength(ITEM_COUNT);
    }
  });

  it('ends the read loop only when Complete() was called', () => {
    for (const o of every) {
      const last = runPipe(o).at(-1)!;
      expect(last.ended).toBe(o.complete);
      expect(last.events.at(-1)!.kind).toBe(o.complete ? 'end' : 'hang');
    }
  });

  it('a slow consumer suspends a Wait producer; an unbounded channel grows instead', () => {
    const slow = { mode: 'Wait' as const, every: 1, takes: 3, complete: true };
    expect(runPipe({ ...slow, capacity: 3 }).at(-1)!.blockedTicks).toBeGreaterThan(0);
    const unbounded = runPipe({ ...slow, capacity: Infinity }).at(-1)!;
    expect(unbounded.blockedTicks).toBe(0);
    expect(unbounded.peak).toBeGreaterThan(3);
  });
});

describe('state machine steps', () => {
  it('goes -1, 0, -1, -2 and moves to the heap only when it has to wait', () => {
    const states = machineSteps('pending').map((s) => s.state).filter((s, i, a) => s !== a[i - 1]);
    expect(states).toEqual([-1, 0, -1, -2]);
    expect(machineSteps('done').map((s) => s.home)).toEqual(['stack', 'stack', 'stack', 'stack', 'gone']);
    expect(machineSteps('done').some((s) => s.state === 0)).toBe(false);
    expect(machineSteps('pending').at(-1)!.task).toBe('done');
  });

  it('reports priceTask as pending only until the method is resumed', () => {
    expect(machineSteps('done').every((s) => s.priceTask === 'completed')).toBe(true);
    for (const s of machineSteps('pending')) {
      expect(s.priceTask).toBe(['resume', 'getResult', 'finish'].includes(s.id) ? 'completed' : 'pending');
    }
  });

  it('highlights the lines each step talks about, and the sum matches', () => {
    const says: Record<string, string> = {
      enter: 'new TotalAsyncStateMachine', check: 'IsCompleted', park: 'AwaitUnsafeOnCompleted', return: 'return m.builder.Task',
      resume: 'a = saved', getResult: 'GetResult', skip: 'GetResult', finish: 'SetResult',
    };
    for (const s of [...machineSteps('pending'), ...machineSteps('done')]) {
      expect(s.machine.map((l) => MACHINE_CODE[l]).join('\n')).toContain(says[s.id]);
    }
    expect(PRICE + FEE).toBe(42);
  });
});

describe('context steps', () => {
  /** What .NET 10 did with a single-threaded SynchronizationContext (and ASP.NET Core with none). */
  const outcome: Record<ContextVariant, 'deadlocked' | 'running'> = { block: 'deadlocked', configure: 'running', await: 'running', server: 'running' };

  it('deadlocks only when the context thread blocks on a continuation that needs it', () => {
    for (const v of Object.keys(outcome) as ContextVariant[]) {
      const steps = contextSteps(v);
      expect(steps.at(-1)!.main.status).toBe(outcome[v]);
      for (const s of steps) for (const l of s.lines) expect(CONTEXT_CODE[v][l]).not.toBe('');
      expect(steps.some((s) => s.rest === 'queue')).toBe(v === 'block' || v === 'await');
    }
  });
});
