namespace Drills.Craft;

/// <summary>
/// Fake, Stub or Mock? SignupService below is finished. You are testing it without the real
/// dependencies, so write the three stand-ins. Leave the service as it is.
///
/// - StubCodes (a stub): Next() hands out the canned codes in order, and throws
///   InvalidOperationException once they are used up. It must not change the array passed in.
/// - FakeUserStore (a fake): a small but working in-memory store. Find(email) returns the user or
///   null; Add(user) throws InvalidOperationException if that email is already stored; Count.
///   (User is an immutable record, so handing it out is safe.)
/// - MockMailer (a mock): Expect(to, containing) announces one mail that must be sent to "to" with
///   "containing" somewhere in its text. Send uses up one matching expectation and throws
///   InvalidOperationException if there is none. Verify() throws InvalidOperationException if any
///   announced mail was never sent, or any unannounced send was ever attempted, even one whose
///   exception the caller caught.
///
///   mailer.Expect("a@x.io", "1234"); service.Register("a@x.io"); mailer.Verify();  -> passes
///   mailer.Expect("a@x.io", "1234"); mailer.Verify();                              -> throws
///
/// Emails match exactly (case matters).
///
/// Before coding, answer in chat:
/// - For each of the three, what does a test need: an answer, working behaviour, or a record?
/// - Which one would let a broken service pass if you wrote it too forgivingly?
/// </summary>
public static class FakeVsMock
{
    public sealed record User(string Email, string Code);

    public interface ICodeSource
    {
        string Next();
    }

    public interface IUserStore
    {
        User? Find(string email);
        void Add(User user);
        int Count { get; }
    }

    public interface IMailer
    {
        void Send(string to, string text);
    }

    /// <summary>The service under test. It is finished.</summary>
    public sealed class SignupService(ICodeSource codes, IUserStore users, IMailer mailer)
    {
        /// <returns>True when a new user was registered, false when the email was already known.</returns>
        public bool Register(string email)
        {
            if (!email.Contains('@')) throw new ArgumentException($"not an email address: {email}", nameof(email));
            if (users.Find(email) is not null) return false;
            var code = codes.Next();
            users.Add(new User(email, code));
            mailer.Send(email, $"Your confirmation code is {code}");
            return true;
        }
    }

    public sealed class StubCodes : ICodeSource
    {
        public StubCodes(params string[] codes) => throw new NotImplementedException();

        public string Next() => throw new NotImplementedException();
    }

    public sealed class FakeUserStore : IUserStore
    {
        public FakeUserStore() => throw new NotImplementedException();

        public User? Find(string email) => throw new NotImplementedException();

        public void Add(User user) => throw new NotImplementedException();

        public int Count => throw new NotImplementedException();
    }

    public sealed class MockMailer : IMailer
    {
        public MockMailer() => throw new NotImplementedException();

        public void Expect(string to, string containing) => throw new NotImplementedException();

        public void Send(string to, string text) => throw new NotImplementedException();

        public void Verify() => throw new NotImplementedException();
    }
}
