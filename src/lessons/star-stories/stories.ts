/** Invented, generic example stories. No real person, team or company. */
import type { PartId, Story } from './model';

export type ExampleId = 'deploy' | 'disagree' | 'mistake';

export interface Example {
  id: ExampleId;
  label: string;
  question: string;
  weak: Story;
  strong: Story;
  /** Why the strong line of each part works better than the weak one. */
  why: Readonly<Record<PartId, string>>;
}

export const EXAMPLES: readonly Example[] = [
  {
    id: 'deploy',
    label: 'A failing release',
    question: 'Tell me about a time you fixed something that kept going wrong.',
    weak: {
      s: 'So at my last job we had this system, it was pretty old, and there was a lot of history to it. The team had changed a few times and nobody really loved working on it, and releases were kind of a known pain.',
      t: 'We needed to make it better because people were complaining.',
      a: 'We looked into it and we fixed some of the tests and we cleaned up the pipeline.',
      r: 'After that it was much better and everyone was happier.',
    },
    strong: {
      s: 'Our team of five released a booking service every week. That spring about one release in four had to be rolled back, usually late on a Friday, and support then spent the next morning fixing bookings by hand.',
      t: 'My lead asked me to find out why, and to get rollbacks under control without slowing the weekly release down.',
      a: 'I started by reading the last ten rollback notes and grouping the causes. Seven came from database changes that passed our tests and then failed on real data, because the test data was tiny and tidy. I considered writing more tests, but they would have used the same small fixtures. Instead I added a rehearsal step that ran each change against a copy of production data that a teammate had masked. I also wrote a short checklist for reviewers. When a colleague said the step was too slow to run on every change, I timed it, found most of the time went on copying unused history, and cut it to six minutes.',
      r: 'Over the next 12 releases we rolled back once, down from about 3 in 12, and the rehearsal stopped two bad changes before they shipped. The checklist started at the same time, so I cannot give the step all the credit. I learned to read the failure history before proposing a fix.',
    },
    why: {
      s: 'Two or three facts place the listener. The history of the team is not needed.',
      t: 'It names what was yours. "We needed to make it better" leaves your part unknown.',
      a: 'Steps you took, in order, with a reason and an obstacle. "We fixed some tests" could be anyone.',
      r: 'A before and after that can be checked, plus what you took from it. "Much better" cannot be checked.',
    },
  },
  {
    id: 'disagree',
    label: 'A disagreement',
    question: 'Tell me about a time you disagreed with a colleague.',
    weak: {
      s: 'There was a project where we had to pick how to store some data, and there was one developer who always wanted to use the newest thing, which was honestly frustrating for the rest of us, and it had happened before on other projects too.',
      t: 'I had to deal with it.',
      a: 'We argued about it in a few meetings and eventually we went with my way.',
      r: 'It turned out I was right.',
    },
    strong: {
      s: 'On a reporting feature, the monthly totals page took about 9 seconds to load. A colleague wanted to move those reports to a new database, and I wanted to keep the one we already ran and knew how to operate.',
      t: 'I owned the report pages, so it fell to me to get us to a decision that week, before the next piece of work depended on it.',
      a: 'I asked them what problem the new database solved, and they said the slow totals, which was a fair concern. I suggested we each write down what result would change our mind. Then I proposed a summary table in our existing database, built it on a branch, and loaded a month of sample data. My colleague set up the same data in the new database. I ran the same page against both, several times each, and sent them the timings and the steps before the team meeting, so they could check my work. At the meeting I started with what their option did better, then showed where mine was enough for our size.',
      r: 'The summary table brought the page from 9 seconds to under 1, close enough to the new database that we kept one system. We wrote down when to look again. My colleague later used the same kind of test for another choice.',
    },
    why: {
      s: 'The disagreement is stated fairly, with no verdict on the other person.',
      t: 'It says why the decision fell to you and by when.',
      a: 'It shows how you listened, who did which work and what evidence you gathered. "We argued" shows none of it.',
      r: 'The outcome is measured, and the other person comes out of it well. "I was right" invites doubt.',
    },
  },
  {
    id: 'mistake',
    label: 'A mistake',
    question: 'Tell me about a mistake you made.',
    weak: {
      s: 'We had a really busy month with a lot of deadlines, and the process for changing settings was confusing, and the documentation had not been updated by anyone for a long while, so things like this were bound to happen.',
      t: 'We had to get a change out quickly.',
      a: 'Something went wrong with the config and we sorted it out.',
      r: 'It was fine in the end and not really a big deal.',
    },
    strong: {
      s: 'I was changing how our service sent reminder emails. It was a small settings change, we were behind on the milestone, and settings changes at that time went out without a second reviewer.',
      t: 'The change was mine from start to finish, including checking that reminders still went out correctly once it was live.',
      a: 'I changed the schedule setting and checked it on my own machine, but I did not check which time zone the server used. The next morning I saw that reminders had gone out in the middle of the night. I told my lead straight away, before anyone asked, with what had happened and what I did not yet know. I reverted the change, confirmed that the next batch ran on time, and wrote to support with a plain explanation they could pass on. Then I added a test that fails if a schedule has no time zone, and asked the team to require a second reviewer for settings changes.',
      r: 'About 200 people got one reminder at the wrong hour, and it did not happen again in the 6 months I stayed on that service. I now write down what a change assumes before I ship it.',
    },
    why: {
      s: 'The pressure is mentioned once, as context and not as an excuse.',
      t: 'It owns the change. "We had to get a change out" leaves the mistake with nobody.',
      a: 'It names your own slip, how you spoke up, what you repaired and what now prevents it.',
      r: 'The harm is stated at its real size, with what changed in how you work. "Not a big deal" sounds like nothing was learned.',
    },
  },
];

export const exampleById = (id: ExampleId): Example => EXAMPLES.find((e) => e.id === id)!;

/** Themes behavioral questions often come back to. */
export const THEMES: readonly { name: string; asks: string }[] = [
  { name: 'Ownership', asks: 'something you took on and finished.' },
  { name: 'Disagreement', asks: 'a conflict you handled fairly.' },
  { name: 'Failure or mistake', asks: 'your own slip, what you repaired and what you changed.' },
  { name: 'Ambiguity or pressure', asks: 'a decision made with too little time or information.' },
  { name: 'Helping others', asks: 'mentoring, reviewing or unblocking someone.' },
];
