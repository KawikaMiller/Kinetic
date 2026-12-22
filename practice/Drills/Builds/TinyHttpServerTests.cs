using System.Net;
using System.Net.Sockets;
using System.Text;

namespace Drills.Builds;

/// <summary>Real sockets on the loopback address. Every wait has a time limit.</summary>
[Trait("Phase", "7")]
public class TinyHttpServerTests
{
    private static readonly TimeSpan Patience = TimeSpan.FromSeconds(10);

    /// <summary>Every call into the server from the test has a time limit, Dispose included.</summary>
    private sealed class Running(TinyHttpServer server) : IDisposable
    {
        public int Port => GuardedRun.Run(() => server.Port);

        public void Dispose() => GuardedRun.Run(() =>
        {
            server.Dispose();
            return true;
        });
    }

    private static async Task<Running> Started()
    {
        var server = new TinyHttpServer();
        await Task.Run(server.Start).WaitAsync(Patience);
        return new Running(server);
    }

    private static byte[] Utf8(string text) => Encoding.UTF8.GetBytes(text);

    private static byte[] Request(string[] head, byte[]? body = null) =>
        [.. Utf8(string.Join("\r\n", head) + "\r\n\r\n"), .. body ?? []];

    private static byte[] Post(string path, byte[] body) =>
        Request([$"POST {path} HTTP/1.1", "Host: test", $"Content-Length: {body.Length}"], body);

    private static byte[] Hello => Request(["GET /hello HTTP/1.1", "Host: test"]);

    private static byte[] Echo => Post("/echo", Utf8("héllo ☕ wörld"));

    private sealed class Client : IDisposable
    {
        private readonly TcpClient _tcp = new() { NoDelay = true };
        private readonly CancellationTokenSource _limit = new(Patience * 2);

        /// <summary>Kept from the start: the client refuses to hand it out again after a half-close.</summary>
        private NetworkStream _stream = null!;

        public static async Task<Client> Connect(int port)
        {
            var client = new Client();
            await client._tcp.ConnectAsync(IPAddress.Loopback, port, client._limit.Token);
            client._stream = client._tcp.GetStream();
            return client;
        }

        /// <summary>Sends the bytes, pausing at each cut so the pieces arrive separately.</summary>
        public async Task Send(byte[] bytes, params int[] cuts)
        {
            var from = 0;
            foreach (var to in cuts.Append(bytes.Length))
            {
                if (from > 0) await Task.Delay(2, _limit.Token);
                await _stream.WriteAsync(bytes.AsMemory(from, to - from), _limit.Token);
                from = to;
            }
        }

        public void HangUp() => _tcp.Client.Shutdown(SocketShutdown.Send);

        /// <summary>Drops the connection with no goodbye.</summary>
        public void Abort()
        {
            _tcp.Client.LingerState = new LingerOption(true, 0);
            _tcp.Close();
        }

        /// <summary>Everything the server sends until it closes the connection.</summary>
        public async Task<byte[]> ReadToEnd()
        {
            using var all = new MemoryStream();
            using var limit = new CancellationTokenSource(Patience);
            try
            {
                await _stream.CopyToAsync(all, limit.Token);
            }
            catch (OperationCanceledException)
            {
                Assert.Fail($"the server had not closed the connection after {Patience.TotalSeconds} s ({all.Length} bytes received)");
            }
            return all.ToArray();
        }

        public void Dispose()
        {
            _tcp.Dispose();
            _limit.Dispose();
        }
    }

    private static (int Status, byte[] Body) Parse(byte[] response)
    {
        // Latin-1 keeps one character per byte, so positions in the text are positions in the bytes.
        var text = Encoding.Latin1.GetString(response);
        var end = text.IndexOf("\r\n\r\n", StringComparison.Ordinal);
        Assert.True(end >= 0, $"no response with an empty line after the headers (got {response.Length} bytes)");

        var lines = text[..end].Split("\r\n");
        Assert.Matches(@"^HTTP/1\.1 \d{3} ", lines[0]);
        var length = lines.Skip(1)
            .Select(line => line.Split(':', 2))
            .FirstOrDefault(h => h[0].Equals("Content-Length", StringComparison.OrdinalIgnoreCase));
        Assert.True(length is not null, "the response needs a Content-Length header");

        var body = response[(end + 4)..];
        Assert.Equal(body.Length, int.Parse(length![1]));
        return (int.Parse(lines[0].Split(' ')[1]), body);
    }

    private static async Task<(int Status, byte[] Body)> Exchange(Running server, byte[] request, params int[] cuts)
    {
        using var client = await Client.Connect(server.Port);
        await client.Send(request, cuts);
        return Parse(await client.ReadToEnd());
    }

    private static async Task Expect(Running server, byte[] request, int status, string? body = null, params int[] cuts)
    {
        var response = await Exchange(server, request, cuts);
        Assert.Equal(status, response.Status);
        if (body is not null) Assert.Equal(body, Encoding.UTF8.GetString(response.Body));
    }

    [Fact]
    public async Task GetHello()
    {
        using var server = await Started();
        await Expect(server, Hello, 200, "hello");
    }

    [Fact]
    public async Task ARequestThatArrivesOneByteAtATime()
    {
        using var server = await Started();
        await Expect(server, Hello, 200, "hello", Enumerable.Range(1, Hello.Length - 1).ToArray());
    }

    [Fact]
    public async Task ARequestSplitInTwo_AtEveryPlace()
    {
        using var server = await Started();
        for (var cut = 1; cut < Echo.Length; cut++)
            await Expect(server, Echo, 200, "héllo ☕ wörld", cut);
    }

    [Fact]
    public async Task ARequestSplitAtRandom()
    {
        using var server = await Started();
        for (var seed = 1; seed <= 10; seed++)
        {
            var random = new Random(seed);
            var cuts = new List<int>();
            for (var at = random.Next(1, 10); at < Echo.Length; at += random.Next(1, 10)) cuts.Add(at);
            await Expect(server, Echo, 200, "héllo ☕ wörld", [.. cuts]);
        }
    }

    [Fact]
    public async Task XName_IsReadWhateverItsCapitals()
    {
        using var server = await Started();
        await Expect(server, Request(["GET /whoami HTTP/1.1", "Host: test", "x-NAME: Ada Lovelace"]), 200, "Ada Lovelace");
        await Expect(server, Request(["GET /whoami HTTP/1.1", "Host: test"]), 200, "anonymous");
    }

    [Fact]
    public async Task Echo_WithAnEmptyBody_AndWithNoContentLength()
    {
        using var server = await Started();
        await Expect(server, Post("/echo", []), 200, "");
        await Expect(server, Request(["POST /echo HTTP/1.1", "Host: test"]), 200, "");
    }

    [Fact]
    public async Task Echo_ReturnsAnyBytesUnchanged()
    {
        using var server = await Started();
        var body = Enumerable.Range(0, 256).Select(i => (byte)i).ToArray();
        var response = await Exchange(server, Post("/echo", body), 60, 200);
        Assert.Equal(200, response.Status);
        Assert.Equal(body, response.Body);
    }

    [Fact]
    public async Task ABodyContainingAnEmptyLine()
    {
        using var server = await Started();
        await Expect(server, Post("/echo", Utf8("a\r\n\r\nb")), 200, "a\r\n\r\nb");
    }

    [Fact]
    public async Task UnknownPaths_Give404()
    {
        using var server = await Started();
        await Expect(server, Request(["GET /nope HTTP/1.1"]), 404);
        await Expect(server, Request(["GET /hello/there HTTP/1.1"]), 404);
        await Expect(server, Post("/nope", Utf8("data")), 404);
    }

    [Fact]
    public async Task TheWrongMethodOnAKnownPath_Gives405()
    {
        using var server = await Started();
        await Expect(server, Post("/hello", Utf8("data")), 405);
        await Expect(server, Request(["GET /echo HTTP/1.1"]), 405);
        await Expect(server, Request(["DELETE /whoami HTTP/1.1"]), 405);
    }

    [Theory]
    [InlineData("NONSENSE")]
    [InlineData("GET /hello")]
    [InlineData("GET /hello FTP/1.0")]
    [InlineData("GET /a b HTTP/1.1")]
    public async Task AMalformedRequestLine_Gives400(string line)
    {
        using var server = await Started();
        await Expect(server, Request([line]), 400);
    }

    [Theory]
    [InlineData("ten")]
    [InlineData("-1")]
    [InlineData("1.5")]
    public async Task ABadContentLength_Gives400(string value)
    {
        using var server = await Started();
        await Expect(server, Request(["POST /echo HTTP/1.1", $"Content-Length: {value}"]), 400);
    }

    [Fact]
    public async Task HangingUpEarly_GetsNoResponse()
    {
        using var server = await Started();
        foreach (var partial in new[] { [], Utf8("GET /hel"), Hello[..^2], Echo[..^3] })
        {
            using var client = await Client.Connect(server.Port);
            await client.Send(partial);
            client.HangUp();
            Assert.Empty(await client.ReadToEnd());
        }
    }

    [Fact]
    public async Task AClientThatVanishes_DoesNotBreakTheServer()
    {
        using var server = await Started();
        using (var rude = await Client.Connect(server.Port))
        {
            await rude.Send(Hello[..10]);
            rude.Abort();
        }
        await Task.Delay(50);
        await Expect(server, Hello, 200, "hello");
    }

    [Fact]
    public async Task ASlowClient_DoesNotHoldUpOthers()
    {
        using var server = await Started();
        var slowRequest = Post("/echo", Utf8("slow but sure"));
        using var slow = await Client.Connect(server.Port);
        await slow.Send(slowRequest[..20]);

        await Expect(server, Hello, 200, "hello");

        await slow.Send(slowRequest[20..]);
        Assert.Equal("slow but sure", Encoding.UTF8.GetString(Parse(await slow.ReadToEnd()).Body));
    }

    [Fact]
    public async Task ALargeBody()
    {
        using var server = await Started();
        var body = Enumerable.Range(0, 200_000).Select(i => (byte)(i % 251)).ToArray();
        var response = await Exchange(server, Post("/echo", body), 100, 50_000, 120_000);
        Assert.Equal(200, response.Status);
        Assert.Equal(body, response.Body);
    }

    [Fact]
    public async Task AfterDispose_NothingIsListening()
    {
        var server = await Started();
        var port = server.Port;
        await Expect(server, Hello, 200, "hello");
        server.Dispose();
        server.Dispose();

        await Assert.ThrowsAnyAsync<SocketException>(async () =>
        {
            using var client = await Client.Connect(port);
        });
    }
}
