import type { WriteUpMeta } from '../types.ts';

/** Asked of every story, so the four parts stay together in one box. */
const PARTS = 'Label four parts: Situation (where and when, briefly), Task (what was yours to do, and why did it matter?), Action (what did you do, step by step, and why that way?) and Result (what changed, how do you know, and what did you learn?).';

const meta: WriteUpMeta = {
  id: 'star-stories',
  lessonId: 'star-stories',
  title: 'STAR Stories',
  difficulty: 'core',
  prompt: [
    'Behavioural interviews ask for real examples: "tell me about a time when…". Prepare three from your own experience, so you are not searching your memory under pressure.',
    'Work from what happened. A small true story you can answer questions about beats an impressive one you cannot.',
    'Your text stays in this browser. Even so, leave out names and anything an employer or client would not want repeated.',
    'When a story is written, say it out loud in about two minutes without reading it.',
  ],
  sections: [
    { id: 'disagreement', title: 'A disagreement', prompt: `A time you and someone you worked with saw it differently. ${PARTS}` },
    { id: 'mistake', title: 'A mistake', prompt: `Something that went wrong and was at least partly yours. ${PARTS}` },
    { id: 'delivery', title: 'Something you drove', prompt: `A piece of work that moved because you pushed it. ${PARTS}` },
    { id: 'follow-ups', title: 'Follow-up questions', prompt: 'For each story, the two questions you would least like to be asked, and your honest answers.' },
  ],
  selfCheck: [
    'In each story, is it clear what you did, as opposed to what the team did?',
    'Is the background short enough that most of the telling is about your actions?',
    'Does each result say what changed, with a number or an observable effect where you honestly have one?',
    'Would the other people involved recognise your account as fair to them?',
    'Does the mistake story say what you do differently now?',
    'Did each story fit in about two minutes out loud?',
    'Could each one answer a second kind of question, if asked a different way?',
  ],
};

export default meta;
