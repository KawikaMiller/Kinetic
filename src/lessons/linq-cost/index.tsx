import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'A LINQ query is a recipe, not a result: nothing runs until something asks for values, and every new ask runs it again.',
    what: 'Where, Select and most other LINQ operators return an object that remembers its source and your lambdas. Enumerating it (foreach, Count, Any, ToList and friends) is what runs them, one item at a time, over the source as it is at that moment. A few operators, such as OrderBy, must read everything before giving out the first value. ToList() and ToArray() run the query once and store the answers in new memory. The `iterators-generators` lesson shows the pull-based protocol underneath; this one is about what it costs in C#.',
    analogy: 'A shopping list is not the shopping. You can write it on Monday and go on Friday, and you get whatever is on the shelves on Friday. Send three people with the same list and the shop is walked three times.',
    useCases: [
      'Entity Framework and other IQueryable providers, where each enumeration is another database query',
      'Reading files or API pages through iterator methods, where a second pass reads everything again',
      'Hot paths in games and servers, where delegate and iterator allocations add GC pressure',
      'Code review: the "possible multiple enumeration" warning in Rider and ReSharper, or CA1851 if you turn it on',
    ],
    why: 'The classic C# bugs here are quiet: a query that changes its answer later, a method that hits the database three times, an exception thrown far from the line that caused it, and a ToList() added everywhere "to be safe". Knowing when a query runs and what each call really reads lets you choose on purpose.',
    watch:
      'Yellow is the line running or the item being read now; green is a value kept, printed or delivered. In Deferred, the violet box is the query: it holds a source and a test, no results. In Twice over, violet cells were read before, the ×n row counts the reads, and the total turns red when it is the costlier choice. In Stream or buffer, grey cells are already read and violet cells are held inside OrderBy. In Skips, blue cells had to be produced, violet cells had a lambda run on them, and grey ones were never touched. In Allocations, green bars stay the same size and orange bars grow with the data.',
  },
  tryThis: [
    'In Deferred, play the query version, then switch to .ToList(): same code, and the output changes from 9, 7 to 5, 9.',
    'In Twice over, count the reads with the query (14), then add .ToList() (6). Then choose "just Any" and see ToList() become the waste.',
    'In Stream or buffer, set Take to 1 and compare Where with OrderBy: 2 items read against all 6.',
    'In Skips, pick Any() and ElementAt(3), then switch the source from List to an iterator method and watch what has to be produced.',
    'In Allocations, move from 10 to 1000 items and see which bars do not move.',
  ],
  keyIdeas: [
    'Deferred: defining a query runs nothing; it reads the source and captured variables when you enumerate it.',
    'Each enumeration starts the query again from the top; materialise once with ToList() when you need the result more than once.',
    'Where and Select stream; OrderBy, GroupBy and Reverse hold items before the first one comes out.',
    'ToList() reads the whole source and keeps a copy of the result, so skip it when one early-exit pass is enough.',
  ],
  quiz: [
    {
      q: '`var q = list.Where(x => x > 0); list.Add(5); foreach (var x in q) …`. Is the 5 seen?',
      options: [
        'Yes: the query reads the list when the loop runs',
        'No: Where copied the list when it was called',
        'No: the loop throws because the list was modified',
        'Only if the list had spare capacity for the new item',
      ],
      answer: 0,
      why: 'Where stores a reference to the list, not a copy, and reads it during the foreach. The "collection was modified" exception only happens if you change the list while a loop is in the middle of reading it, not before the loop starts.',
    },
    {
      q: '`big` is `LoadOrders().Where(…)`, over an iterator method. After `big.Count()` and a `foreach`, how often has the body of LoadOrders run?',
      options: [
        'Twice: each enumeration starts the body again',
        'Once: Count caches the matches for the foreach',
        'Once: the foreach reuses what Count has read',
        'Once, at the line that declared `big`, only',
      ],
      answer: 0,
      why: 'The method is called once, on the declaring line, and that call runs none of its body: it returns an object. Each enumeration of `big` then asks that object for a fresh enumerator, which runs the body from the top. Nothing is cached. If a second pass is expensive or could give different data, call ToList() once and use the list.',
    },
    {
      q: 'Why can `OrderBy(x => x).Take(1)` not stop after reading one item?',
      options: [
        'A later item could be smaller, so every item must be seen',
        'OrderBy runs as soon as it is declared, before Take exists',
        'Take only works after ToList() has stored the sorted data',
        'OrderBy reads the source on a second thread in advance',
      ],
      answer: 0,
      why: 'The smallest value could be last in the source, so OrderBy has to consume everything before yielding. It is still deferred: nothing is read until you enumerate. .NET can avoid a full sort for First(), but it still reads every item.',
    },
    {
      q: 'When is adding `ToList()` to a query most likely a mistake?',
      options: [
        'When all you then do is `Any()` on a large lazy source',
        'When you loop over the result three separate times',
        'When the list will change, but you need the answers as of now',
        'When the source is a database query used twice',
      ],
      answer: 0,
      why: 'Any() stops at the first match, but ToList() first reads everything and allocates a list to hold it. In the other three cases a stored copy is exactly what you want: one trip to the source and a stable snapshot.',
    },
    {
      q: 'A lambda in `Select` divides by zero for one item. Where is the exception thrown?',
      options: [
        'Where the query is enumerated, such as at `ToList()`',
        'At the `Select` line, when the query is first built',
        'Nowhere: LINQ skips the items whose lambda throws',
        'When the garbage collector finalises the query object',
      ],
      answer: 0,
      why: 'Building the query does not run your lambda, so a try/catch around the Select line catches nothing. It has to surround the enumeration. A null source is different: Where and Select check their arguments immediately.',
    },
  ],
};

export default lesson;
