/**
 * The order to practise in. Each phase builds on the one before it, and every item names the Kinetic
 * lesson to watch first. An item is playable once `src/drills/<id>/` exists; the rest are planned,
 * and the coach scaffolds the next one each session (see practice/CLAUDE.md).
 */

export type ItemKind = 'drill' | 'build' | 'write-up';

export interface RoadmapItem {
  /** Drill folder name once built (`src/drills/<id>`). */
  id: string;
  title: string;
  /** The lesson that teaches the idea (a `TOPICS` id). */
  lessonId: string;
  kind?: ItemKind;
}

export interface Phase {
  n: number;
  name: string;
  blurb: string;
  items: RoadmapItem[];
}

export const PHASES: Phase[] = [
  {
    n: 1,
    name: 'Arrays, strings & hash maps',
    blurb: 'Scan once and remember what you need. The patterns behind most easy and medium problems.',
    items: [
      { id: 'two-sum', title: 'Two Sum', lessonId: 'hash-table' },
      { id: 'valid-palindrome', title: 'Valid Palindrome', lessonId: 'two-pointers' },
      { id: 'max-sum-subarray', title: 'Max Sum Subarray of Size K', lessonId: 'sliding-window' },
      { id: 'group-anagrams', title: 'Group Anagrams', lessonId: 'hash-table' },
      { id: 'range-sum-query', title: 'Range Sum Query', lessonId: 'prefix-sums' },
      { id: 'subarray-sum-equals-k', title: 'Subarray Sum Equals K', lessonId: 'prefix-sums' },
      { id: 'longest-substring-no-repeat', title: 'Longest Substring Without Repeats', lessonId: 'sliding-window' },
      { id: 'product-except-self', title: 'Product of Array Except Self', lessonId: 'prefix-sums' },
      { id: 'merge-sorted-array', title: 'Merge Sorted Array', lessonId: 'two-pointers' },
    ],
  },
  {
    n: 2,
    name: 'Stacks, queues & searching',
    blurb: 'Order matters: what goes in, what comes out, and finding things without looking at everything.',
    items: [
      { id: 'valid-parentheses', title: 'Valid Parentheses', lessonId: 'stack-queue' },
      { id: 'daily-temperatures', title: 'Daily Temperatures', lessonId: 'monotonic-stack' },
      { id: 'min-stack', title: 'Min Stack', lessonId: 'stack-queue' },
      { id: 'queue-from-stacks', title: 'Queue from Two Stacks', lessonId: 'amortized-analysis' },
      { id: 'binary-search', title: 'Binary Search', lessonId: 'binary-search' },
      { id: 'search-rotated-array', title: 'Search in a Rotated Array', lessonId: 'binary-search' },
      { id: 'min-eating-speed', title: 'Minimum Eating Speed', lessonId: 'binary-search' },
      { id: 'merge-sort', title: 'Merge Sort from Scratch', lessonId: 'sorting' },
    ],
  },
  {
    n: 3,
    name: 'Linked lists & your first build',
    blurb: 'Rewire lists in place, then build your first cache.',
    items: [
      { id: 'reverse-linked-list', title: 'Reverse a Linked List', lessonId: 'linked-list-pointers' },
      { id: 'merge-two-lists', title: 'Merge Two Sorted Lists', lessonId: 'linked-list-pointers' },
      { id: 'remove-nth-from-end', title: 'Remove Nth Node From End', lessonId: 'linked-list-pointers' },
      { id: 'linked-list-cycle', title: 'Linked List Cycle', lessonId: 'cycle-detection' },
      { id: 'lru-cache', title: 'LRU Cache', lessonId: 'lru-cache', kind: 'build' },
    ],
  },
  {
    n: 4,
    name: 'Trees, heaps & tries',
    blurb: 'Recursion on branching structures, then the structures that keep the best item on top.',
    items: [
      { id: 'max-depth', title: 'Maximum Depth of a Tree', lessonId: 'recursion' },
      { id: 'level-order', title: 'Level-Order Traversal', lessonId: 'tree-traversals' },
      { id: 'validate-bst', title: 'Validate a BST', lessonId: 'trees-bst' },
      { id: 'kth-largest', title: 'Kth Largest Element', lessonId: 'heaps' },
      { id: 'implement-trie', title: 'Implement a Trie', lessonId: 'tries' },
      { id: 'min-heap', title: 'Min-Heap from Scratch', lessonId: 'heaps', kind: 'build' },
    ],
  },
  {
    n: 5,
    name: 'Graphs & backtracking',
    blurb: 'Walk a graph, order its dependencies, try every option and undo.',
    items: [
      { id: 'number-of-islands', title: 'Number of Islands', lessonId: 'graph-search' },
      { id: 'shortest-path-grid', title: 'Shortest Path in a Grid', lessonId: 'graph-search' },
      { id: 'course-schedule', title: 'Course Schedule', lessonId: 'topological-sort' },
      { id: 'connected-components', title: 'Connected Components', lessonId: 'union-find' },
      { id: 'subsets-permutations', title: 'Subsets and Permutations', lessonId: 'backtracking' },
      { id: 'expression-parser', title: 'Tokenizer and Expression Parser', lessonId: 'parsing-ast', kind: 'build' },
    ],
  },
  {
    n: 6,
    name: 'Dynamic programming & more patterns',
    blurb: 'Problems where a little thought saves a great deal of work, then the patterns that finish the toolbox.',
    items: [
      { id: 'climbing-stairs', title: 'Climbing Stairs', lessonId: 'dynamic-programming' },
      { id: 'house-robber', title: 'House Robber', lessonId: 'dynamic-programming' },
      { id: 'coin-change', title: 'Coin Change', lessonId: 'dynamic-programming' },
      { id: 'edit-distance', title: 'Edit Distance', lessonId: 'edit-distance' },
      { id: 'jump-game', title: 'Jump Game', lessonId: 'greedy-algorithms' },
      { id: 'merge-intervals', title: 'Merge Intervals', lessonId: 'interval-basics' },
      { id: 'single-number', title: 'Single Number', lessonId: 'bit-manipulation' },
      { id: 'quickselect', title: 'Kth Smallest Element', lessonId: 'quickselect' },
    ],
  },
  {
    n: 7,
    name: 'Systems by hand',
    blurb: 'Concurrency, resource handling and I/O: the C# depth that interviews and real code both reach for.',
    items: [
      { id: 'thread-safe-counter', title: 'A Thread-Safe Counter', lessonId: 'race-conditions' },
      { id: 'bounded-queue', title: 'Thread-Safe Bounded Queue', lessonId: 'semaphores-condition-variables', kind: 'build' },
      { id: 'async-fan-out', title: 'Async Fan-Out with a Limit', lessonId: 'async-await-coroutines' },
      { id: 'ring-buffer', title: 'Ring Buffer', lessonId: 'ring-buffers' },
      { id: 'disposable-resource', title: 'A Disposable Resource', lessonId: 'resource-cleanup' },
      { id: 'span-parsing', title: 'Parse Without Allocating', lessonId: 'slices-and-views' },
      { id: 'http-server', title: 'Tiny HTTP Server on Raw Sockets', lessonId: 'sockets-api', kind: 'build' },
      { id: 'kv-store-wal', title: 'Key-Value Store with a Write-Ahead Log', lessonId: 'write-ahead-log', kind: 'build' },
    ],
  },
  {
    n: 8,
    name: 'Engineering practice',
    blurb: 'Tests, error handling, design and data: what turns working code into code a team can keep.',
    items: [
      { id: 'tdd-kata', title: 'A Test-Driven Kata', lessonId: 'tdd' },
      { id: 'fake-vs-mock', title: 'Fake, Stub or Mock?', lessonId: 'test-doubles' },
      { id: 'result-type', title: 'A Result Type', lessonId: 'error-handling-models' },
      { id: 'inject-a-clock', title: 'Inject a Clock', lessonId: 'dependency-injection' },
      { id: 'refactor-smells', title: 'Refactor the Smelly Code', lessonId: 'refactoring-code-smells' },
      { id: 'sql-joins', title: 'Joins and Aggregates', lessonId: 'sql-basics' },
      { id: 'index-or-not', title: 'Index or Not?', lessonId: 'db-indexes' },
      { id: 'token-bucket', title: 'A Token-Bucket Rate Limiter', lessonId: 'rate-limiting', kind: 'build' },
      { id: 'ttl-cache', title: 'A Cache with Expiry', lessonId: 'caching-patterns' },
    ],
  },
  {
    n: 9,
    name: 'Interview mode',
    blurb: 'Ongoing: mixed timed sets, out-loud explanations and one system-design write-up a week.',
    items: [
      { id: 'timed-pair', title: 'Two Problems in 45 Minutes', lessonId: 'big-o', kind: 'write-up' },
      { id: 'design-url-shortener', title: 'Design a URL Shortener', lessonId: 'system-design-framework', kind: 'write-up' },
      { id: 'design-rate-limiter', title: 'Design a Rate Limiter', lessonId: 'rate-limiting', kind: 'write-up' },
      { id: 'capacity-estimate', title: 'Size a System on One Page', lessonId: 'back-of-envelope', kind: 'write-up' },
      { id: 'star-stories', title: 'STAR Stories', lessonId: 'star-stories', kind: 'write-up' },
    ],
  },
];

export const ROADMAP_ITEMS: RoadmapItem[] = PHASES.flatMap((p) => p.items);
