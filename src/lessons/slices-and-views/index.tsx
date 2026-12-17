import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'A copy gives you your own array; a view is just a start and a length over cells that already exist.',
    what: 'Taking "elements 2 to 4" of an array can mean two very different things. A copy allocates a new array and duplicates the elements, so it costs time and memory and is independent afterwards. A view allocates nothing: it is a (start, length) pair over the same cells, so writes show through both ways, and it is only as long-lived as the array under it. In C#, ranges on arrays and strings copy, while Span, Memory and AsSpan look.',
    analogy: 'A copy is a photocopy of three pages of a book. A view is a finger holding those pages: no paper used, but if someone edits the book, your pages change too.',
    useCases: [
      'Parsing a long string or buffer without building a new string for every piece',
      'Binary search, merge sort and other divide-and-conquer code that works on halves of an array',
      'Reading network and file data in place, with no copy per packet',
      'Go slices and JavaScript typed arrays, where a slice shares its backing storage',
    ],
    why: 'Copying a slice inside a loop is a quiet way to turn an O(n) algorithm into O(n²) and to flood the garbage collector. Knowing which expressions copy lets you write array and string algorithms by hand without paying for it, and lets you spot the bug when a view shows a change you did not expect.',
    watch: 'Strips of cells show arrays. Green tinted cells with a green bracket are a view: a window on the same cells as the array above, so a cell sits exactly under the one it is. Red tinted cells are a copy, an array of its own. A yellow lifted cell is the one written or read right now, and it lights up in every strip that shows it: that is aliasing, which is a fact, not an error. The counters add up arrays allocated and elements copied. In the parsing scene, red characters were copied into a new string and green brackets are windows on the one original; the slider counts what the two loops would copy on a longer list (simulated, not timed). In the memory scenes, boxes tinted green are allowed, red dashed boxes are refused by the compiler, and the long red bar is memory held by a big array.',
  },
  tryThis: [
    'Step through Copy vs view and watch the counters: only the copy raises Elements copied, and only the write through the view lights up two strips.',
    'In Parsing cost, step to the end, then drag the slider from 10 to 100 to 1,000 numbers: ten times the numbers is about a hundred times the copying.',
    'In Sees later changes, stop on the `Array.Resize` step and ask why the view still shows the old value.',
    'In Stack-only Span, compare the Holder class with a Span field and the one with a Memory field.',
    'In Cheat sheet, filter to Copies and find the one that surprises you.',
  ],
  keyIdeas: [
    'A copy allocates and duplicates; a view is a (start, length) over the same cells and costs nothing to make.',
    'Writes through a view change the original, and later changes to the array show in the view. A copy goes its own way.',
    'Slicing in a loop with copies is O(n²); moving indexes or spans over one buffer is O(n).',
    'A Span can only live on the stack, so use Memory<T> to store or await a window. A live view keeps its whole array alive.',
  ],
  quiz: [
    {
      q: 'In C#, what does `arr[2..5]` give you when `arr` is an `int[]`?',
      options: [
        'A Span over cells 2, 3 and 4 of arr, with no copy',
        'A lazy query that only reads arr when you enumerate it',
        'A brand new array holding copies of three elements',
        'An ArraySegment that points into the same array and keeps it alive',
      ],
      answer: 2,
      why: 'A range on an array builds a new array. To look without copying, write arr.AsSpan(2, 3) instead.',
    },
    {
      q: 'You write `span[0] = 9` on a span made with `arr.AsSpan(1, 3)`. What happens to `arr`?',
      options: [
        'Nothing, because the span holds its own copies of three elements',
        'arr[1] becomes 9, since the span has no cells of its own',
        'The write throws, because a span is always read-only',
        'arr is copied first and then the copy is changed',
      ],
      answer: 1,
      why: 'A span is a window onto the array, so its first cell is arr[1]. A ReadOnlySpan would refuse the write, but a plain Span allows it.',
    },
    {
      q: 'A loop sums a comma-separated string with `rest = rest.Substring(c + 1)` at every step. Why is it slow on a long list?',
      options: [
        'Substring is slower than indexing by a constant factor, and nothing else',
        '`int.Parse` is the expensive part of each step',
        'Each step copies everything that is left, about n² in all',
        'Strings are immutable, so a comma cannot be searched for twice',
      ],
      answer: 2,
      why: 'The first step copies about n characters, the next a little fewer, and so on: roughly n²/2 in total. Index positions or a ReadOnlySpan<char> copy nothing.',
    },
    {
      q: 'Why can `Span<int>` not be a field of an ordinary class?',
      options: [
        'A heap object might outlive the stack memory the span points at',
        'It is too large to fit inside a heap object',
        'It cannot refer to an array that lives on the heap',
        'The garbage collector is unable to move arrays that it points to',
      ],
      answer: 0,
      why: 'A span can point into the stack, for example after stackalloc. If a heap object could hold one, it might outlive that stack frame, so the compiler stops it. Memory<T> is the version you can store.',
    },
    {
      q: 'A method returns `big.AsMemory(0, 3)` and the caller keeps the result. What does that do to the garbage collector?',
      options: [
        'Only the first three elements stay in memory',
        'The array is freed and the window becomes invalid',
        'The whole big array stays reachable while the window lives',
        'The array is copied so the window owns its three elements',
      ],
      answer: 2,
      why: 'A view holds a pointer into the array, and the collector keeps an array alive while anything points into it. If you need three elements for a long time, copy them with ToArray().',
    },
  ],
};

export default lesson;
