# Tracker

Status: ✅ solved clean | 🟡 solved with hints | ❌ missed. Review dates = +3d, +10d, +30d from last attempt (shorten after a miss).

| Date | Problem | Topic | Status | Time | Big-O (mine) | Next review | Notes |
|------|---------|-------|--------|------|--------------|-------------|-------|
| 2026-12-08 | Two Sum | Hash map | 🟡 | not timed | O(n) time, O(n) space (brute: O(n²), O(1)) | 2026-12-11 (+3d), 2026-12-18, 2027-01-07 | 7/7 green. Needed L1 nudge to reach hash map. Key/value roles first swapped. Returned indices in wrong order, then fixed with Array.Sort instead of using the `value < i` invariant. Never gave a test prediction before running. |
| 2026-12-08 | Valid Palindrome | Two pointers | 🟡 | not timed | O(n) time, O(1) space | 2026-12-11 (+3d), 2026-12-18, 2027-01-07 | 16/16 green. Predicted all pass + Big-O before final run (first time). Bugs along the way: returned false when pointers met, `if` instead of `while` for skips, inverted `IsLetterOrDigit` check, guards tied to array ends instead of left/right. Open nit: put pointer guard first in `&&`. |
| 2026-12-08 | Max Sum Subarray (size k) | Sliding window | ✅ | not timed | O(n) time, O(1) space (brute: O(n·k)) | 2026-12-11 (+3d), 2026-12-18, 2027-01-07 | 13/13 first run, predicted before running. Hints only on design (brute-force Big-O is O(n·k) not O(n), validation was `k > 0` vs `k <= 0`). Review nits: redundant `left` var, `ArgumentOutOfRangeException(string)` treats arg as paramName, `Math.Max`, int overflow. |
| 2026-12-08 | Group Anagrams | Hash map (key design) | 🟡 | not timed | O(n·m log m) time, O(n) space (said O(n) time, O(1) space first) | 2026-12-11 (+3d), 2026-12-18, 2027-01-07 | 9/9 green, clean build, final version. Needed hints on key choice (sum of char codes collides), `char[].ToString()` returns type name, array-as-key = reference equality. Fixed after review: `string[]` append copied O(g²) (now `IList<string>`), TryGetValue inline in `if`, redundant `map[key] = value` after in-place Add. Time/space initially swapped: time O(n·m log m), space O(n·m). |
| 2026-12-09 | Range Sum Query (Immutable) | Prefix sums | 🟡 | ~1 hr, off and on | O(n) constructor, O(1) query, O(n) space (brute: O(q·n)) | 2026-12-12 (+3d), 2026-12-19, 2027-01-08 | 16/16 green, predicted all-pass before running. Needed the concept explained (L2: what a prefix sum is) and the idea of precomputing per position, not just the total. Initially suggested a suffix-sum idea (valid). Off-by-one on the formula twice (`P[right]` vs `P[right+1]`). Code review fixes: `Append` doesn't mutate an array, loop used `nums[i]` instead of `nums[i-1]`, `int` -> `long`, no validation, `ArgumentOutOfRangeException(string)` is paramName (repeat of Day 1 nit), 'OR' vs 'AND' in message. Open nits: `readonly` field, `ArgumentNullException.ThrowIfNull`. Coach note: I mis-confirmed a hand-built table entry (P[3]=1, not -1); caught later. |
| 2026-12-10 | Subarray Sum Equals K | Prefix sums + hash map | 🟡 | not timed (long, many rounds) | O(n) time, O(n) space (brute: O(n²) time, O(1) space; said O(n²) space at first) | 2026-12-13 (+3d), 2026-12-20, 2027-01-09 | 13/13 green after fixes. Heavy hints: needed the road-trip analogy and a visual artifact to land the idea. Misses: sign (`k - P[j]`), stored key vs lookup key mixed up, `nums[i]` used instead of a running prefix, wrote count under the lookup key, `{0:0}` start made add-first pass `[0,0,0]` by coincidence. Table work: lookup-first with `{0:1}` start is right for any k; add-first overcounts by one per step when k=0 (self-match = empty subarray). Comments/naming fixed. Skipped by choice (revisit at review): null guard, int overflow decision, map-size follow-up (distinct prefix sums, not repeated elements; `[1,2,3]` gives 4 keys). Typo `occurences` still in identifiers. Never predicted before first run. |
| 2026-12-13 | Valid Parentheses | Stack | 🟡 | ~1 hr, off and on | O(n) time, O(n) space (predicted correctly up front) | 2026-12-16 (+3d), 2026-12-23, 2027-01-12 | 18/18 green (added `"(])"` to suite). Design right from the start (stack of openers). Misses: compared `char` to `"("` string literal (always false, so every input returned true); no failure path on a mismatched closer (passed `"(]"` only because the opener was left on the stack, false positive on `"(])"`); ran tests before predicting (4th time). Refactored to closer->opener `Dictionary` + `TryPeek`. Explain-back: said stack is FIFO and queue is FILO (backwards, corrected). Open nits: unused `found`, `peeked == true`, names `f`/`p`, dictionary rebuilt per call (`static readonly`), try `TryPop`. |
| 2026-12-14 | Daily Temperatures | Monotonic stack | 🟡 | ~1 hr incl. hints | O(n²) time / O(1) space brute; O(n) time, O(n) space (all correct, first try) | 2026-12-17 (+3d), 2026-12-24, 2027-01-13 | 15/15 green on first run, predicted all-pass. Needed an L1 nudge to find the pattern (stack of waiting days, newest on top) and the idea to store indices, not temperatures. Hand-answer miss: said `[30,60,90]` -> `[1,1,1]` (last day is always 0). Missed that 72 was still waiting when 76 arrived (stack was `[75,72]`). Refactored from `Push(0)` + `canPeek` juggling to a single `while (TryPeek(...) && cond)` loop. Explain-back: O(n) needs the amortized argument (each index pushed once, popped at most once); safe-to-stop reasoning correct (stack is non-increasing, so if the top isn't cooler nothing below is). Open nits: name `p`, `dotnet format`. Also: the stub's doc comment initially gave away the answer (coach error, fixed). |
| 2026-12-17 | LRU Cache (Build 1) | Dictionary + LinkedList | 🟡 | ~2 sessions, many rounds | O(1) time `TryGet`/`Put`; space O(capacity) (said O(1) first, corrected; gave correct answer in explain-back) | 2026-12-20 (+3d), 2026-12-27, 2027-01-16 | 16/16 green. Design (dictionary key -> node, doubly linked list, head = least recent) was right from the start. Needed L1-L2 hints. Misses: thought a linked list always means walking from the head (it is only the find that walks; removing a held node is O(1)); thought the key meant a position; `TryGet` didn't move the node, then moved a NEW node and left the map pointing at a detached one (second `TryGet` would throw); `Put` for an existing key was patched branch by branch (duplicate node, wrongly evicted when full) instead of one existence check first; dropping the `Count == 0` branch broke every `Put` (`First` null in the evict path). Explain-back: could not say why the node holds the key (it is for `_map.Remove(oldHead.Value.Key)` on eviction), first said it was for the lookup in `Put`. Prediction habit: done correctly on the final runs, skipped on earlier ones. Open nits: `outValue = value;` dead assignment (line 65), commented-out field, second map lookup for `ValueRef`, extract a move-to-end helper (optional). |

## Concepts I got wrong (revisit)
- Big-O: brute-force space is O(1), not O(log n). O(log n) means repeated halving. Test: "double the input, does extra memory change?"
- Hash map: key = what you look up by (the number), value = what you want back (the index)
- Check-then-insert order prevents reusing the same element
- C# digit separators (`200_000`) are valid
- Habit: predict the test result and Big-O BEFORE running tests (skipped 3 times on Two Sum, ~5 on Valid Palindrome; done correctly on the final run)
- Two pointers: stop = `left >= right`, loop-continue = `left < right`. Skip junk with `while`, not `if`. Skip loops are guarded by the other pointer, not array ends.
- Nested loop ≠ automatically O(n²): it's quadratic only if the inner pointer restarts each outer step. Two pointers that never reset do ≤ n total moves (explained back correctly, day 1)
- Dictionary key must compare by content: string yes, array no. Summing char codes collides ("ad" vs "bc").
- `array.ToString()` gives the type name, not the contents.
- Nullable flow: call `TryGetValue` directly in the `if` so the compiler knows the out value is non-null when true.
- Big-O can have two variables (O(n·m)); sorting a word is O(m log m).
- Hand-trace small inputs (`"ab"`, `"a"`, `".,"`) before running: it would have caught the inverted skip condition

- Prefix sum: `P[i]` = sum of the first i elements (`nums[0..i-1]`), length n+1 with `P[0]=0`. Build with `P[i] = P[i-1] + nums[i-1]`. Inclusive range sum = `P[right+1] - P[left]`.
- LINQ `Append` returns a new sequence and doesn't mutate; arrays are fixed-size, so allocate n+1 up front.
- `ArgumentOutOfRangeException(string)` treats the string as paramName: use `(nameof(x), "message")`. (Repeat from Day 1.)
- Verify hand-built tables against the expected answer before coding; a wrong table entry cost a round of confusion.
- Brute-force space is O(1) (a running sum), not O(n²): repeated arithmetic costs time, not space. (Missed again on Day 3.)
- Prefix sum + map: stored key = prefix value, value = count of times seen, lookup key = `P[j] - k`. Start the map as `{0: 1}` (empty prefix). Look up BEFORE adding `P[j]`: adding first lets `P[j]` find itself (zero-length subarray), visible when k = 0.
- Testing only k = 0 can hide a bug: a wrong design can pass because of the self-match.
- Space of a map = number of DISTINCT keys, not total occurrences (worst case all prefixes distinct: O(n); best case all the same: O(1)).

- Stack = LIFO (last in, first out): the most recently opened bracket must close first. Queue = FIFO. Brackets nest, so the *latest* opener is the one to match: a queue would hand back the oldest, a counter can't tell `(` from `[`.
- A char literal is `'('`; `"("` is a string. `char.Equals(char, string)` silently compares as objects and is always false.
- Passing tests != correct. If a failure path is missing, a case can pass by accident (left-over state). Trace inputs the suite doesn't have.
- Warm-up (12-13) corrections: Group Anagrams time is O(n·m log m), space O(n·m); add-first bug in Subarray Sum only shows when k = 0; `int` overflow wraps silently (unchecked), it is not a memory problem; Two Sum key = the number, value = its index, check before insert so an element can't match itself.

- Monotonic stack: keep indices of days still waiting; temperatures on the stack never increase bottom to top. While today beats the top, pop and record `i - popped`. Stop at the first top that isn't cooler. Days never popped stay 0.
- Amortized O(n): `while` inside `for` is fine when each element enters and leaves the stack at most once (total pops <= n). Quadratic only if the inner work restarts.
- Hand-check the last element: nothing comes after it, so its "next warmer" answer is always 0.

- LRU = dictionary (key -> node, O(1) find) + doubly linked list (order, O(1) move/remove of a node you already hold). A linked list only walks to FIND by position; unlinking a held node is two pointer changes. List node stores `(key, value)` so eviction can `Remove` the dictionary entry from just the head node.
- A key is an identifier you look things up by, not a position. Node position changes with recency; the key never does.
- Existing-key check goes FIRST in `Put` (update + move, no eviction, count unchanged). Eviction only for a NEW key when full. Patching each branch separately leaves bugs in the others.
- Reuse the node you hold (`Remove(node)` then `AddLast(node)`); creating a new node leaves the map pointing at a detached one.
- Space of a bounded cache is O(capacity), not O(1): bounded is not constant.
- `TryGetValue(key, out var x)` directly in the `if` (inferred `var`): the compiler only links non-null-when-true to the call in the condition, and an explicit non-nullable declared type warns (CS8600).
- Refactor in small steps, run tests after each. A deleted special case (`Count == 0`) broke every `Put`.

## Day log
- **Day 1 (2026-12-08):** 4 drills, all green: Two Sum 🟡, Valid Palindrome 🟡, Max Sum Subarray ✅, Group Anagrams 🟡. No build started. Explain-back done.
  - Biggest weak spot: Big-O (time vs space, `log` from sorting, nested loops that don't restart, multi-variable like n·m). Self-identified.
  - Day 2 plan: warm-up review of the four drills' key ideas, then a new problem; state Big-O in chat before pasting code. Optional: replace the sorted key in Group Anagrams with a letter-count key and compare.
  - Open item: Max Sum Subarray overflow (`int` -> `long`), not yet implemented.

- **Day 2 (2026-12-09):** Range Sum Query 🟡 (16/16). Predicted and stated Big-O before running. No build started yet.
  - Next: Subarray Sum Equals K (prefix sums + hash map) ties Day 1 and Day 2 together; or stacks/monotonic stack per PLAN.md.
  - Open items: Max Sum Subarray `int` -> `long`; Group Anagrams letter-count key variant.

- **Day 3 (2026-12-10):** Subarray Sum Equals K 🟡 (13/13). Long session: concept needed analogy + visual (artifact built). Explain-back: "marker you stand on can't be a start, it would be measuring 0" (correct idea: zero-length subarray).
  - Next: add review cleanup for Subarray Sum (comments, naming, overflow, null). Warm-up reviews due 12-11: Two Sum, Valid Palindrome, Max Sum Subarray, Group Anagrams.
  - Open items: Max Sum Subarray `int` -> `long`; Group Anagrams letter-count key variant; Range Sum Query `readonly` + `ThrowIfNull`.

- **Day 4 (2026-12-13):** gap of 2 days (12-11, 12-12 skipped), 6 reviews overdue. Cold warm-up 🟡: Big-O slips repeated (Group Anagrams time), overflow reason wrong, add-first claim too broad. Valid Parentheses 🟡 (18/18). Explain-back had FIFO/LIFO swapped (corrected).
  - Next: Daily Temperatures (monotonic stack) or LRU build. Still owed: cold re-solve of Subarray Sum, warm-up reviews of the other 5 (not re-solved, just explained).
  - Open items: Max Sum Subarray `int` -> `long`; Group Anagrams letter-count key; Range Sum Query `readonly` + `ThrowIfNull`; Valid Parentheses nits above.

- **Day 4 (continued, 2026-12-14):** Daily Temperatures 🟡 (15/15, predicted). Explain-back done.
  - Prediction habit: all-pass prediction given before the run on Daily Temperatures; slipped on Valid Parentheses.
  - Next: LRU build, or cold re-solve of Subarray Sum. Reviews due: Valid Parentheses 12-16, Daily Temperatures 12-17.

- **Day 5 (2026-12-16/17):** LRU Cache build 🟡 (16/16). Explain-back: Big-O and why `TryGet` moves the node correct; why the node stores the key needed a correction.
  - Next: reviews due 12-16 Valid Parentheses, 12-17 Daily Temperatures, 12-20 Subarray Sum + LRU. Cold re-solve of Subarray Sum still owed. Then Phase 1 next topic: queues / binary search.
  - Open items: Max Sum Subarray `int` -> `long`; Group Anagrams letter-count key; Range Sum Query `readonly` + `ThrowIfNull`; LRU nits above.

## Day streak
Started: 2026-12-08
