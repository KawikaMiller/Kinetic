export interface User {
  email: string;
  code: string;
}

export interface CodeSource {
  next(): string;
}

export interface UserStore {
  find(email: string): User | undefined;
  add(user: User): void;
  count(): number;
}

export interface MailerMock {
  /** Announces one mail that must be sent. */
  expect(to: string, containing: string): void;
  send(to: string, text: string): void;
  /** Throws unless exactly the announced mail was sent. */
  verify(): void;
}

export interface Doubles {
  codes: CodeSource;
  users: UserStore;
  mailer: MailerMock;
}

/** The service under test. It is finished: leave it as it is (the tests use their own copy). */
export function register(deps: Doubles, email: string): 'registered' | 'duplicate' {
  if (!email.includes('@')) throw new Error(`not an email address: ${email}`);
  if (deps.users.find(email)) return 'duplicate';
  const code = deps.codes.next();
  deps.users.add({ email, code });
  deps.mailer.send(email, `Your confirmation code is ${code}`);
  return 'registered';
}

/** Build the stand-ins. See the problem statement for what each one must do. */
export function makeDoubles(cannedCodes: string[]): Doubles {
  throw new Error('Not implemented');
}
