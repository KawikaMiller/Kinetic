import type { WriteUpMeta } from '../types.ts';

const meta: WriteUpMeta = {
  id: 'capacity-estimate',
  lessonId: 'back-of-envelope',
  title: 'Size a System on One Page',
  difficulty: 'warm-up',
  prompt: [
    'An app for sharing photos from events has 2 million users on a typical day. Each uploads 3 photos and views 60.',
    'A photo is 3 MB as uploaded, and the app also makes a 100 KB thumbnail. Both are kept for three years, in three copies.',
    'A view shows the thumbnail. One view in ten also opens the full photo.',
    'The busiest hour runs at four times the daily average. One application server handles 500 requests a second.',
    'Size it without a calculator. Round boldly, and keep the units on every line so that someone else can check you.',
  ],
  sections: [
    { id: 'assumptions', title: 'Assumptions', prompt: 'The numbers you are given, rounded the way you will use them, and anything you had to assume yourself.' },
    { id: 'requests', title: 'Requests per second', prompt: 'Uploads and views separately, on average and at peak.' },
    { id: 'storage', title: 'Storage', prompt: 'Per day, then over the three years.' },
    { id: 'bandwidth', title: 'Bandwidth', prompt: 'Data coming in and going out at peak, in bits per second as well as bytes.' },
    { id: 'servers', title: 'Servers', prompt: 'How many application servers, and what headroom you added and why.' },
    { id: 'verdict', title: 'What it tells you', prompt: 'The number that shapes the design most, what you would do about it, and the assumption you would measure first.' },
  ],
  selfCheck: [
    'Can a reader check every line from the units alone?',
    'Are bits and bytes, and per day and per second, kept apart everywhere?',
    'Does storage include both sizes of each photo and every copy?',
    'Do your bandwidth figures count what each view really downloads?',
    'Would the system still cope at peak with one server out of service?',
    'Is each answer believable to within a factor of ten, compared with something you already know?',
    'If your least certain assumption were ten times too low, which of your conclusions would change?',
  ],
  timerMinutes: 20,
};

export default meta;
