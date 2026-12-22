interface Connection {
  /** The next bytes that arrived, or null once the client has hung up. */
  read(): Promise<Uint8Array | null>;
  write(bytes: Uint8Array): Promise<void>;
  close(): void;
}

/**
 * Read one HTTP/1.1 request from `conn`, write the response and close the connection.
 *
 * GET /hello -> "hello". GET /whoami -> the X-Name header, or "anonymous". POST /echo -> the body.
 * Wrong method on a known path: 405. Unknown path: 404. Bad request line or Content-Length: 400.
 * Client hangs up before the request is complete: send nothing.
 *
 * `new TextEncoder().encode(text)` and `new TextDecoder().decode(bytes)` convert to and from UTF-8.
 */
export async function handleConnection(conn: Connection): Promise<void> {
  throw new Error('Not implemented');
}
