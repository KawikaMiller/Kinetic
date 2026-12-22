namespace Drills.Builds;

/// <summary>
/// Build: a tiny HTTP/1.1 server on raw sockets (TcpListener or Socket; not HttpListener or
/// ASP.NET).
///
/// - Start():   listens on 127.0.0.1, on a free port the system picks, and returns at once.
/// - Port:      the port being listened on, once started.
/// - Dispose(): stops listening. Safe to call twice.
///
/// Each connection carries one request. Read it, answer it, close the connection. A client that
/// is slow, or that disappears, must not hold up or break the others.
///
/// A request is a request line ("GET /path HTTP/1.1"), header lines, an empty line, then a body of
/// exactly Content-Length bytes (no header means no body). Lines end with \r\n. Header names are
/// case-insensitive. The bytes may arrive in pieces of any size.
///
/// - GET /hello:   200, body "hello".
/// - GET /whoami:  200, body is the value of the X-Name header, or "anonymous".
/// - POST /echo:   200, body is the request body, byte for byte.
/// - A known path with the wrong method: 405. Any other path: 404.
/// - A request line that is not three space-separated parts ending in an HTTP/ version, or a
///   Content-Length that is not a whole number of at least 0: 400.
/// - The client hangs up before the request is complete: send nothing.
///
/// A response is a status line ("HTTP/1.1 200 OK"), headers including a correct Content-Length
/// (in bytes), an empty line and the body. Read the whole request before answering.
///
/// Before coding, answer in chat: one read gives you some bytes; how do you know whether you have
/// the whole request? What is waiting on what while one client is slow?
/// </summary>
public class TinyHttpServer : IDisposable
{
    public int Port => throw new NotImplementedException();

    public void Start() => throw new NotImplementedException();

    public void Dispose() => throw new NotImplementedException();
}
