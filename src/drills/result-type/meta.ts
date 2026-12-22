import type { DrillMeta } from '../types.ts';

export default {
  id: 'result-type',
  lessonId: 'error-handling-models',
  title: 'A Result Type',
  entry: 'Result',
  difficulty: 'core',
  prompt: [
    'Build a type for "this worked and here is the value, or it failed and here is why", so failure travels as an ordinary return value instead of an exception.',
    'Make one with `Result.ok(value)` or `Result.err(error)`. `isOk` says which it is. `value` and `error` read the contents, and throw an `Error` when you ask for the side that is not there.',
    '`map(f)` turns an ok value into `f(value)`. `andThen(f)` is for a step that can itself fail: `f` returns a `Result`, and that is the outcome. `mapError(f)` changes the error. In all three, the side they are not about passes through untouched and `f` is not called.',
    '`unwrapOr(fallback)` gives the value, or the fallback. `match(onOk, onErr)` calls exactly one of the two and returns what it returned.',
    '`Result.attempt(f)` calls `f` and returns ok with its return value, or err with whatever it threw. `Result.all(results)` returns ok with the list of values when all are ok, otherwise the first error in list order.',
  ],
  examples: [
    { call: 'Result.ok(2).map((n) => n * 10).unwrapOr(0)', returns: '20' },
    { call: 'Result.err("empty").map((n) => n * 10).unwrapOr(0)', returns: '0', note: 'the function was never called' },
    { call: 'Result.all([Result.ok(1), Result.err("a"), Result.err("b")]).error', returns: '"a"' },
  ],
  constraints: [
    'Results do not change once made: every operation returns a result and leaves the original alone.',
    '`undefined`, `0` and `""` are perfectly good values and errors.',
    'Only `attempt` catches. A function passed to `map`, `andThen`, `mapError` or `match` that throws is a bug, and the exception goes to the caller.',
  ],
  think: [
    'With exceptions, what does a function\'s signature tell you about how it can fail? What would it tell you with this type?',
    'When five steps run one after another and the second fails, what should the other three do?',
  ],
  hints: [
    'How will an object know which of the two it is, when the value itself may be `undefined` or `0`?',
    'This is a tagged union with two cases. Each operation looks at the tag and either applies the function to its own side or hands back the other side unchanged.',
  ],
  csharp: 'practice/Drills/Craft/ResultType.cs',
} satisfies DrillMeta;
