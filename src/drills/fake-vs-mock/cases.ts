import type { Case } from '../types.ts';
import { scenario } from '../runner/helpers.ts';

interface User {
  email: string;
  code: string;
}

interface Doubles {
  codes: { next(): string };
  users: { find(email: string): User | undefined; add(user: User): void; count(): number };
  mailer: { expect(to: string, containing: string): void; send(to: string, text: string): void; verify(): void };
}

const doubles = (subject: unknown, codes: string[] = ['1111', '2222', '3333']) => (subject as (c: string[]) => Doubles)(codes);

/** The tests' own copy of the service in the starter. */
function register(deps: Doubles, email: string): 'registered' | 'duplicate' {
  if (!email.includes('@')) throw new Error(`not an email address: ${email}`);
  if (deps.users.find(email)) return 'duplicate';
  const code = deps.codes.next();
  deps.users.add({ email, code });
  deps.mailer.send(email, `Your confirmation code is ${code}`);
  return 'registered';
}

export default [
  scenario('Codes come out in the order given', (subject, t) => {
    const { codes } = doubles(subject, ['b', 'a', 'b']);
    t.equal([codes.next(), codes.next(), codes.next()], ['b', 'a', 'b']);
  }),
  scenario('Running out of codes throws', (subject, t) => {
    const { codes } = doubles(subject, ['only']);
    codes.next();
    t.throws(() => codes.next());
  }),
  scenario('No canned codes at all: the first request throws', (subject, t) => {
    const { codes } = doubles(subject, []);
    t.throws(() => codes.next());
  }),
  scenario('The canned list you pass in is not consumed', (subject, t) => {
    const list = ['1', '2'];
    const { codes } = doubles(subject, list);
    codes.next();
    t.equal(list, ['1', '2']);
  }),
  scenario('A new store is empty', (subject, t) => {
    const { users } = doubles(subject);
    t.equal(users.count(), 0);
    t.equal(users.find('a@x.io'), undefined);
  }),
  scenario('The store remembers what was added', (subject, t) => {
    const { users } = doubles(subject);
    users.add({ email: 'a@x.io', code: '1' });
    users.add({ email: 'b@x.io', code: '2' });
    t.equal(users.find('a@x.io'), { email: 'a@x.io', code: '1' });
    t.equal(users.find('b@x.io'), { email: 'b@x.io', code: '2' });
    t.equal(users.find('A@x.io'), undefined, 'case matters');
    t.equal(users.count(), 2);
  }),
  scenario('The store refuses the same email twice', (subject, t) => {
    const { users } = doubles(subject);
    users.add({ email: 'a@x.io', code: '1' });
    t.throws(() => users.add({ email: 'a@x.io', code: '2' }));
    t.equal(users.find('a@x.io'), { email: 'a@x.io', code: '1' }, 'the first user stays');
    t.equal(users.count(), 1);
  }),
  scenario('The store keeps its own copy', (subject, t) => {
    const { users } = doubles(subject);
    const mine = { email: 'a@x.io', code: '1' };
    users.add(mine);
    mine.code = 'changed';
    t.equal(users.find('a@x.io')?.code, '1', 'after changing the object passed to add');
    const found = users.find('a@x.io');
    if (found) found.code = 'changed';
    t.equal(users.find('a@x.io')?.code, '1', 'after changing the object returned by find');
  }),
  scenario('Each call makes fresh stand-ins', (subject, t) => {
    const first = doubles(subject);
    first.users.add({ email: 'a@x.io', code: '1' });
    first.codes.next();
    first.mailer.expect('a@x.io', '1');
    const second = doubles(subject);
    t.equal(second.users.count(), 0, 'users');
    t.equal(second.codes.next(), '1111', 'codes');
    second.mailer.verify();
  }),
  scenario('A mock with no expectations and no mail is satisfied', (subject) => {
    doubles(subject).mailer.verify();
  }),
  scenario('A healthy sign-up satisfies all three', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '1111');
    t.equal(register(d, 'a@x.io'), 'registered');
    d.mailer.verify();
    t.equal(d.users.find('a@x.io'), { email: 'a@x.io', code: '1111' });
  }),
  scenario('Signing up twice sends one mail', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '1111');
    register(d, 'a@x.io');
    t.equal(register(d, 'a@x.io'), 'duplicate');
    d.mailer.verify();
    t.equal(d.users.count(), 1);
  }),
  scenario('Verifying catches a mail that was never sent', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '1111');
    d.users.add({ email: 'a@x.io', code: '1111' }); // a service that saves and forgets to mail
    t.throws(() => d.mailer.verify());
  }),
  scenario('A mail nobody announced is refused', (subject, t) => {
    const d = doubles(subject);
    t.throws(() => d.mailer.send('a@x.io', 'hello'));
    t.throws(() => d.mailer.verify(), 'verify should fail too');
  }),
  scenario('A second copy of an announced mail is refused', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', 'hi');
    d.mailer.send('a@x.io', 'hi');
    t.throws(() => d.mailer.send('a@x.io', 'hi'));
    t.throws(() => d.mailer.verify());
  }),
  scenario('Announcing a mail twice allows two', (subject) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', 'hi');
    d.mailer.expect('a@x.io', 'hi');
    d.mailer.send('a@x.io', 'hi');
    d.mailer.send('a@x.io', 'hi');
    d.mailer.verify();
  }),
  scenario('Announced mail may arrive in any order', (subject) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '2222');
    d.mailer.expect('b@x.io', '1111');
    register(d, 'b@x.io'); // gets 1111
    register(d, 'a@x.io'); // gets 2222
    d.mailer.verify();
  }),
  scenario('Mail to the wrong address is caught', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '1111');
    t.throws(() => d.mailer.send('b@x.io', 'Your confirmation code is 1111'));
    t.throws(() => d.mailer.verify());
  }),
  scenario('Mail with the wrong code is caught', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '1111');
    t.throws(() => d.mailer.send('a@x.io', 'Your confirmation code is 9999'));
    t.throws(() => d.mailer.verify());
  }),
  scenario('A service that swallows the error is still caught', (subject, t) => {
    const d = doubles(subject);
    d.mailer.expect('a@x.io', '1111');
    d.mailer.send('a@x.io', 'code 1111');
    try {
      d.mailer.send('a@x.io', 'code 1111');
    } catch {
      // the broken service carries on as if nothing happened
    }
    t.throws(() => d.mailer.verify());
  }),
] satisfies Case[];
