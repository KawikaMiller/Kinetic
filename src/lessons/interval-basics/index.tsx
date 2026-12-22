import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';
import { FACTS as F } from './facts';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'Two intervals overlap when each starts before the other ends; sort a list by start and one pass can merge it.',
    what: 'An interval is a start and an end: a booking, a shift, a range of line numbers. Here they are half-open, [start, end), so one ending at 10 and one starting at 10 do not overlap. Merging a list means finding the blocks of time it covers, where intervals that touch join into one block. Problems that include both ends, [start, end], join them too, because touching intervals then share a point. With ends included, [5, 5] is one valid point. Half-open [5, 5) is empty, and the test assumes there are no empty intervals. Sorting by start means only the last block can reach the next interval. Inserting into a list that is already sorted and merged needs no sort at all.',
    analogy: 'Painting stretches of a fence, left to right. Each new stretch either continues the wet paint you just laid or starts after a bare gap, so you only ever look back one stretch.',
    useCases: [
      'Calendars: does this booking clash, and when is someone busy',
      'Storage and editors: joining adjacent free blocks or changed line ranges',
      'Networking: combining overlapping byte ranges or IP ranges',
      'Monitoring: turning many alert windows into the total periods of trouble',
    ],
    why: 'Clash checks show up in ordinary business code, and the mistakes are quiet: a wrong comparison at the boundary, a missing sort, or an end that moves backwards when one interval sits inside another. The sweep-line lesson builds on this one with event counting and crossing segments.',
    watch: 'On the overlap timeline a is blue (--info), b is purple (--violet) and the shared part is green (--ok); a false comparison and a "no" are red (--bad). In the merge and insert scenes the interval being visited is yellow (--hi), visited ones are blue (--info), ones not reached are grey (--dim), the newcomer and the block still growing from it are purple (--violet) and the output row at the bottom is green (--ok). A merge output that ends up wrong turns red (--bad).',
  },
  tryThis: [
    `In Do they overlap?, press Touching to get ${F.touching}. Half-open, one comparison is false. Switch Ends to closed: both turn true, and they share a single point.`,
    'Still there, press b inside a, then a, gap, b and b, gap, a. Watch which of the two comparisons fails: an overlap needs both, and containment needs no case of its own.',
    `In Sort, then merge, step to the end: the blocks are ${F.shuffledUnion}. Now turn Sort by start off: you get ${F.shuffledUnsorted}, which loses time the intervals cover.`,
    `Press One inside another: the answer is ${F.nestedUnion}. Set the joining end to newest end and step through: it produces ${F.nestedNewestEnd}.`,
    `In Insert one, on the default newcomer ${F.bridge}, step to the end: the result is ${F.bridgeOut}. Then try Touches both sides and Before everything.`,
  ],
  keyIdeas: [
    'For non-empty half-open intervals, overlap is `a.Start < b.End && b.Start < a.End`. Use `<=` in both places if ends are included.',
    'Sort by start and only the last output block can overlap the next interval, so one pass is enough: O(n log n) in total, almost all of it the sort. Merging joins with `<=` even for half-open, although overlap uses `<`.',
    'An interval can sit entirely inside the block, so joining must never move the end backwards.',
    'Inserting into a sorted, merged list is one O(n) pass in three stretches: before, absorb, after.',
  ],
  quiz: [
    {
      q: 'Bookings are half-open. Which test says that a and b clash?',
      options: [
        '`a.Start < b.End && b.Start < a.End`',
        '`a.Start < b.Start && b.Start < a.End`',
        '`a.Start <= b.End || b.Start <= a.End`',
        '`b.Start >= a.Start && b.End <= a.End`',
      ],
      answer: 0,
      why: 'Each must start before the other ends. The second test misses the case where b starts first, the third is true for bookings far apart, and the fourth only detects b lying inside a.',
    },
    {
      q: 'Why sort by start before merging in one pass?',
      options: [
        'So nothing later can begin before the current block',
        'So that the ends also come out in increasing order',
        'Because the overlap test gives wrong answers on unsorted pairs',
        'So that duplicate intervals are removed by the sort',
      ],
      answer: 0,
      why: 'With starts in order, anything still to come begins at or after the current block does, so comparing with that one block is enough. The ends need not be in order, and the pairwise test works in any order.',
    },
    {
      q: 'The current block is [1, 10) and the next interval is [2, 4). What should the block be afterwards?',
      options: ['Still [1, 10)', 'Now [1, 4)', 'Now [2, 4)', 'Still [1, 10), plus [2, 4)'],
      answer: 0,
      why: '[2, 4) is already covered. Taking the newest end would shrink the block to [1, 4) and lose the time from 4 to 10.',
    },
    {
      q: 'You have n intervals, already sorted and merged, and one new one. What does inserting it cost?',
      options: [
        'O(n): one pass copies, absorbs and copies',
        'O(n log n), because the list has to be sorted again',
        'O(n²), because every pair must be checked',
        'O(1), because only the neighbour can overlap',
      ],
      answer: 0,
      why: 'The list is already in order, so no sort is needed. The newcomer can absorb many intervals, not just one, and writing the output still takes O(n).',
    },
  ],
};

export default lesson;
