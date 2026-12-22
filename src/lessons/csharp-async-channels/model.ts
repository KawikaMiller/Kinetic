/**
 * The lesson's three models, all scripted or simulated: nothing here runs C#. The state machine
 * follows the decompiled .NET 10 Release build, and the context outcomes and channel keep/drop
 * rules follow small .NET 10 programs, whose results model.test.ts records.
 */

/* ---------- the state machine ---------- */

export const SOURCE_CODE = [
  'static async Task<int> TotalAsync(Task<int> priceTask)',
  '{',
  '    int fee = 2;',
  '    int price = await priceTask;',
  '    return price + fee;',
  '}',
];

/** Condensed from the decompiled Release build: names shortened, attributes and plumbing left out. */
export const MACHINE_CODE = [
  'Task<int> TotalAsync(Task<int> priceTask) {   // now only a stub',
  '  var m = new TotalAsyncStateMachine { priceTask = priceTask, state = -1 };',
  '  m.builder = AsyncTaskMethodBuilder<int>.Create();',
  '  m.builder.Start(ref m);                     // runs MoveNext',
  '  return m.builder.Task;',
  '}',
  'struct TotalAsyncStateMachine : IAsyncStateMachine {',
  '  int state;               // -1 running, 0 waiting, -2 finished',
  '  AsyncTaskMethodBuilder<int> builder;',
  '  Task<int> priceTask;  int fee;  TaskAwaiter<int> saved;',
  '  void MoveNext() {',
  '    TaskAwaiter<int> a;',
  '    if (state != 0) {                    // first entry',
  '      fee = 2;',
  '      a = priceTask.GetAwaiter();',
  '      if (!a.IsCompleted) {',
  '        state = 0;  saved = a;',
  '        builder.AwaitUnsafeOnCompleted(ref a, ref this);',
  '        return;',
  '      }',
  '    } else { a = saved;  state = -1; }   // resumed',
  '    int result = a.GetResult() + fee;    // throws if it failed',
  '    state = -2;  builder.SetResult(result);',
  '  }  // the real one wraps this in try/catch -> SetException',
  '}',
];

export type PriceInput = 'pending' | 'done';
export const PRICE = 40;
export const FEE = 2;

export interface MachineStep {
  /** Source line(s) and state-machine line(s) being run. */
  source: number[];
  machine: number[];
  state: -1 | 0 | -2;
  /** Where the state machine lives; 'gone' once a never-boxed one's stack frame has returned. */
  home: 'stack' | 'heap' | 'gone';
  priceTask: 'pending' | 'completed';
  fee: number | null;
  savedAwaiter: boolean;
  task: 'none' | 'pending' | 'done';
  /** Who is on the thread's call stack, bottom first. */
  stack: string[];
  id: 'enter' | 'check' | 'park' | 'return' | 'resume' | 'getResult' | 'finish' | 'skip';
}

export function machineSteps(input: PriceInput): MachineStep[] {
  const calling = ['caller', 'TotalAsync (stub)'];
  const priceTask = input === 'done' ? 'completed' : 'pending';
  const moving = [...calling, 'MoveNext'];
  const base = { state: -1 as const, home: 'stack' as const, priceTask, fee: null, savedAwaiter: false, task: 'none' as const } satisfies Partial<MachineStep>;
  const enter: MachineStep = { ...base, id: 'enter', source: [0], machine: [1, 2, 3], stack: calling };
  const check: MachineStep = { ...base, id: 'check', source: [2, 3], machine: [12, 13, 14, 15], fee: FEE, stack: moving };
  if (input === 'done') {
    return [
      enter,
      check,
      { ...check, id: 'skip', source: [3], machine: [21] },
      { ...check, id: 'finish', source: [4], machine: [22], state: -2, task: 'done' },
      { ...check, id: 'return', source: [], machine: [4], home: 'gone', state: -2, task: 'done', stack: ['caller'] },
    ];
  }
  const parked = { state: 0 as const, home: 'heap' as const, priceTask, fee: FEE, savedAwaiter: true, task: 'pending' as const } satisfies Partial<MachineStep>;
  const resumed = { ...parked, state: -1 as const, priceTask: 'completed' as const, savedAwaiter: false, stack: ['completing thread', 'MoveNext'] };
  return [
    enter,
    check,
    { ...parked, id: 'park', source: [3], machine: [16, 17, 18], stack: moving },
    { ...parked, id: 'return', source: [3], machine: [4], stack: ['caller'] },
    { ...resumed, id: 'resume', source: [3], machine: [20] },
    { ...resumed, id: 'getResult', source: [3, 4], machine: [21] },
    { ...resumed, id: 'finish', source: [4], machine: [22], state: -2, task: 'done' },
  ];
}

/* ---------- where does the rest of the method run ---------- */

export type ContextVariant = 'block' | 'configure' | 'await' | 'server';

export const CONTEXT_CODE: Record<ContextVariant, string[]> = {
  block: [
    '// WPF / WinForms: this runs on the UI thread',
    'void Button_Click(object sender, EventArgs e)',
    '{',
    '    int n = GetAsync().Result;   // block until done',
    '    Show(n);',
    '}',
    '',
    'async Task<int> GetAsync()',
    '{',
    '    await Task.Delay(50);',
    '    return 1;',
    '}',
  ],
  configure: [
    '// WPF / WinForms: this runs on the UI thread',
    'void Button_Click(object sender, EventArgs e)',
    '{',
    '    int n = GetAsync().Result;   // still blocks',
    '    Show(n);',
    '}',
    '',
    'async Task<int> GetAsync()',
    '{',
    '    await Task.Delay(50).ConfigureAwait(false);',
    '    return 1;',
    '}',
  ],
  await: [
    '// WPF / WinForms: this runs on the UI thread',
    'async void Button_Click(object sender, EventArgs e)',
    '{',
    '    int n = await GetAsync();    // no blocking',
    '    Show(n);',
    '}',
    '',
    'async Task<int> GetAsync()',
    '{',
    '    await Task.Delay(50);',
    '    return 1;',
    '}',
  ],
  server: [
    '// ASP.NET Core: there is no SynchronizationContext',
    'app.MapGet("/", () =>',
    '{',
    '    int n = GetAsync().Result;   // block until done',
    '    return n;',
    '});',
    '',
    'async Task<int> GetAsync()',
    '{',
    '    await Task.Delay(50);',
    '    return 1;',
    '}',
  ],
};

export type ThreadStatus = 'running' | 'blocked' | 'free' | 'deadlocked';
export type Place = 'thread' | 'delay' | 'queue' | 'pool' | 'done';

export interface ContextStep {
  lines: number[];
  /** The thread that ran the handler: the UI thread, or the request's pool thread. */
  main: { status: ThreadStatus; doing: string };
  /** Where "the rest of GetAsync" is; null before it exists. */
  rest: Place | null;
  pool: string | null;
  task: 'none' | 'pending' | 'done';
}

export const hasContext = (v: ContextVariant) => v !== 'server';

export function contextSteps(v: ContextVariant): ContextStep[] {
  const click: ContextStep = { lines: [3], main: { status: 'running', doing: 'the handler calls GetAsync()' }, rest: null, pool: null, task: 'none' };
  const awaiting: ContextStep = { lines: [9], main: { status: 'running', doing: 'GetAsync reaches await, returns a pending task' }, rest: 'delay', pool: null, task: 'pending' };
  const blocked: ContextStep = { lines: [3], main: { status: 'blocked', doing: 'stuck in .Result' }, rest: 'delay', pool: null, task: 'pending' };
  const woken = (lines: number[]): ContextStep => ({ lines, main: { status: 'running', doing: v === 'server' ? '.Result returns; the handler returns n' : '.Result returns, Show(n) runs' }, rest: 'done', pool: null, task: 'done' });
  if (v === 'block') {
    return [
      click,
      awaiting,
      blocked,
      { ...blocked, lines: [9], rest: 'queue' },
      { ...blocked, lines: [3, 9], main: { status: 'deadlocked', doing: 'waits for a task that needs this thread' }, rest: 'queue' },
    ];
  }
  if (v === 'await') {
    return [
      click,
      awaiting,
      { lines: [3], main: { status: 'free', doing: 'the handler awaited too: the UI keeps repainting' }, rest: 'delay', pool: null, task: 'pending' },
      { lines: [9], main: { status: 'free', doing: 'picks up the queued callback' }, rest: 'queue', pool: null, task: 'pending' },
      { lines: [10], main: { status: 'running', doing: 'the rest of GetAsync: return 1' }, rest: 'thread', pool: null, task: 'done' },
      { lines: [4], main: { status: 'running', doing: 'the handler resumes: Show(n)' }, rest: 'done', pool: null, task: 'done' },
    ];
  }
  return [
    click,
    awaiting,
    blocked,
    { ...blocked, lines: [10], rest: 'pool', pool: 'the rest of GetAsync: return 1', task: 'done' },
    woken([3, 4]),
  ];
}

/* ---------- bounded channels ---------- */

export type FullMode = 'Wait' | 'DropOldest' | 'DropNewest' | 'DropWrite';
export const FULL_MODES: FullMode[] = ['Wait', 'DropOldest', 'DropNewest', 'DropWrite'];

export interface Buffer {
  /** Oldest first. */
  items: number[];
  dropped: number[];
  /** The item a Wait-mode WriteAsync is still holding because there was no room. */
  waiting: number | null;
}

export const EMPTY_BUFFER: Buffer = { items: [], dropped: [], waiting: null };

/** One write. `capacity` is Infinity for an unbounded channel. */
export function write(b: Buffer, item: number, capacity: number, mode: FullMode): Buffer {
  if (b.items.length < capacity) return { ...b, items: [...b.items, item] };
  if (mode === 'Wait') return { ...b, waiting: item };
  if (mode === 'DropWrite') return { ...b, dropped: [...b.dropped, item] };
  const oldest = mode === 'DropOldest';
  const gone = oldest ? b.items[0] : b.items[b.items.length - 1];
  const kept = oldest ? b.items.slice(1) : b.items.slice(0, -1);
  return { ...b, items: [...kept, item], dropped: [...b.dropped, gone] };
}

/** One read: the oldest item leaves, and a waiting writer's item takes the free slot. */
export function read(b: Buffer): { buffer: Buffer; item: number | null } {
  if (b.items.length === 0) return { buffer: b, item: null };
  const [item, ...rest] = b.items;
  if (b.waiting === null) return { buffer: { ...b, items: rest }, item };
  return { buffer: { ...b, items: [...rest, b.waiting], waiting: null }, item };
}

export interface PipeOptions {
  capacity: number;
  mode: FullMode;
  /** The producer offers one item every this many ticks. */
  every: number;
  /** The consumer spends this many ticks on each item. */
  takes: number;
  /** Whether the producer calls Writer.Complete() after its last item. */
  complete: boolean;
}

export const ITEM_COUNT = 8;

export type PipeEvent =
  | { kind: 'start' }
  | { kind: 'write'; item: number }
  | { kind: 'handoff'; item: number }
  | { kind: 'block'; item: number }
  | { kind: 'unblock'; item: number }
  | { kind: 'drop'; item: number; written: number }
  | { kind: 'take'; item: number }
  | { kind: 'finish'; item: number }
  | { kind: 'complete' }
  | { kind: 'end' }
  | { kind: 'hang' };

export interface PipeFrame {
  buffer: Buffer;
  /** The item the consumer is working on. */
  working: number | null;
  processed: number[];
  /** Items the producer has created so far. */
  produced: number;
  completed: boolean;
  ended: boolean;
  /** Ticks the producer has spent suspended in WriteAsync. */
  blockedTicks: number;
  peak: number;
  events: PipeEvent[];
}

/** A deterministic tick-by-tick run of one producer and one consumer. */
export function runPipe(o: PipeOptions): PipeFrame[] {
  let buffer = EMPTY_BUFFER;
  let working: number | null = null;
  let left = 0;
  let produced = 0;
  let completed = false;
  let blockedTicks = 0;
  let peak = 0;
  const processed: number[] = [];
  const frames: PipeFrame[] = [
    { buffer, working, processed: [], produced, completed, ended: false, blockedTicks, peak, events: [{ kind: 'start' }] },
  ];
  const takeNext = (events: PipeEvent[]) => {
    if (working !== null) return;
    const wasWaiting = buffer.waiting;
    const next = read(buffer);
    if (next.item === null) return;
    buffer = next.buffer;
    working = next.item;
    left = o.takes;
    events.push({ kind: 'take', item: next.item });
    if (wasWaiting !== null) events.push({ kind: 'unblock', item: wasWaiting });
  };

  for (let tick = 1; ; tick++) {
    const events: PipeEvent[] = [];
    if (working !== null && --left === 0) {
      processed.push(working);
      events.push({ kind: 'finish', item: working });
      working = null;
    }
    const wasBlocked = buffer.waiting !== null;
    takeNext(events);

    const due = (tick - 1) % o.every === 0;
    if (!wasBlocked && due && produced < ITEM_COUNT) {
      const item = ++produced;
      // A reader already waiting on an empty channel gets the item directly.
      if (working === null && buffer.items.length === 0) {
        working = item;
        left = o.takes;
        events.push({ kind: 'handoff', item });
      } else {
        const before = buffer.dropped.length;
        buffer = write(buffer, item, o.capacity, o.mode);
        if (buffer.waiting === item) events.push({ kind: 'block', item });
        else if (buffer.dropped.length > before) events.push({ kind: 'drop', item: buffer.dropped[before], written: item });
        else events.push({ kind: 'write', item });
      }
    }
    if (buffer.waiting !== null) blockedTicks++;
    peak = Math.max(peak, buffer.items.length);

    if (o.complete && !completed && produced === ITEM_COUNT && buffer.waiting === null) {
      completed = true;
      events.push({ kind: 'complete' });
    }
    const drained = produced === ITEM_COUNT && buffer.waiting === null && buffer.items.length === 0 && working === null;
    const ended = drained && completed;
    const hung = drained && !o.complete;
    if (ended) events.push({ kind: 'end' });
    if (hung) events.push({ kind: 'hang' });
    frames.push({ buffer, working, processed: [...processed], produced, completed, ended, blockedTicks, peak, events });
    if (ended || hung) return frames;
  }
}
