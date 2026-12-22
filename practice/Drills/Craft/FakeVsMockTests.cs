using static Drills.Craft.FakeVsMock;

namespace Drills.Craft;

[Trait("Phase", "8")]
public class FakeVsMockTests
{
    private sealed record Doubles(StubCodes Codes, FakeUserStore Users, MockMailer Mailer)
    {
        public SignupService Service => new(Codes, Users, Mailer);
    }

    private static Doubles Make() => new(new StubCodes("1111", "2222", "3333"), new FakeUserStore(), new MockMailer());

    [Fact]
    public void Codes_ComeOutInOrder()
    {
        var codes = new StubCodes("b", "a", "b");
        Assert.Equal(new[] { "b", "a", "b" }, new[] { codes.Next(), codes.Next(), codes.Next() });
    }

    [Fact]
    public void Codes_RunningOut_Throws()
    {
        var codes = new StubCodes("only");
        codes.Next();
        Assert.Throws<InvalidOperationException>(() => codes.Next());
    }

    [Fact]
    public void Codes_NoneAtAll_Throws()
    {
        var codes = new StubCodes();
        Assert.Throws<InvalidOperationException>(() => codes.Next());
    }

    [Fact]
    public void Codes_DoNotConsumeTheCallersArray()
    {
        string[] list = ["1", "2"];
        new StubCodes(list).Next();
        Assert.Equal(new[] { "1", "2" }, list);
    }

    [Fact]
    public void Store_NewIsEmpty()
    {
        var users = new FakeUserStore();
        Assert.Equal(0, users.Count);
        Assert.Null(users.Find("a@x.io"));
    }

    [Fact]
    public void Store_RemembersWhatWasAdded()
    {
        var users = new FakeUserStore();
        users.Add(new User("a@x.io", "1"));
        users.Add(new User("b@x.io", "2"));
        Assert.Equal(new User("a@x.io", "1"), users.Find("a@x.io"));
        Assert.Equal(new User("b@x.io", "2"), users.Find("b@x.io"));
        Assert.Null(users.Find("A@x.io"));
        Assert.Equal(2, users.Count);
    }

    [Fact]
    public void Store_RefusesTheSameEmailTwice()
    {
        var users = new FakeUserStore();
        users.Add(new User("a@x.io", "1"));
        Assert.Throws<InvalidOperationException>(() => users.Add(new User("a@x.io", "2")));
        Assert.Equal(new User("a@x.io", "1"), users.Find("a@x.io"));
        Assert.Equal(1, users.Count);
    }

    [Fact]
    public void Doubles_AreIndependent()
    {
        var first = Make();
        first.Users.Add(new User("a@x.io", "1"));
        first.Codes.Next();
        first.Mailer.Expect("a@x.io", "1");
        var second = Make();
        Assert.Equal(0, second.Users.Count);
        Assert.Equal("1111", second.Codes.Next());
        second.Mailer.Verify();
    }

    [Fact]
    public void Mock_NothingExpected_NothingSent_IsSatisfied() => new MockMailer().Verify();

    [Fact]
    public void HealthySignUp_SatisfiesAllThree()
    {
        var d = Make();
        d.Mailer.Expect("a@x.io", "1111");
        Assert.True(d.Service.Register("a@x.io"));
        d.Mailer.Verify();
        Assert.Equal(new User("a@x.io", "1111"), d.Users.Find("a@x.io"));
    }

    [Fact]
    public void SigningUpTwice_SendsOneMail()
    {
        var d = Make();
        d.Mailer.Expect("a@x.io", "1111");
        d.Service.Register("a@x.io");
        Assert.False(d.Service.Register("a@x.io"));
        d.Mailer.Verify();
        Assert.Equal(1, d.Users.Count);
    }

    [Fact]
    public void Verify_CatchesAMailNeverSent()
    {
        var d = Make();
        d.Mailer.Expect("a@x.io", "1111");
        d.Users.Add(new User("a@x.io", "1111"));   // a service that saves and forgets to mail
        Assert.Throws<InvalidOperationException>(() => d.Mailer.Verify());
    }

    [Fact]
    public void UnannouncedMail_IsRefused()
    {
        var mailer = new MockMailer();
        Assert.Throws<InvalidOperationException>(() => mailer.Send("a@x.io", "hello"));
        Assert.Throws<InvalidOperationException>(() => mailer.Verify());
    }

    [Fact]
    public void SecondCopy_IsRefused()
    {
        var mailer = new MockMailer();
        mailer.Expect("a@x.io", "hi");
        mailer.Send("a@x.io", "hi");
        Assert.Throws<InvalidOperationException>(() => mailer.Send("a@x.io", "hi"));
        Assert.Throws<InvalidOperationException>(() => mailer.Verify());
    }

    [Fact]
    public void AnnouncedTwice_AllowsTwo()
    {
        var mailer = new MockMailer();
        mailer.Expect("a@x.io", "hi");
        mailer.Expect("a@x.io", "hi");
        mailer.Send("a@x.io", "hi");
        mailer.Send("a@x.io", "hi");
        mailer.Verify();
    }

    [Fact]
    public void AnnouncedMail_MayArriveInAnyOrder()
    {
        var d = Make();
        d.Mailer.Expect("a@x.io", "2222");
        d.Mailer.Expect("b@x.io", "1111");
        d.Service.Register("b@x.io");   // gets 1111
        d.Service.Register("a@x.io");   // gets 2222
        d.Mailer.Verify();
    }

    [Theory]
    [InlineData("b@x.io", "Your confirmation code is 1111")]
    [InlineData("a@x.io", "Your confirmation code is 9999")]
    public void WrongAddressOrWrongCode_IsCaught(string to, string text)
    {
        var mailer = new MockMailer();
        mailer.Expect("a@x.io", "1111");
        Assert.Throws<InvalidOperationException>(() => mailer.Send(to, text));
        Assert.Throws<InvalidOperationException>(() => mailer.Verify());
    }

    [Fact]
    public void SwallowedError_IsStillCaught()
    {
        var mailer = new MockMailer();
        mailer.Expect("a@x.io", "1111");
        mailer.Send("a@x.io", "code 1111");
        try { mailer.Send("a@x.io", "code 1111"); }
        catch (InvalidOperationException) { /* the broken service carries on */ }
        Assert.Throws<InvalidOperationException>(() => mailer.Verify());
    }
}
