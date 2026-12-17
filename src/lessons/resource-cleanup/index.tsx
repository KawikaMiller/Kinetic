import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'A garbage collector frees memory for you, but a file handle, a lock or a DB connection is only released when your code says so, including on the path where something throws.',
    what: 'Resources that live outside your program\'s memory (file handles, sockets, locks, pooled connections) have to be given back deterministically, at a known moment. C# does that with `IDisposable`: `Dispose()` releases the thing, and a `using` statement (or `using var` declaration) calls it for you when the scope ends, however the scope ends. `try/finally` is what `using` expands to. A finalizer can close a leaked handle eventually, but only when the GC gets round to it, if ever.',
    analogy: 'Checking out of a hotel. Leaving the room key on the desk has to happen whether your trip went well or you ran out in a panic. A `using` is the rule "the key goes back on the way out, no matter what"; the finalizer is the hotel eventually changing the locks after a month.',
    useCases: [
      'Closing a file, socket or HTTP response so the operating system gets its handle back',
      'Returning a pooled DB connection, and releasing a lock, on the error path too',
      'Python `with`, Java try-with-resources, Go `defer`: the same idea in other languages',
      'Async cleanup with `await using` and `IAsyncDisposable`',
    ],
    why: 'Leaks on the error path pass every happy-path test, then take a server down hours later with "too many open files" on a request that did nothing wrong. Using the language\'s scope-exit feature is the cheap, reliable fix. It builds on `garbage-collection`, `memory-leaks` and `file-descriptors`.',
    watch: 'Resource cards and plates are coloured by state: blue is held, green is released, grey is not acquired yet, and red is an exception, a failed acquire, or a handle that is still held after the handler is over. A yellow ring marks the resource being touched now. In the code, the yellow line is running, the red line threw, and dim crossed-out lines were skipped by the exception. On the leak scene each red slot is a leaked handle and the blue-to-red bar is the count against the limit. On the finalizer timeline each cell is one made-up tick: blue held, red unreachable but still open, green closed, grey time not reached yet.',
  },
  tryThis: [
    'On "The error path", play "No cleanup" with the exception in Process: how many resources are still held at the end? Switch to "using" and play again.',
    'Set the exception to "Opening the DB". Which resources does each version have to release, and does the DB connection need releasing at all?',
    'On "Leak at scale", set the error rate to 5%, then 30%: how many requests pass before "Too many open files"? Then switch the handler to using.',
    'On "Release order", pick "Same as acquired" and find the step that turns red. Which resource is left unsupported?',
    'On "Finalizer vs Dispose", slide the GC time from tick 5 to "never" and watch whether request B succeeds in the bottom lane.',
  ],
  keyIdeas: [
    'The GC frees memory; it does not promise to free handles, locks or connections at any particular time.',
    '`using` is `try/finally` with the `Dispose` call written for you: it runs on every exit, exceptions included.',
    'Release in reverse order of acquisition, and make `Dispose` safe to call twice and unable to throw.',
    'A finalizer is a late safety net, not a plan: run `Dispose` yourself, at scope exit.',
  ],
  quiz: [
    {
      q: 'A handler opens a file, then a lock, then throws before reaching its `Dispose()` lines. With no `using` and no `finally`, what is still held?',
      options: ['The file and the lock', 'Nothing, the GC frees both', 'Only the lock', 'Only the file'],
      answer: 0,
      why: 'Both were acquired before the throw, and the `Dispose` calls below the throwing line never run. The GC reclaims memory when it chooses to, but it does not release a held lock.',
    },
    {
      q: 'What does a `using` statement compile down to, in effect?',
      options: ['A call to the garbage collector', 'A finalizer on the object', 'A try/finally that calls Dispose', 'A catch block that logs the error'],
      answer: 2,
      why: '`using` expands to `try { ... } finally { resource.Dispose(); }`. The `finally` is what makes it run on the error path as well.',
    },
    {
      q: 'Three resources are acquired as file, lock, connection. In what order should they be released?',
      options: ['File, lock, connection', 'Connection, lock, file', 'Any order, they are independent', 'Lock first, then the rest'],
      answer: 1,
      why: 'Later resources are usually built on earlier ones, so you take them down newest first, like popping a stack. Stacked `using` declarations do this by themselves.',
    },
    {
      q: 'The body of a `try` throws A, then the `finally` block throws B. In C#, which exception does the caller catch?',
      options: ['A, with B attached as suppressed', 'Both, as an AggregateException', 'Neither, the runtime swallows them', 'B: the cleanup exception replaces A'],
      answer: 3,
      why: 'In C# the second exception takes over and A is lost, which hides the real cause. Keep cleanup code from throwing: catch and log inside it.',
    },
    {
      q: 'Why is relying on a finalizer to close a file handle a bad plan?',
      options: [
        'It runs whenever the GC does, which may be late or never',
        'Finalizers run immediately, which closes files too early',
        'Finalizers cannot close handles',
        'A finalizer only runs if you call Dispose first',
      ],
      answer: 0,
      why: 'The GC runs on memory pressure, not on handle pressure, so a leaked handle can stay open long after the object is unreachable. Meanwhile another request fails with "file in use".',
    },
  ],
};

export default lesson;
