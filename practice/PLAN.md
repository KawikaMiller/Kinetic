# Curriculum (C#, ~2 hrs/day)

Weekdays: 2 hrs. Weekends: longer build blocks. One rest day a week; consistency beats heroics.

The single source of truth for the drill order is `src/drills/roadmap.ts`, shown in the app at `/#/practice`
(each drill names the Kinetic lesson to watch first). This file is the pacing and the C#-specific depth.

Each phase builds on the one before: don't skip ahead until the reviews due in `tracker.md` are clear.

## Phase 1: Arrays, strings & hash maps (weeks 1-2)
Lessons: two-pointers, sliding-window, prefix-sums, hash-table, big-o.
Drills: Two Sum, Valid Palindrome, Max Sum Subarray, Group Anagrams, Range Sum Query, Subarray Sum Equals K, then the three planned ones.
Habit: state Big-O for every solution, and predict the test result before running.

## Phase 2: Stacks, queues & searching (weeks 3-4)
Lessons: stack-queue, monotonic-stack, amortized-analysis, binary-search, sorting.
C# depth this phase: `Stack<T>`/`Queue<T>`, `Span<T>` basics (slices-and-views), LINQ cost and deferred execution (iterators-generators, linq-cost).

## Phase 3: Linked lists & your first build (week 5)
Lessons: linked-list-pointers, cycle-detection, lru-cache, value-vs-reference.
**Build:** LRU cache (Dictionary + LinkedList).

## Phase 4: Trees, heaps & tries (weeks 6-7)
Lessons: recursion, tree-traversals, trees-bst, heaps, tries.
C# depth: `PriorityQueue<TElement, TPriority>`, records, struct vs class, generics + constraints.
**Build:** min-heap from scratch.

## Phase 5: Graphs & backtracking (weeks 8-9)
Lessons: graph-search, topological-sort, union-find, backtracking, lexing-tokens, parsing-ast.
**Build:** tokenizer + recursive-descent expression parser.

## Phase 6: Dynamic programming & more patterns (weeks 10-11)
Lessons: dynamic-programming, edit-distance, greedy-algorithms, interval-basics, bit-manipulation, quickselect.

## Phase 7: Systems by hand (weeks 12-14)
Lessons: race-conditions, semaphores-condition-variables, async-await-coroutines, csharp-async-channels, ring-buffers, resource-cleanup, slices-and-views, sockets-api, write-ahead-log.
C# depth: `async`/`await` internals, `Task`, locks, `Channel<T>`, `IDisposable`, `Span<T>`.
**Builds:** thread-safe bounded queue; tiny HTTP server on raw sockets; key-value store with a write-ahead log.

## Phase 8: Engineering practice (ongoing from week 10, one per week)
Lessons: tdd, test-doubles, error-handling-models, dependency-injection, refactoring-code-smells, sql-basics, db-indexes, rate-limiting, caching-patterns.

## Phase 9: Interview mode (ongoing)
- Mixed timed sets (2 problems / 45 min), talking out loud
- System design, one per week, written up by hand: use the system-design-framework lesson, then URL shortener, rate limiter, chat, feed, cache
- Behavioral stories (STAR) for your real projects: use the star-stories lesson.
- Mock interviews: Claude plays interviewer, no hints unless asked

## Weekly checklist
- [ ] 8-10 problems solved, each with Big-O stated
- [ ] Reviews due in tracker.md cleared
- [ ] 1 build session advanced
- [ ] The Kinetic lesson watched before each new topic's first drill
- [ ] 1 read-real-code session (explain a BCL/library method back to Claude)
- [ ] 1 system-design write-up (from phase 9 on)
