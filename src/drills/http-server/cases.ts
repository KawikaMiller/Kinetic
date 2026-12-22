import type { Assert, Case } from '../types.ts';
import { scenario } from '../runner/helpers.ts';
import { fakeConnection, joinBytes, seededCuts, type FakeConnection, type FakeConnectionOptions, type SimConnection } from '../sim/connection.ts';

type Handle = (conn: SimConnection) => Promise<void>;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const request = (head: string[], body: Uint8Array = new Uint8Array()) => joinBytes([encoder.encode(`${head.join('\r\n')}\r\n\r\n`), body]);

const post = (path: string, body: string | Uint8Array) => {
  const bytes = typeof body === 'string' ? encoder.encode(body) : body;
  return request([`POST ${path} HTTP/1.1`, 'Host: test', `Content-Length: ${bytes.length}`], bytes);
};

async function serve(subject: unknown, incoming: Uint8Array, options?: FakeConnectionOptions): Promise<FakeConnection> {
  const conn = fakeConnection(incoming, options);
  await (subject as Handle)(conn);
  return conn;
}

interface Response {
  status: number;
  body: Uint8Array;
}

/** Reads back what was written, checking the response is well formed. */
function parse(t: Assert, conn: FakeConnection, label: string): Response {
  t.ok(conn.isClosed(), `${label}: the connection should be closed`);
  const bytes = conn.written();
  // One character per byte, so positions in this string are positions in the bytes.
  const text = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  const end = text.indexOf('\r\n\r\n');
  t.ok(end >= 0, `${label}: no response with an empty line after the headers (wrote ${bytes.length} bytes)`);
  const [statusLine, ...headers] = text.slice(0, end).split('\r\n');
  const status = /^HTTP\/1\.1 (\d{3}) /.exec(statusLine);
  t.ok(status, `${label}: bad status line "${statusLine}"`);
  const body = bytes.slice(end + 4);
  const length = headers.map((h) => /^content-length:\s*(\d+)\s*$/i.exec(h)).find(Boolean);
  t.ok(length, `${label}: the response needs a Content-Length header`);
  t.equal(Number(length![1]), body.length, `${label}: Content-Length against the bytes in the body`);
  return { status: Number(status![1]), body };
}

async function expectResponse(t: Assert, subject: unknown, incoming: Uint8Array, status: number, body?: string, options?: FakeConnectionOptions, label = 'response') {
  const response = parse(t, await serve(subject, incoming, options), label);
  t.equal(response.status, status, `${label}: status`);
  if (body !== undefined) t.equal(decoder.decode(response.body), body, `${label}: body`);
}

const hello = request(['GET /hello HTTP/1.1', 'Host: test']);
const echo = post('/echo', 'héllo ☕ wörld');

export default [
  scenario('GET /hello', async (subject, t) => {
    await expectResponse(t, subject, hello, 200, 'hello');
  }),
  scenario('A request that arrives one byte at a time', async (subject, t) => {
    const cuts = Array.from(hello, (_, i) => i);
    await expectResponse(t, subject, hello, 200, 'hello', { cuts });
  }),
  scenario('A request split in two, at every possible place', async (subject, t) => {
    for (let cut = 1; cut < echo.length; cut++) await expectResponse(t, subject, echo, 200, 'héllo ☕ wörld', { cuts: [cut] }, `split after byte ${cut}`);
  }),
  scenario('A request split at random into small pieces', async (subject, t) => {
    for (let seed = 1; seed <= 100; seed++) {
      await expectResponse(t, subject, echo, 200, 'héllo ☕ wörld', { cuts: seededCuts(echo.length, seed, 9) }, `seed ${seed}`);
    }
  }),
  scenario('X-Name is read whatever its capitals', async (subject, t) => {
    await expectResponse(t, subject, request(['GET /whoami HTTP/1.1', 'Host: test', 'x-NAME: Ada Lovelace']), 200, 'Ada Lovelace');
    await expectResponse(t, subject, request(['GET /whoami HTTP/1.1', 'Host: test']), 200, 'anonymous');
  }),
  scenario('Echo with an empty body and with no Content-Length', async (subject, t) => {
    await expectResponse(t, subject, post('/echo', ''), 200, '');
    await expectResponse(t, subject, request(['POST /echo HTTP/1.1', 'Host: test']), 200, '');
  }),
  scenario('Echo returns any bytes unchanged', async (subject, t) => {
    const body = Uint8Array.from({ length: 256 }, (_, i) => i);
    const response = parse(t, await serve(subject, post('/echo', body), { cuts: [60, 200] }), 'response');
    t.equal(response.status, 200, 'status');
    t.equal(Array.from(response.body), Array.from(body), 'body bytes');
  }),
  scenario('A body containing an empty line', async (subject, t) => {
    await expectResponse(t, subject, post('/echo', 'a\r\n\r\nb'), 200, 'a\r\n\r\nb');
  }),
  scenario('Unknown paths give 404', async (subject, t) => {
    await expectResponse(t, subject, request(['GET /nope HTTP/1.1']), 404);
    await expectResponse(t, subject, request(['GET /hello/there HTTP/1.1']), 404);
    await expectResponse(t, subject, post('/nope', 'data'), 404);
  }),
  scenario('The wrong method on a known path gives 405', async (subject, t) => {
    await expectResponse(t, subject, post('/hello', 'data'), 405);
    await expectResponse(t, subject, request(['GET /echo HTTP/1.1']), 405);
    await expectResponse(t, subject, request(['DELETE /whoami HTTP/1.1']), 405);
  }),
  scenario('A malformed request line gives 400', async (subject, t) => {
    for (const line of ['NONSENSE', 'GET /hello', 'GET /hello FTP/1.0', 'GET /a b HTTP/1.1']) {
      await expectResponse(t, subject, request([line]), 400, undefined, undefined, `"${line}"`);
    }
  }),
  scenario('A bad Content-Length gives 400', async (subject, t) => {
    for (const value of ['ten', '-1', '1.5']) {
      await expectResponse(t, subject, request(['POST /echo HTTP/1.1', `Content-Length: ${value}`]), 400, undefined, undefined, `Content-Length: ${value}`);
    }
  }),
  scenario('Hanging up early gets no response', async (subject, t) => {
    const partial = [new Uint8Array(), encoder.encode('GET /hel'), hello.slice(0, hello.length - 2), echo.slice(0, echo.length - 3)];
    for (const incoming of partial) {
      const conn = await serve(subject, incoming, { hangsUp: true });
      const label = `after ${incoming.length} bytes`;
      t.equal(conn.written().length, 0, `${label}: bytes written`);
      t.ok(conn.isClosed(), `${label}: the connection should be closed`);
    }
  }),
  scenario('Two connections served at the same time', async (subject, t) => {
    const a = post('/echo', 'first client '.repeat(20));
    const b = post('/echo', 'SECOND '.repeat(30));
    const [ra, rb] = await Promise.all([serve(subject, a, { cuts: seededCuts(a.length, 1, 11) }), serve(subject, b, { cuts: seededCuts(b.length, 2, 13) })]);
    t.equal(decoder.decode(parse(t, ra, 'first').body), 'first client '.repeat(20), 'first body');
    t.equal(decoder.decode(parse(t, rb, 'second').body), 'SECOND '.repeat(30), 'second body');
  }),
  scenario('A 200,000-byte body in small pieces', async (subject, t) => {
    const body = Uint8Array.from({ length: 200_000 }, (_, i) => i % 251);
    const incoming = post('/echo', body);
    const response = parse(t, await serve(subject, incoming, { cuts: seededCuts(incoming.length, 3, 200) }), 'response');
    t.ok(response.body.length === body.length && response.body.every((b, i) => b === body[i]), 'the body should come back unchanged');
  }),
] satisfies Case[];
