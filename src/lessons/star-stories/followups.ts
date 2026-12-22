/** Follow-up questions on the strong "failing release" story, each with three invented replies. */

export type Verdict = 'holds' | 'thin' | 'breaks';

export const VERDICT_TEXT: Readonly<Record<Verdict, { label: string; tone: 'ok' | 'orange' | 'bad' }>> = {
  holds: { label: 'Holds up', tone: 'ok' },
  thin: { label: 'Thin', tone: 'orange' },
  breaks: { label: 'Undercuts the story', tone: 'bad' },
};

export interface Reply {
  text: string;
  verdict: Verdict;
  why: string;
}

export interface FollowUp {
  id: string;
  short: string;
  question: string;
  replies: readonly Reply[];
}

export const FOLLOW_UPS: readonly FollowUp[] = [
  {
    id: 'yours',
    short: 'Your part',
    question: 'You said "we rolled back once". What did you do yourself?',
    replies: [
      { text: 'It was a team effort, so I would not want to single out my part.', verdict: 'thin', why: 'Modesty leaves the question unanswered. The listener still does not know what you can do.' },
      { text: 'I did the analysis, built the rehearsal step and wrote the checklist. A teammate masked the data.', verdict: 'holds', why: 'It separates your work from theirs and gives credit, so both claims are easier to believe.' },
      { text: 'Honestly, all of it. The others mostly watched.', verdict: 'breaks', why: 'It contradicts the earlier "teammate" and leaves no room for anyone else.' },
    ],
  },
  {
    id: 'other',
    short: 'Why this fix',
    question: 'Why a rehearsal step, and not simply more tests?',
    replies: [
      { text: 'The failures needed real data shapes. Our tests used tiny fixtures, so more of them would have passed too.', verdict: 'holds', why: 'It shows the option you rejected and the evidence that ruled it out.' },
      { text: 'Rehearsals are best practice.', verdict: 'thin', why: 'A label is not a reason. It does not show you weighed anything.' },
      { text: 'I had not thought about tests. The rehearsal was the first idea I had.', verdict: 'thin', why: 'Honest, which helps, but it stops there. Add what you would compare now.' },
    ],
  },
  {
    id: 'number',
    short: 'The number',
    question: 'How do you know the change caused the drop in rollbacks?',
    replies: [
      { text: 'The number went down after I did it, so it was the step.', verdict: 'thin', why: 'Before and after alone cannot rule out other changes.' },
      { text: 'Not for the whole drop, because the checklist started then too. I can point to the two bad changes the rehearsal stopped.', verdict: 'holds', why: 'It states the limit, names the other change and then gives the direct evidence.' },
      { text: 'It was about a 90% improvement across the company.', verdict: 'breaks', why: 'A bigger, different number than the one in the story makes both look made up.' },
    ],
  },
  {
    id: 'differently',
    short: 'Hindsight',
    question: 'What would you do differently?',
    replies: [
      { text: 'Nothing, it worked.', verdict: 'thin', why: 'It misses the chance to show what you learned.' },
      { text: 'I would time the step before adding it. A teammate had to tell me it was slow.', verdict: 'holds', why: 'A specific change tied to something that happened in the story.' },
      { text: 'I would not have taken on that team at all.', verdict: 'breaks', why: 'It blames the people and says nothing about your own choices.' },
    ],
  },
];

export interface FollowState {
  at: string;
  /** Follow-up id to the index of the chosen reply. */
  picks: Readonly<Record<string, number>>;
}

export const FOLLOW_START: FollowState = { at: FOLLOW_UPS[0].id, picks: {} };

export interface Tally {
  answered: number;
  holding: number;
}

/** `picks` maps a follow-up id to the index of the chosen reply. */
export function tally(picks: Readonly<Record<string, number>>): Tally {
  const chosen = FOLLOW_UPS.flatMap((f) => (f.replies[picks[f.id]] ? [f.replies[picks[f.id]]] : []));
  return { answered: chosen.length, holding: chosen.filter((r) => r.verdict === 'holds').length };
}
