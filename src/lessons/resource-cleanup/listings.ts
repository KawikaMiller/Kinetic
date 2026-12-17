// The code text the lesson shows. Static, lesson-authored strings: nothing here is ever run.
import type { Op, ResourceId, Variant } from './model';
import { RESOURCES } from './model';

export interface Listing {
  title: string;
  lines: string[];
  /** The statements the exception can skip: lines after the throw site, inside this range, never run. */
  body: [first: number, last: number];
}

export const LISTINGS: Record<Variant, Listing> = {
  none: {
    title: 'no cleanup',
    lines: [
      'void Handle(Request req)',
      '{',
      '    var file = File.Open(path);',
      '    var gate = locks.Acquire(key);',
      '    var db = pool.Open();',
      '    Process(req, file, db);',
      '    db.Dispose();',
      '    gate.Dispose();',
      '    file.Dispose();',
      '}',
    ],
    body: [2, 8],
  },
  finally: {
    title: 'try / finally',
    lines: [
      'void Handle(Request req)',
      '{',
      '    FileStream? file = null; Gate? gate = null; Db? db = null;',
      '    try',
      '    {',
      '        file = File.Open(path);',
      '        gate = locks.Acquire(key);',
      '        db = pool.Open();',
      '        Process(req, file, db);',
      '    }',
      '    finally',
      '    {',
      '        db?.Dispose();',
      '        gate?.Dispose();',
      '        file?.Dispose();',
      '    }',
      '}',
    ],
    body: [5, 8],
  },
  using: {
    title: 'using declarations',
    lines: [
      'void Handle(Request req)',
      '{',
      '    using var file = File.Open(path);',
      '    using var gate = locks.Acquire(key);',
      '    using var db = pool.Open();',
      '    Process(req, file, db);',
      '}   // db, gate, file are disposed here, newest first',
    ],
    body: [2, 5],
  },
};

const ACQUIRE_LINE: Record<Variant, number[]> = { none: [2, 3, 4], finally: [5, 6, 7], using: [2, 3, 4] };
const WORK_LINE: Record<Variant, number> = { none: 5, finally: 8, using: 5 };
/** `none` only reaches these on the happy path; `finally` runs them on every path; `using` closes the scope. */
const RELEASE_LINE: Record<Variant, Record<ResourceId, number>> = {
  none: { db: 6, lock: 7, file: 8 },
  finally: { db: 12, lock: 13, file: 14 },
  using: { db: 6, lock: 6, file: 6 },
};
const EXIT_LINE: Record<Variant, number> = { none: 9, finally: 16, using: 6 };

/** The listing line that goes with a step, or null when no line runs (the unwinding past a handler with no cleanup). */
export function lineFor(variant: Variant, op: Op, res?: ResourceId, threwBefore = false): number | null {
  const acquireLine = (r: ResourceId) => ACQUIRE_LINE[variant][RESOURCES.indexOf(r)];
  switch (op) {
    case 'enter':
      return 0;
    case 'acquire':
      return acquireLine(res!);
    case 'work':
      return WORK_LINE[variant];
    case 'throw':
      return res ? acquireLine(res) : WORK_LINE[variant];
    case 'release':
      return RELEASE_LINE[variant][res!];
    case 'exit':
      return variant === 'none' && threwBefore ? null : EXIT_LINE[variant];
  }
}

export interface Equivalent {
  lang: string;
  code: string;
}

/** The same idea in other languages: one line each. */
export const EQUIVALENTS: Equivalent[] = [
  { lang: 'Python', code: 'with open(path) as f:   # f.close() runs when the block ends' },
  { lang: 'Java', code: 'try (var f = Files.newInputStream(p)) { ... }   // try-with-resources' },
  { lang: 'Go', code: 'defer f.Close()   // runs when the function returns' },
  { lang: 'JS', code: 'try { ... } finally { f.close(); }' },
];

export const ASYNC_NOTE = 'await using var conn = await pool.OpenAsync();   // IAsyncDisposable: DisposeAsync() is awaited';

export const DISPOSE_LISTINGS = {
  unguarded: [
    'public void Dispose()',
    '{',
    '    pool.Return(conn);',
    '}',
  ],
  guarded: [
    'private bool disposed;',
    'public void Dispose()',
    '{',
    '    if (disposed) return;',
    '    disposed = true;',
    '    pool.Return(conn);',
    '}',
  ],
} as const;

export const HIDDEN_LISTINGS = {
  plain: [
    'try',
    '{',
    '    Process(req);        // throws InvalidOperationException',
    '}',
    'finally',
    '{',
    '    conn.Close();        // throws IOException',
    '}',
  ],
  safe: [
    'try',
    '{',
    '    Process(req);        // throws InvalidOperationException',
    '}',
    'finally',
    '{',
    '    try { conn.Close(); }',
    '    catch (IOException e) { log.Warn(e); }',
    '}',
  ],
} as const;

export const FINALIZER_LISTINGS = {
  dispose: [
    'using var file = File.Open(path);',
    'Process(file);',
    '// scope ends: file.Dispose() runs now',
  ],
  finalizer: [
    'var file = File.Open(path);',
    'Process(file);',
    '// no Dispose: the handle waits for the GC and ~finalizer',
  ],
} as const;
