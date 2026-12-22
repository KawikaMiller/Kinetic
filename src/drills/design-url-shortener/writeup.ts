import type { WriteUpMeta } from '../types.ts';

const meta: WriteUpMeta = {
  id: 'design-url-shortener',
  lessonId: 'system-design-framework',
  title: 'Design a URL Shortener',
  difficulty: 'core',
  prompt: [
    'A product team wants short links: someone pastes a long address and gets a short one that redirects to it.',
    'Expect 10 million new links a month, and far more clicks than new links. Keep links for five years. Some go out in marketing campaigns, so one link can become very popular very quickly.',
    'People may also choose their own short name, and may give a link an expiry date.',
    'The lesson walks through this same example. Watch it on an earlier day, then close it and work from memory, with your own numbers and your own reasons.',
  ],
  sections: [
    { id: 'requirements', title: 'Requirements', prompt: 'What it must do, how well it must do it, what you are leaving out, and what you would ask the product team.' },
    { id: 'numbers', title: 'Numbers', prompt: 'Writes and reads per second, average and peak, and storage over the whole period. Write each assumption down.' },
    { id: 'api', title: 'API', prompt: 'The calls, what goes in, what comes back, and what each one answers when something is wrong.' },
    { id: 'data', title: 'Data', prompt: 'What one record holds, how it is looked up, how short names are created, and why you chose that store.' },
    { id: 'design', title: 'Design', prompt: 'List the parts, then trace one link being created and one being clicked, hop by hop.' },
    { id: 'tradeoffs', title: 'Trade-offs and failure', prompt: 'What you chose against, what breaks first as traffic grows, and what users see when each part is down.' },
  ],
  selfCheck: [
    'Does every number follow from an assumption you wrote down, with units?',
    'Can you say how many short names your scheme allows at its length, and what happens when a new one is already taken?',
    'What happens if two people ask for the same custom name at the same moment?',
    'For every part beyond one server and one database, can you point to the number or requirement that asks for it?',
    'Did you choose the redirect status on purpose, and say what the other choice would change?',
    'What does a click on an expired link get, and when is the expired data removed?',
    'If the most popular link gets a hundred times its usual traffic, which part feels it first?',
    'Could someone follow your two traces without you there to explain them?',
  ],
  timerMinutes: 40,
};

export default meta;
