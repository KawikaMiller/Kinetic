import type { DrillMeta } from '../types.ts';

export default {
  id: 'course-schedule',
  lessonId: 'topological-sort',
  title: 'Course Schedule',
  entry: 'courseOrder',
  difficulty: 'stretch',
  prompt: [
    'There are `numCourses` courses, numbered `0` to `numCourses - 1`. Each pair `[course, needed]` in `prerequisites` means you must finish `needed` before you can start `course`.',
    'Return an order in which you can take every course exactly once. If there is no such order, return an empty array. When several orders work, any one of them is accepted.',
  ],
  examples: [
    { call: 'courseOrder(2, [[1, 0]])', returns: '[0, 1]', note: 'course 1 needs course 0 first' },
    { call: 'courseOrder(2, [[1, 0], [0, 1]])', returns: '[]', note: 'each one waits for the other' },
    { call: 'courseOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]])', returns: '[0, 1, 2, 3]', note: '[0, 2, 1, 3] is accepted too' },
  ],
  constraints: [
    'Throw an `Error` or `RangeError` of your own if `numCourses` is negative, or a pair names a course outside `0` to `numCourses - 1`. A `TypeError` from tripping over the bad value does not count.',
    '`numCourses` may be 0. The same pair may appear more than once, and a course may name itself (which makes the schedule impossible).',
    'Do not change the input.',
    'The time taken must grow linearly with the number of courses plus pairs. The biggest tests have about 150,000 courses and 900,000 pairs, with chains 5,000 courses long.',
  ],
  think: [
    'Which courses could you take on day one? What changes once you have taken one?',
    'What has to be true of the pairs for no order to exist?',
  ],
  hints: [
    'Without searching the whole list of pairs each time, how could you know the moment a course has nothing left blocking it?',
    'Topological sort of a directed graph: track how many unmet prerequisites each course has and release a course when its count reaches zero (or use a DFS that detects back edges).',
  ],
  csharp: 'practice/Drills/Algorithms/CourseSchedule.cs',
} satisfies DrillMeta;
