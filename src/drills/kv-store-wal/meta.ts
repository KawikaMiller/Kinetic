import type { DrillMeta } from '../types.ts';

export default {
  id: 'kv-store-wal',
  lessonId: 'write-ahead-log',
  title: 'Key-Value Store That Survives Crashes',
  entry: 'KvStore',
  difficulty: 'stretch',
  prompt: [
    'Build a string key-value store that keeps its data in a file, so it is still there after a crash.',
    '`set(key, value)` stores, `delete(key)` removes and returns whether the key was there, `get(key)` returns the value or `undefined`, and `size` counts the keys. A new `KvStore(disk)` starts with whatever the file holds.',
    'Once `set` or `delete` has returned, that change must survive a crash. A crash during a call may keep the change or lose it, but never half of it, and never harms earlier changes. The store must keep working after it comes back.',
    'The disk is faked. `read()` returns the whole file, `append(bytes)` adds to the end, `flush()` makes everything appended so far crash-proof, and `truncate(length)` cuts the file to its first `length` bytes (also crash-proof). A crash loses the unflushed bytes, except possibly some of the first of them: the file can end part way through what you wrote.',
  ],
  examples: [
    { call: 'set("a", "1"); crash; new KvStore(disk).get("a")', returns: '"1"' },
    { call: 'crash half way through set("b", "2")', returns: 'after restart "a" is still "1", and "b" is "2" or absent' },
  ],
  constraints: [
    'Keys and values can be any strings, including empty ones, line breaks, quotes and any Unicode.',
    'The file only grows by appending: never change bytes already written. Cutting off an unusable end is allowed.',
    'A crash never alters bytes, it only shortens the file.',
    'The biggest test restores 20,000 changes.',
  ],
  think: ['If the file ends part way through your last write, how can you tell?', 'After restarting from such a file, where will your next write land?'],
  hints: [
    'Look at the file as a list of changes. How would you know where one ends and the next begins, when keys can contain any character?',
    'A write-ahead log: each record states its own length, is appended and flushed before the change counts. On start, replay the complete records and cut off an incomplete tail.',
  ],
  csharp: 'practice/Drills/Builds/KvStore.cs',
} satisfies DrillMeta;
