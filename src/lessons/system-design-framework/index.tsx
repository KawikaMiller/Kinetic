import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'A system design answer is a routine, not a flash of inspiration: ask for requirements, do the numbers, sketch the API, design the data, add scale one step at a time, then say what breaks.',
    what: 'The building blocks are the easy part; under time pressure the hard part is the order. Requirements decide what to build, the numbers decide whether one machine will do, the API and data model fix the shape, and each scaling step (load balancer, cache, replicas, shards) is added only because a number asks for it. Here one example, a URL shortener, is walked through all six stages, and the diagram grows as you go.',
    analogy: 'Planning a road trip. You settle where you are going and who is coming (requirements), work out distance and fuel (numbers), pick the route (API and data), and only then book extra cars and rest stops (scale). Booking the cars first is how you end up in the wrong city.',
    useCases: [
      'Opening a system design interview with a plan the interviewer can follow',
      'Writing the first page of a design doc: goals, estimates, API, data, risks',
      'Sizing a feature in a planning meeting before anyone writes code',
      'Reviewing a proposed architecture by asking which number each box answers',
    ],
    why: 'Interviews and design reviews reward a clear order more than a clever box. A routine lets you start without a blank page, keeps you from jumping to shards before you know the traffic, and gives the other person places to steer. It builds on the single-topic lessons: each stage here points to the one that goes deeper.',
    watch: 'The drawing grows from a dashed black box into the full design. A box with a yellow outline is the part in focus at this step, and a glowing edge between two yellow boxes is the path being discussed. Violet boxes are the shards. A box that turns red, with a short red label such as hot key or codes run out, is the part that fails in the trade-offs stage, and the dashed outline named one region turns red when the whole region goes down. In the six stage buttons, yellow is the current stage and green is one you have passed. The numbers are illustrative assumptions, not measurements, and the code-clash demo is simulated with a seeded random generator.',
  },
  tryThis: [
    'In Requirements, switch Click analytics on and step to API: which redirect status does the lesson now prefer, and what does picking the other one cost?',
    'In Numbers, drag New links per day to 500 million and Years kept to 10, switch off expiry in Requirements, then read the storage row and the code length needed in Data.',
    'In API, pick 301 and then 302: how many requests does the server see when one person opens a link 10 times?',
    'In Data, choose Hash + truncate with 2-character codes and 1,000 links. How close is the clash count to the expected one? Change the seed and try again.',
    'In Trade-offs, switch availability to 99.99% in Requirements and read the single-region outage card again: what changed in what you would say?',
  ],
  keyIdeas: [
    'Go in order: requirements, numbers, API, data, scale, trade-offs. Each stage gives the next one its inputs.',
    'Add a box only because a number asks for it: a cache for read load, shards for storage, and a replica for reads or failover.',
    'A 7-character base62 code gives 62⁷, about 3.5 trillion, codes. Random or hashed codes can clash long before that many exist.',
    'A 301 saves load because browsers remember it, and a 302 keeps every click visible. The requirements decide which one fits.',
  ],
  quiz: [
    {
      q: 'An interviewer says "design a URL shortener". What is the best first move?',
      options: [
        'Ask what it must do and how well, then settle the functional and non-functional needs',
        'Draw the full architecture first, with a cache and shards, to show you know the parts',
        'Pick a database straight away, since the whole design depends on that one choice',
        'Start with the short-code algorithm, because that is the hardest part of the problem',
      ],
      answer: 0,
      why: 'Requirements decide everything after them: whether aliases, expiry or analytics exist changes the API, the data and the load. Drawing boxes first has nothing to justify them, and the database choice depends on numbers you have not estimated yet.',
    },
    {
      q: 'The estimate says 12,000 redirects per second at peak and 9 TB of links after five years. What does that point to?',
      options: [
        'A cache for the read load, and shards because the storage outgrows one database node',
        'Shards for the read load, and a cache because the storage outgrows one database node',
        'No scaling steps yet, because estimates this rough should never change the design',
        'A second region first, since numbers like these are about availability, not load',
      ],
      answer: 0,
      why: 'The read rate asks for a cache and the storage figure asks for shards, so each box answers one number. Swapping them gets the reasons backwards: shards split data, a cache absorbs repeat reads. A rough estimate is exactly what justifies the first boxes, and a second region answers a different question.',
    },
    {
      q: 'Why can random 7-character base62 codes clash long before 62⁷ links exist?',
      options: [
        'By the birthday bound, repeats are likely from about the square root of the space',
        'Random generators repeat their output after a fixed number of draws, whatever the space',
        'Base62 loses information when numbers are written in it, so different values collide',
        'A 7-character code is too short for any service that hands out more than a million links',
      ],
      answer: 0,
      why: 'Collisions appear once the number of draws reaches about the square root of the keyspace, which is a few million for 62⁷. Base62 itself is lossless, and the table can hold trillions of distinct codes. The clash is why random codes need a lookup and a retry.',
    },
    {
      q: 'Click analytics is a requirement. Which redirect fits, and why?',
      options: [
        '302, because a temporary redirect sends every click back through the server to be counted',
        '301, because a permanent redirect is cached and so counts each visit more accurately',
        '301, because it is the only status that a browser will follow to a different site',
        '302, because it makes the redirect cheaper for the server than a permanent one does',
      ],
      answer: 0,
      why: 'A browser may keep a 301 and skip the server on later visits, so those clicks go uncounted. A 302 is not kept the same way, so each click arrives and can be counted, at the cost of that extra load.',
    },
  ],
};
export default lesson;
