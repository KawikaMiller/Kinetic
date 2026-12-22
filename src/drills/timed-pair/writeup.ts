import type { WriteUpMeta } from '../types.ts';

const meta: WriteUpMeta = {
  id: 'timed-pair',
  lessonId: 'big-o',
  title: 'Two Problems in 45 Minutes',
  difficulty: 'stretch',
  prompt: [
    'Solve two drills back to back in one 45-minute sitting, as you would in an interview.',
    'Pick the two drills. If one has a `Clear saved code` button beside it, you have worked on it before: clear it, so your old code is not there to read. Then start the timer and open them.',
    'No hints and no lesson replays until the time is up. Say what you are thinking out loud as you go.',
    'For each problem, write your plan here before you write any code. An unfinished attempt is a result too: record it honestly.',
  ],
  sections: [
    { id: 'plan-1', title: 'Problem 1: before you code', prompt: 'The task in your own words, the edge cases you expect, your approach, and the time and space you think it will cost.' },
    { id: 'plan-2', title: 'Problem 2: before you code', prompt: 'The same four things, before you touch the editor.' },
    { id: 'outcome', title: 'What happened', prompt: 'For each problem: tests passing, minutes spent, and the moment you lost the most time.' },
    { id: 'review', title: 'Afterwards', prompt: 'With the clock stopped: what would you do differently, and what did you not know? Explain one solution as if to an interviewer.' },
    { id: 'next', title: 'Before the next set', prompt: 'One thing to practise, small enough to do this week.' },
  ],
  selfCheck: [
    'Did you write each plan before writing its code?',
    'Did you name the edge cases yourself, before a failing test named them for you?',
    'Did you state the time and space cost of each solution, and check it against what you actually wrote?',
    'Did you decide when to move on, instead of letting one problem eat the whole 45 minutes?',
    'Could you explain each solution out loud in two minutes without reading the code?',
    'Have you logged anything you missed in `practice/tracker.md`, so it comes back for review?',
  ],
  timerMinutes: 45,
  picksDrills: 2,
};

export default meta;
