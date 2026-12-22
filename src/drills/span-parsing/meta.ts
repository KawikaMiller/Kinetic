import type { DrillMeta } from '../types.ts';

export default {
  id: 'span-parsing',
  lessonId: 'slices-and-views',
  title: 'Parse Without Allocating',
  entry: 'sumFor',
  difficulty: 'stretch',
  prompt: [
    'A line holds entries separated by `;`, each written `key=value`. Return the sum of the values of every entry whose key is exactly `name`, without copying any of the text into new strings.',
    'The line arrives as a `TextView`, a window onto the text. `length`, `codeAt(i)`, `indexOf(char, from?)`, `equals(text)` and `slice(start, end?)` (a narrower window) copy nothing. `toString()` makes a copy, and is the only allowed way to get text out of the view: don\'t assemble strings from `codeAt`. The view is faked, and the tests can only count copies made by `toString()`.',
    'A key is one or more characters other than `;` and `=`. A value is an optional `-` followed by one or more digits. Empty entries (as in `a=1;;a=2;`) are skipped.',
    'Any other entry makes the whole line invalid, whether or not its key matches: throw an error.',
  ],
  examples: [
    { call: 'sumFor("cpu=4;mem=16;cpu=2", "cpu")', returns: '6' },
    { call: 'sumFor("a=-5;;b=1;", "a")', returns: '-5' },
    { call: 'sumFor("a=1", "A")', returns: '0', note: 'keys are case-sensitive' },
    { call: 'sumFor("a=1;b=x", "a")', returns: 'throws' },
  ],
  constraints: [
    'Valid lines must be handled with no calls to `toString()` (including hidden ones, such as joining a view to a string).',
    'Each value fits in a 32-bit integer, and the sum is a safe integer.',
    'One pass-worth of work: the biggest test has 200,000 entries.',
  ],
  think: ['What do you need to know about an entry, and which of it can you learn without making a string?', 'How would you get a number out of characters yourself?'],
  hints: [
    'A string turns into a number one digit at a time. If you have read `4` and `2`, how do you combine them into 42?',
    'Work with positions: find where each entry and its `=` are, compare the key in place with `equals`, and build the number from the character codes of its digits.',
  ],
  csharp: 'practice/Drills/Systems/RecordSum.cs',
} satisfies DrillMeta;
