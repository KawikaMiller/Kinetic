import type { Assert, Case } from '../types.ts';
import { callCase, scenario } from '../runner/helpers.ts';

type Add = (text: string) => number;

/** The call must throw, and the message must name each of `mentioned`. */
function refuses(subject: unknown, t: Assert, text: string, mentioned: string[]) {
  const add = subject as Add;
  t.throws(() => add(text), 'negative numbers should throw');
  let message = '';
  try {
    add(text);
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }
  for (const number of mentioned) t.ok(message.includes(number), `the message "${message}" should contain ${number}`);
}

export default [
  callCase('Step 1: empty text is 0', [''], 0),
  callCase('Step 2: one number is itself', ['7'], 7),
  callCase('Step 3: two numbers separated by a comma', ['1,2'], 3),
  callCase('Step 4: any amount of numbers', ['1,2,3,4,5'], 15),
  callCase('Step 4: a long list', () => [Array.from({ length: 10_000 }, () => '1').join(',')], 10_000),
  callCase('Step 5: newlines separate too', ['1\n2,3'], 6),
  callCase('Step 6: the first line can declare a separator', ['//;\n1;2'], 3),
  callCase('Step 6: a declared separator can be any character', ['//.\n2.3.4'], 9),
  callCase('Step 6: newlines still separate after a declaration', ['//;\n1;2\n3'], 6),
  scenario('Step 7: a negative number throws and is named', (subject, t) => {
    refuses(subject, t, '1,-2,3', ['-2']);
  }),
  scenario('Step 7: every negative number is named', (subject, t) => {
    refuses(subject, t, '1,-2,3,-4\n-5', ['-2', '-4', '-5']);
  }),
  scenario('Step 7: negatives are refused with a declared separator', (subject, t) => {
    refuses(subject, t, '//;\n-1;2', ['-1']);
  }),
  callCase('Step 8: numbers above 1000 are ignored', ['2,1001'], 2),
  callCase('Step 8: 1000 still counts', ['1000,2'], 1002),
  callCase('Step 8: only an ignored number', ['5000'], 0),
  callCase('Step 9: a longer separator in brackets', ['//[***]\n1***2***3'], 6),
  callCase('Step 10: several separators', ['//[*][%]\n1*2%3'], 6),
  callCase('Step 10: several longer separators', ['//[**][%%%]\n4**5%%%6'], 15),
  callCase('Step 10: where two separators fit, the longer one is meant', ['//[*][*%]\n1*%2*3'], 6),
  callCase('All the rules at once', ['//[;;][#]\n1;;2#1001\n3'], 6),
] satisfies Case[];
