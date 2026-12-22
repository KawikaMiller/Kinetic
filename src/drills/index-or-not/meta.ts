import type { DrillMeta } from '../types.ts';

export default {
  id: 'index-or-not',
  lessonId: 'db-indexes',
  title: 'Index or Not?',
  entry: 'Table',
  difficulty: 'core',
  prompt: [
    'Build the part of a database that decides how to reach rows, and feel what an index costs as well as what it saves. The tests count every row you read and every index write you make.',
    'You are given a `store` that holds the rows (`append`, `read`, `write`, `size`; row ids are 0, 1, 2 …) and `makeIndex(column)`, which hands you an empty index for one column (`add(value, rowId)`, `remove(value, rowId)`, `lookup(value)` returning row ids in no particular order).',
    '`insert(row)` stores a row and returns its id. `update(rowId, changes)` changes some columns of a row. `find(column, value)` returns the matching rows, oldest id first. `createIndex(column)` adds an index to a table that may already hold rows.',
    'The costs: `find` on an indexed column does one `lookup` and reads only the rows that match. On any other column it reads every row. An index must always agree with the rows, and you write to it only when you have to.',
  ],
  examples: [
    { call: '1,000 rows, 2 of them in "Oslo", no index: find("city", "Oslo")', returns: '2 rows, 1,000 reads' },
    { call: 'the same after createIndex("city")', returns: '2 rows, 2 reads', note: 'but every later insert now writes the index too' },
  ],
  constraints: [
    'Rows live in the store. Do not keep your own copy of them: the read counts are part of the test.',
    '`createIndex` reads each existing row once. Creating the same index twice is an `Error`.',
    '`update` with a row id that does not exist is an `Error` and writes nothing. A column whose value does not change costs no index writes.',
    'Values are strings or numbers, and every row has every column that is used.',
  ],
  think: [
    'For each operation, predict the row reads and index writes with no index, one index and three.',
    'When would an index make things worse overall?',
  ],
  hints: [
    'Which of your operations have to do something extra for every index that exists?',
    'A secondary index maps a column value to the ids of the rows holding it. It is a second copy of part of the data, so every write that touches that column has to maintain it.',
  ],
  csharp: 'practice/Drills/Craft/IndexOrNot.cs',
} satisfies DrillMeta;
