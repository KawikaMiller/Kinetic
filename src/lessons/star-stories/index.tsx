import type { LessonModule } from '../../core/types';
import { MAX_SETUP_PERCENT, MIN_ACTION_PERCENT, TARGET_MINUTES, checkStory, countParts, metCount, sharePercent } from './model';
import { Stage } from './Stage';
import { exampleById } from './stories';

const deploy = exampleById('deploy');
const weak = countParts(deploy.weak);
const strong = countParts(deploy.strong);

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'A behavioral answer is a short true story: set the Situation and your Task briefly, spend most of the time on your Action, and end with a Result someone could check.',
    what: 'STAR is a four-part outline for questions that start "Tell me about a time". Situation and Task give just enough context, Action is what you yourself did and why, and Result is what changed and what you learned. It is an outline for remembering, not a script to recite.',
    analogy: 'A good bug report: a little context, what you were trying to do, the exact steps, and what happened.',
    useCases: [
      'Behavioral interview rounds',
      'Self-reviews and promotion write-ups',
      'Telling a new manager what you have worked on',
      'Summing up an incident you helped resolve',
    ],
    why: 'Interviewers commonly ask for past examples to learn how you work. Good work told as a vague "we" leaves them unable to tell what you did.',
    watch: 'Each part keeps one colour everywhere: Situation light blue, Task violet, Action pink, Result amber, so a stacked bar shows where the words went. A yellow ring marks the part being told. In the checks, a green tick is met, an orange exclamation mark is worth a look and a grey dash is not counted yet. On Follow-ups a chosen reply turns green if it holds up, orange if it is thin and red if it undercuts the story.',
  },
  tryThis: [
    `On Weak and strong, step to the end of the failing release: Action is ${sharePercent(weak, 'a')}% of the weak telling and ${sharePercent(strong, 'a')}% of the strong one, which meets ${metCount(checkStory(deploy.strong))} of the 5 checks.`,
    'On Story canvas, write a story of your own. For each "we" in Action, say who did it: you, someone else by their role, or all of you.',
    'Look at your Result. If you measured something, give the before and after. If you did not, say what you saw and how you know, and leave the number check unmet.',
    'On Follow-ups, choose the reply you would really give to each question before reading why.',
    'Read the mistake story on Weak and strong, then note one true mistake of your own that you could tell the same way.',
  ],
  keyIdeas: [
    `Spend your time on Action: this lesson's rule of thumb is at least ${MIN_ACTION_PERCENT}% there and at most ${MAX_SETUP_PERCENT}% on Situation and Task together.`,
    'Say what you did with "I", and credit others by their role: "a teammate wrote the masking".',
    'End with something checkable, a before and after, and what you would do differently.',
    `Prepare a few true stories across themes, including a mistake. A rule of thumb is ${TARGET_MINUTES.min} to ${TARGET_MINUTES.max} minutes each, then follow-ups.`,
  ],
  quiz: [
    {
      q: 'Which part of a STAR answer should usually get the most time?',
      options: [
        'Situation, so the listener knows the whole history first',
        'Action, because it shows what you did and how you think',
        'Task, because it proves the work was assigned to you',
        'Result, because the outcome is all that gets remembered',
      ],
      answer: 1,
      why: 'Action is where your judgement shows. Situation and Task only need to make it make sense, and a Result without the Action does not show how you got there.',
    },
    {
      q: 'Your Action reads "we redesigned the checkout flow". What is the most useful edit?',
      options: [
        'Replace every "we" with "I", including work that other people did',
        'Say which steps were yours and which were done by other people',
        'Add the company history so the redesign sounds more important',
        'Cut the Action short and move straight on to the happy ending',
      ],
      answer: 1,
      why: 'The listener needs your part. Claiming other people\'s work is untrue and tends to show under follow-up questions.',
    },
    {
      q: 'You have no exact figure for how much your change helped. What should you do?',
      options: [
        'Invent a plausible percentage, since interviewers expect one',
        'Leave the Result out entirely and finish on your last step',
        'Say what you observed, how you know, and that it is an estimate',
        'Quote a company-wide figure that your change was one part of',
      ],
      answer: 2,
      why: 'An honest, labelled observation survives follow-ups. An invented or borrowed figure does not, and a missing Result leaves the story unfinished.',
    },
    {
      q: 'The canvas shows all five checks met. What does that tell you?',
      options: [
        'The story is strong and will go down well in an interview',
        'The word counts match this lesson\'s rules of thumb, no more',
        'The number in your Result has been verified as accurate',
        'The story answers the question you are likely to be asked',
      ],
      answer: 1,
      why: 'The checks count words: proportions, "I" and "we", and whether a number appears. They cannot read for truth, relevance or quality.',
    },
  ],
};

export default lesson;
