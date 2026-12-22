# Practice backlog

What the hands-on practice curriculum (`src/drills/roadmap.ts`, `practice/PLAN.md`) needed from Kinetic. No lesson is currently missing.

## Added for the practice curriculum

| Lesson | Why the drills needed it |
| --- | --- |
| `linked-list-pointers` | `arrays-linked-lists` covers cost only; reversing, splicing and merging need the order of pointer assignments. |
| `resource-cleanup` | `using`, `finally` and `Dispose` on the error path; `memory-leaks` and `garbage-collection` cover memory, not handles and locks. |
| `slices-and-views` | `Span<T>`, `Substring` and slicing: when a slice copies and when it aliases. |
| `system-design-framework` | The order of a system-design conversation, with a URL shortener worked end to end. |
| `interval-basics` | Overlap, merging and inserting, ahead of the dynamic-programming phase (`sweep-line` is tier 3). |
| `linq-cost` | Multiple enumeration and what `ToList()` costs; `iterators-generators` covers only deferred execution. |
| `csharp-async-channels` | `await` as a state machine, `SynchronizationContext` and a bounded `Channel<T>`, for phase 7. |
| `star-stories` | A story canvas for the behavioral part of phase 9. |

## How a planned drill becomes a built one

1. The coach scaffolds the C# stub and xUnit tests in `practice/Drills/`.
2. The same session adds `src/drills/<id>/{meta,cases,starter}.ts` (see `practice/CLAUDE.md`) and `npm test` proves the starter solves nothing.
3. The learner solves it in either language; `tracker.md` records the result.
