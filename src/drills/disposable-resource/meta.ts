import type { DrillMeta } from '../types.ts';

export default {
  id: 'disposable-resource',
  lessonId: 'resource-cleanup',
  title: 'A Disposable Resource',
  entry: 'BatchWriter',
  difficulty: 'core',
  prompt: [
    'Build a writer that collects lines and sends them to a `sink` in batches. The writer owns the sink: it must close it when the writer itself is disposed, so nothing is leaked and nothing is lost.',
    'The sink is faked: `send(lines)` takes one batch and may throw, `close()` releases it. The tests record every batch and every close.',
    '`add(line)` keeps the line, and sends the waiting lines whenever there are `batchSize` or more of them. `flush()` sends whatever is waiting now (nothing if nothing is waiting). `dispose()` sends what is waiting and closes the sink.',
    'If a send fails, the error reaches the caller and the unsent lines are kept, so that a later send includes them, in order.',
    'The sink must be closed exactly once, even when the last send inside `dispose()` fails (that error still reaches the caller, and the lines are then lost). Calling `dispose()` again does nothing. After `dispose()`, `add` and `flush` throw.',
    'The constructor takes `sink` and `batchSize`, a whole number of at least 1: otherwise throw, and leave the sink alone.',
  ],
  examples: [
    { call: 'batchSize 2: add("a"), add("b"), add("c")', returns: 'one batch sent: ["a", "b"]; "c" is waiting' },
    { call: 'then dispose()', returns: 'sends ["c"], then closes the sink' },
    { call: 'then dispose() again, and add("d")', returns: 'nothing happens, then add throws' },
  ],
  constraints: ['No empty batches.', 'A batch never holds more than `batchSize` lines unless earlier sends failed; then all the waiting lines may go in one batch or in several.'],
  think: ['List every way a call to `dispose()` can end. Is the sink closed on each of them?', 'What state does a failed send leave behind?'],
  hints: [
    'What happens to the line after `send` if `send` throws? And what about the lines you were about to forget?',
    'Cleanup that must run on every path belongs where an exception cannot skip it (`finally`), with a flag so it happens only once. Forget lines only after the send has succeeded.',
  ],
  csharp: 'practice/Drills/Systems/BatchWriter.cs',
} satisfies DrillMeta;
