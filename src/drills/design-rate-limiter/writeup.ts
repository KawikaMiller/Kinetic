import type { WriteUpMeta } from '../types.ts';

const meta: WriteUpMeta = {
  id: 'design-rate-limiter',
  lessonId: 'rate-limiting',
  title: 'Design a Rate Limiter',
  difficulty: 'core',
  prompt: [
    'Your company runs a public API on eight servers behind a load balancer. Design the part that limits how much each customer can call it.',
    'Free customers get 100 requests a minute and paying customers 1,000. A short burst should not be punished, as long as the customer stays reasonable overall.',
    'The sign-in endpoint needs its own, much stricter limit, to slow down password guessing.',
    'Expect 200,000 customers active in a busy hour.',
  ],
  sections: [
    { id: 'requirements', title: 'Requirements', prompt: 'What exactly is promised to a customer? Say what "100 a minute" and "a short burst" mean precisely enough to test.' },
    { id: 'rejection', title: 'Going over the limit', prompt: 'What a rejected caller receives, and what an allowed caller can learn about how close they are.' },
    { id: 'algorithm', title: 'Counting method', prompt: 'Which method you chose and which you rejected. Include a short timeline of requests showing where they would answer differently.' },
    { id: 'state', title: 'Where it runs and what it stores', prompt: 'Where the check happens, what is kept for each customer, and a memory estimate with units.' },
    { id: 'distributed', title: 'Eight servers at once', prompt: 'How the eight servers agree on one customer’s usage, and what that costs each request.' },
    { id: 'failure', title: 'Failure and operations', prompt: 'What happens when something the limiter depends on is slow or down, how limits are changed, and what you would watch.' },
  ],
  selfCheck: [
    'Send 100 requests at second 59 and 100 more two seconds later through your design. How many pass, and is that what you promised?',
    'Can two servers checking the same customer at the same instant both allow the last request?',
    'Did you say whether requests are let through or refused when the limiter’s storage is unreachable, and whether sign-in differs?',
    'For sign-in, what do you count by, and who gets hurt or slips through with that choice (a shared office address, guesses spread across many machines)?',
    'Does a rejected caller learn when it is worth trying again?',
    'Does your memory estimate cover the busy hour, and what removes a customer who goes quiet?',
    'How would you notice that a limit is wrong for a real customer?',
  ],
  timerMinutes: 40,
};

export default meta;
