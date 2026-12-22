import type { DrillMeta } from '../types.ts';

export default {
  id: 'http-server',
  lessonId: 'sockets-api',
  title: 'Build a Tiny HTTP Server',
  entry: 'handleConnection',
  difficulty: 'stretch',
  prompt: [
    'Answer one HTTP/1.1 request arriving on a connection, then close the connection.',
    'The network is faked. `await conn.read()` gives the next bytes that arrived, split wherever the network happened to split them (mid-line, mid-character), or `null` once the client has hung up. `await conn.write(bytes)` sends, and `conn.close()` closes. If you read when the whole request has already arrived and the client is waiting for you, the fake throws instead of waiting for ever.',
    'A request is a request line (`GET /path HTTP/1.1`), header lines, an empty line, then a body of exactly `Content-Length` bytes (no header means no body). Lines end with `\\r\\n`. Header names are case-insensitive.',
    'Routes: `GET /hello` answers 200 with the body `hello`. `GET /whoami` answers 200 with the value of the `X-Name` header, or `anonymous`. `POST /echo` answers 200 with the request body, byte for byte.',
    'A known path with the wrong method: 405. Any other path: 404. A request line that is not three space-separated parts ending in an `HTTP/` version, or a `Content-Length` that is not a whole number of at least 0: 400. If the client hangs up before the request is complete, send nothing.',
    'A response is a status line (`HTTP/1.1 200 OK`), headers including a correct `Content-Length`, an empty line and the body. Read the whole request before answering.',
  ],
  examples: [
    { call: 'GET /hello HTTP/1.1\\r\\nHost: x\\r\\n\\r\\n', returns: 'HTTP/1.1 200 OK\\r\\nContent-Length: 5\\r\\n\\r\\nhello' },
    { call: 'POST /hello HTTP/1.1\\r\\n\\r\\n', returns: 'a 405 response' },
  ],
  constraints: ['`Content-Length` counts bytes, not characters.', 'Always close the connection before the returned promise resolves.', 'The biggest request body is 200,000 bytes.'],
  think: ['One `read()` gives you some bytes. How do you know whether you have the whole request?', 'What do you know after the empty line that you did not know before it?'],
  hints: [
    'What if the first `read()` returns only `GE`? And what if it returns the headers and half of the body?',
    'Framing: keep reading into a buffer until the blank line appears, take the body length from the headers, then keep reading until that many bytes have arrived.',
  ],
  csharp: 'practice/Drills/Builds/TinyHttpServer.cs',
} satisfies DrillMeta;
