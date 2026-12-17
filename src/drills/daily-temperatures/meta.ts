import type { DrillMeta } from '../types.ts';

export default {
  id: 'daily-temperatures',
  lessonId: 'monotonic-stack',
  title: 'Daily Temperatures',
  entry: 'dailyTemperatures',
  difficulty: 'core',
  prompt: [
    'Given the daily temperatures, return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` to get a strictly warmer temperature.',
    'If there is no warmer day in the future, `answer[i]` is `0`. An equal temperature is not warmer.',
  ],
  examples: [
    { call: 'dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])', returns: '[1, 1, 4, 2, 1, 1, 0, 0]' },
    { call: 'dailyTemperatures([30, 60, 90])', returns: '[1, 1, 0]' },
    { call: 'dailyTemperatures([50, 50, 50])', returns: '[0, 0, 0]', note: 'equal is not warmer' },
  ],
  constraints: ['The biggest tests have 200,000 days, so a scan forward from every day is too slow when no warmer day exists.', 'Do not change the input array.'],
  think: [
    'What is the brute-force cost, and which inputs make it worst?',
    'At any moment, which days are still waiting for a warmer day? In what order do they get resolved?',
  ],
  hints: [
    'While scanning, some earlier days are still waiting. When a warmer day arrives, which of the waiting days does it resolve first?',
    'A monotonic stack of waiting days. Store indices, not temperatures: the index gives you the temperature and the waiting time.',
  ],
  csharp: 'practice/Drills/Algorithms/DailyTemperatures.cs',
} satisfies DrillMeta;
