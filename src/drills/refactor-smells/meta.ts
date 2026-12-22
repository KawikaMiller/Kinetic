import type { DrillMeta } from '../types.ts';

export default {
  id: 'refactor-smells',
  lessonId: 'refactoring-code-smells',
  title: 'Refactor the Smelly Code',
  entry: 'parkingReceipt',
  difficulty: 'core',
  prompt: [
    'The starter shows `legacyReceipt`, a parking garage\'s billing code. It works, and nobody wants to touch it. A new rule is coming: the garage will keep adding kinds of vehicle, and each must be a matter of data, not of editing the billing code.',
    'Write `parkingReceipt(stays, extraTariffs)` so that it does everything `legacyReceipt` does, and also bills any kind described in `extraTariffs`. A tariff is `{ label, perHour, maxFee, points }`. An extra tariff with the name of a built-in kind replaces it for that call only.',
    'The rules the old code follows: 15 minutes or less is free; after that each started hour is charged, up to the kind\'s maximum for the stay. A lost ticket adds 1500 on top, even on a free stay. A stay earns its kind\'s points only when the parking itself cost something. With 3 or more stays, 10% of the sum is taken off, rounded down to a whole cent. Money is in cents.',
    'The result is `{ lines, discount, total, points }`, with one line per stay, in order: the plate, the label and the fee before discount, as in `"AB1 Car $6.00"`.',
  ],
  examples: [
    { call: 'parkingReceipt([{ plate: "AB1", kind: "car", minutes: 61 }])', returns: '{ lines: ["AB1 Car $6.00"], discount: 0, total: 600, points: 2 }' },
    { call: 'parkingReceipt([{ plate: "B2", kind: "bicycle", minutes: 90 }], { bicycle: { label: "Bicycle", perHour: 50, maxFee: 200, points: 5 } })', returns: '{ lines: ["B2 Bicycle $1.00"], discount: 0, total: 100, points: 5 }' },
  ],
  constraints: [
    'A kind with no tariff, or `minutes` that is negative or not a whole number, throws an `Error`.',
    'Neither argument is modified, and one call never affects the next.',
    '`legacyReceipt` is there to read. Your function must stand on its own: the tests supply their own expectations.',
  ],
  think: [
    'Name each smell you can see in the old code before you change anything.',
    'Which things differ between kinds, and which rules are the same for all of them?',
    'Check your version when you are done: if the free period changed from 15 minutes, how many places would you edit? How many for a change to the lost-ticket fee?',
    'In a real codebase, what would you want in place before touching this?',
  ],
  hints: [
    'If you lined up the three branches side by side, what would be left after removing everything they share?',
    'Replace conditional with data: one table of tariffs and one billing path that reads it. Extract small named functions for a single stay and for the whole receipt, keeping tests green as you go.',
  ],
  csharp: 'practice/Drills/Craft/RefactorSmells.cs',
} satisfies DrillMeta;
