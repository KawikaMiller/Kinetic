import type { DrillMeta } from '../types.ts';

export default {
  id: 'async-fan-out',
  lessonId: 'async-await-coroutines',
  title: 'Async Fan-Out with a Limit',
  entry: 'mapWithLimit',
  difficulty: 'core',
  prompt: [
    'Run an async `work(item)` for every item, with no more than `limit` calls unfinished at any moment, and resolve with the results in the same order as the items.',
    'Keep it busy: calls start in item order, and whenever one finishes and items are left, the next one starts without waiting for the others.',
    'If a call rejects, the returned promise rejects with that error (at once, or after the calls already running have finished), and no further calls are started.',
    'If `limit` is not a whole number of at least 1, reject or throw.',
    'The tests fake the slow work: each call they give you stays unfinished until the test decides to finish it.',
  ],
  examples: [
    { call: 'mapWithLimit([1, 2, 3], 2, work)', returns: 'calls for 1 and 2 start; 3 starts when either finishes' },
    { call: 'call 2 finishes first', returns: 'the results are still in the order of 1, 2, 3' },
    { call: 'mapWithLimit([], 3, work)', returns: '[]', note: 'work is never called' },
  ],
  constraints: ['Do not modify `items`.', 'As many calls as allowed are running at all times while items remain.'],
  think: ['After one call finishes, what decides which item runs next, and who starts it?', 'What should happen to the other calls when one fails?'],
  hints: [
    'Starting items in groups of `limit` and waiting for the whole group is nearly right. What happens when one call in a group is much slower than the rest?',
    'Run `limit` independent async loops that each repeatedly claim the next unstarted item, and wait for all of them.',
  ],
  csharp: 'practice/Drills/Systems/FanOut.cs',
} satisfies DrillMeta;
