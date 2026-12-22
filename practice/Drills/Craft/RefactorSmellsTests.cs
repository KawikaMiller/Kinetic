using static Drills.Craft.RefactorSmells;

namespace Drills.Craft;

[Trait("Phase", "8")]
public class RefactorSmellsTests
{
    private static readonly Tariff Bicycle = new("Bicycle", 50, 200, 5);
    private static readonly Tariff Scooter = new("Scooter", 55, 400, 1);

    private static void Check(Bill actual, string[] lines, int total, int points, int discount = 0)
    {
        Assert.Equal(lines, actual.Lines);
        Assert.Equal((discount, total, points), (actual.Discount, actual.Total, actual.Points));
    }

    [Fact]
    public void NoStays() => Check(Receipt([]), [], 0, 0);

    [Fact]
    public void Car_JustOverAnHour() => Check(Receipt([new("AB1", "car", 61)]), ["AB1 Car $6.00"], 600, 2);

    [Fact]
    public void FifteenMinutes_IsFree_AndEarnsNothing() =>
        Check(Receipt([new("AB1", "car", 15), new("AB2", "van", 0)]), ["AB1 Car $0.00", "AB2 Van $0.00"], 0, 0);

    [Fact]
    public void SixteenMinutes_IsAnHour() => Check(Receipt([new("AB1", "car", 16)]), ["AB1 Car $3.00"], 300, 2);

    [Fact]
    public void Motorbike() => Check(Receipt([new("M1", "motorbike", 120)]), ["M1 Motorbike $2.00"], 200, 1);

    [Fact]
    public void Van() => Check(Receipt([new("V1", "van", 60)]), ["V1 Van $5.00"], 500, 3);

    [Fact]
    public void LongCarStay_StopsAtMaximum() => Check(Receipt([new("AB1", "car", 600)]), ["AB1 Car $20.00"], 2000, 2);

    [Fact]
    public void MotorbikeAndVanMaximums() =>
        Check(Receipt([new("M1", "motorbike", 1000), new("V1", "van", 500)]), ["M1 Motorbike $6.00", "V1 Van $35.00"], 4100, 4);

    [Fact]
    public void LostTicket_GoesOnTopOfMaximum() => Check(Receipt([new("AB1", "car", 600, true)]), ["AB1 Car $35.00"], 3500, 2);

    [Fact]
    public void LostTicket_OnAFreeStay() => Check(Receipt([new("AB1", "car", 10, true)]), ["AB1 Car $15.00"], 1500, 0);

    [Fact]
    public void ThreeStays_TakeTenPercentOff() =>
        Check(Receipt([new("A", "car", 60), new("B", "motorbike", 60), new("C", "van", 60)]),
            ["A Car $3.00", "B Motorbike $1.00", "C Van $5.00"], 810, 6, 90);

    [Fact]
    public void NewKind()
    {
        List<Stay> stays = [new("B2", "bicycle", 90)];
        var extra = new Dictionary<string, Tariff> { ["bicycle"] = Bicycle };
        Check(Receipt(stays, extra), ["B2 Bicycle $1.00"], 100, 5);
        Assert.Equal(new Stay("B2", "bicycle", 90), Assert.Single(stays));
        Assert.Equal(Bicycle, Assert.Single(extra).Value);
    }

    [Fact]
    public void NewKind_FollowsFreeTime_Maximum_AndLostTicket() =>
        Check(Receipt([new("B1", "bicycle", 15), new("B2", "bicycle", 900, true)], new Dictionary<string, Tariff> { ["bicycle"] = Bicycle }),
            ["B1 Bicycle $0.00", "B2 Bicycle $17.00"], 1700, 5);

    [Fact]
    public void Discount_RoundsDown_AndCountsNewKinds() =>
        Check(Receipt([new("S", "scooter", 30), new("A", "car", 60), new("M", "motorbike", 60)], new Dictionary<string, Tariff> { ["scooter"] = Scooter }),
            ["S Scooter $0.55", "A Car $3.00", "M Motorbike $1.00"], 410, 4, 45);

    [Fact]
    public void TwoNewKinds() =>
        Check(Receipt([new("B", "bicycle", 60), new("S", "scooter", 61)], new Dictionary<string, Tariff> { ["bicycle"] = Bicycle, ["scooter"] = Scooter }),
            ["B Bicycle $0.50", "S Scooter $1.10"], 160, 6);

    [Fact]
    public void ReplacedTariff_LastsForOneCall()
    {
        List<Stay> stays = [new("AB1", "car", 60)];
        var dear = new Dictionary<string, Tariff> { ["car"] = new("Car (event day)", 1000, 5000, 0) };
        Check(Receipt(stays, dear), ["AB1 Car (event day) $10.00"], 1000, 0);
        Check(Receipt(stays), ["AB1 Car $3.00"], 300, 2);
    }

    [Fact]
    public void NewKind_IsForgottenAfterItsCall()
    {
        Receipt([new("B", "bicycle", 60)], new Dictionary<string, Tariff> { ["bicycle"] = Bicycle });
        Assert.Throws<ArgumentException>(() => Receipt([new("B", "bicycle", 60)]));
    }

    [Fact]
    public void UnknownKind_Throws() => Assert.Throws<ArgumentException>(() => Receipt([new("X", "tractor", 60)]));

    [Fact]
    public void NegativeMinutes_Throw() => Assert.Throws<ArgumentOutOfRangeException>(() => Receipt([new("X", "car", -1)]));
}
