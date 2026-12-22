import type { DrillMeta } from '../types.ts';

export default {
  id: 'fake-vs-mock',
  lessonId: 'test-doubles',
  title: 'Fake, Stub or Mock?',
  entry: 'makeDoubles',
  difficulty: 'core',
  prompt: [
    'The starter holds a finished sign-up service, `register`, with three dependencies: a source of confirmation codes, a user store and a mailer. You are testing it without the real things, so write the three stand-ins. Leave the service as it is.',
    '`makeDoubles(cannedCodes)` returns `{ codes, users, mailer }`, fresh each time.',
    '`codes` is a **stub**: `next()` hands out the canned codes in order, and throws once they are used up.',
    '`users` is a **fake**: a small but working in-memory store. `find(email)` returns the user or `undefined`, `add(user)` stores one and throws if that email is already stored, `count()` says how many there are. Like a real database, it keeps its own copy: changing an object you passed in or got back does not change what is stored.',
    '`mailer` is a **mock**: `expect(to, containing)` announces one mail that must be sent to `to` with `containing` somewhere in its text. `send(to, text)` uses up one matching expectation, and throws if there is none. `verify()` throws if any expected mail was never sent, or if any unexpected send was ever attempted, even one whose error the caller caught.',
  ],
  examples: [
    { call: 'const d = makeDoubles(["1234"]); d.mailer.expect("a@x.io", "1234"); register(d, "a@x.io"); d.mailer.verify()', returns: 'passes quietly' },
    { call: 'const d = makeDoubles([]); d.mailer.expect("a@x.io", "1234"); d.mailer.verify()', returns: 'throws', note: 'the mail was never sent' },
  ],
  constraints: [
    'Emails match exactly (case matters).',
    'Each expectation is used up by exactly one send. Announce the same mail twice to allow two.',
    'The tests run the real service with your doubles, and also misuse them the way a broken service would. The misuse must get caught.',
  ],
  think: [
    'For each of the three, what does a test need from it: an answer, working behaviour, or a record of what happened?',
    'Which of the three would let a test pass when the service is broken, if you wrote it too forgivingly?',
  ],
  hints: [
    'Ask of each stand-in: who decides whether the test failed, the test\'s own assertions or the stand-in itself?',
    'A stub returns prepared answers, a fake is a simpler real implementation, and a mock carries expectations and judges the calls itself. A mock has to remember what went wrong, because the code under test may swallow its exception.',
  ],
  csharp: 'practice/Drills/Craft/FakeVsMock.cs',
} satisfies DrillMeta;
