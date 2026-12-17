# Practice backlog

What the hands-on practice curriculum (`src/drills/roadmap.ts`, `practice/PLAN.md`) still needs from Kinetic.

## Added for the practice curriculum

| Lesson | Why the drills needed it |
| --- | --- |
| `linked-list-pointers` | `arrays-linked-lists` covers cost only; reversing, splicing and merging need the order of pointer assignments. |
| `resource-cleanup` | `using`, `finally` and `Dispose` on the error path; `memory-leaks` and `garbage-collection` cover memory, not handles and locks. |
| `slices-and-views` | `Span<T>`, `Substring` and slicing: when a slice copies and when it aliases. |
| `system-design-framework` | The order of a system-design conversation, with a URL shortener worked end to end. |

## Still missing

- **Behavioral stories (STAR).** Phase 9 of the plan has no lesson. A visual idea: a story canvas that checks a draft for situation, task, action and measurable result.
- **C# `Channel<T>` and async internals.** `async-await-coroutines` is language-neutral. A C#-specific scene (state machine, `SynchronizationContext`, `Channel<T>` as a bounded queue) would serve phase 7.
- **Intervals at tier 1 or 2.** Merge intervals is taught inside `sweep-line` (tier 3). A short tier-2 entry lesson would put it before the dynamic-programming phase.
- **LINQ cost.** Deferred execution is in `iterators-generators`; multiple enumeration and `ToList()` costs are not.

## How a planned drill becomes a built one

1. The coach scaffolds the C# stub and xUnit tests in `practice/Drills/`.
2. The same session adds `src/drills/<id>/{meta,cases,starter}.ts` (see `practice/CLAUDE.md`) and `npm test` proves the starter solves nothing.
3. The learner solves it in either language; `tracker.md` records the result.
