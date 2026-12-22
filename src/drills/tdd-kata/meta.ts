import type { DrillMeta } from '../types.ts';

export default {
  id: 'tdd-kata',
  lessonId: 'tdd',
  title: 'A Test-Driven Kata',
  entry: 'add',
  difficulty: 'warm-up',
  prompt: [
    '`add(text)` takes a string of whole numbers and returns their sum. The rules arrive one step at a time: the tests are numbered, and each step adds one rule.',
    'Work the steps in order. Run the tests, pick the first red one, make it pass with the smallest change you can, then tidy up while everything that was green stays green. Only then read the next one.',
    'The rules: empty text is 0. Numbers are separated by commas or newlines. A first line of the form `//;` declares a different separator to use instead of the comma (newlines still separate). Longer separators are written in brackets, `//[***]`, and several can be declared, `//[*][%]`. Where two declared separators both fit at the same spot, the longer one is meant.',
    'Negative numbers are not allowed: throw an `Error` whose message contains every negative number that was passed. Numbers above 1000 are ignored.',
  ],
  examples: [
    { call: 'add("")', returns: '0' },
    { call: 'add("1\\n2,3")', returns: '6' },
    { call: 'add("//;\\n1;2")', returns: '3' },
    { call: 'add("2,1001")', returns: '2', note: '1001 is above 1000, so it is left out' },
    { call: 'add("//[*][%]\\n1*2%3")', returns: '6' },
  ],
  constraints: [
    'Apart from negative numbers, the text is always well formed: no empty entries, no spaces, no trailing separator.',
    'A separator never contains a digit, `-`, `[`, `]` or a newline. It may be any other characters.',
    '1000 still counts. 1001 does not.',
  ],
  think: [
    'Before each step: what is the smallest change that turns the next red test green?',
    'After each green: is there anything you would be embarrassed to show a colleague?',
    'Which earlier tests protect you when you change how the text is split?',
  ],
  hints: [
    'When a new step feels hard, is it the new rule that is hard, or the shape of the code you already have?',
    'Red, green, refactor: change behaviour only to satisfy a failing test, and change structure only while every test passes. A tidy separation between reading the header, splitting the body and applying the number rules makes the later steps small.',
  ],
  csharp: 'practice/Drills/Craft/TddKata.cs',
} satisfies DrillMeta;
