using System.Globalization;

namespace Drills.Craft;

/// <summary>
/// Refactor the Smelly Code. LegacyReceipt is a parking garage's billing code. It works, and nobody
/// wants to touch it. A new rule is coming: the garage will keep adding kinds of vehicle, and each
/// must be a matter of data, not of editing the billing code.
///
/// Write Receipt(stays, extraTariffs) so it does everything LegacyReceipt does, and also bills any
/// kind described in extraTariffs. An extra tariff named like a built-in kind ("car", "motorbike",
/// "van") replaces it for that call only.
///
/// The rules: 15 minutes or less is free; after that each started hour is charged, up to the kind's
/// maximum for the stay. A lost ticket adds 1500 on top, even on a free stay. A stay earns its
/// kind's points only when the parking itself cost something. With 3 or more stays, 10% of the sum
/// is taken off, rounded down to a whole cent. Money is in cents. One line per stay, in order:
/// plate, label and fee before discount, as in "AB1 Car $6.00" (always a '.' decimal point).
///
///   [AB1, car, 61 min]  -> lines ["AB1 Car $6.00"], discount 0, total 600, points 2
///
/// ArgumentException for a kind with no tariff; ArgumentOutOfRangeException for negative minutes.
/// Neither argument is modified, and one call never affects the next.
///
/// Before coding, answer in chat:
/// - Name each smell you can see before you change anything.
/// - Which things differ between kinds, and which rules are the same for all of them?
/// - When you are done: if the free period changed from 15 minutes, how many places would you edit?
///   How many for a change to the lost-ticket fee?
/// </summary>
public static class RefactorSmells
{
    public sealed record Stay(string Plate, string Kind, int Minutes, bool LostTicket = false);

    public sealed record Tariff(string Label, int PerHour, int MaxFee, int Points);

    public sealed record Bill(IReadOnlyList<string> Lines, int Discount, int Total, int Points);

    public static Bill Receipt(IReadOnlyList<Stay> stays, IReadOnlyDictionary<string, Tariff>? extraTariffs = null) =>
        throw new NotImplementedException();

    // The code to replace. It is for reading: leave it as it is.
    public static Bill LegacyReceipt(List<Stay> s)
    {
        var l = new List<string>();
        var t = 0;
        var p = 0;
        for (var i = 0; i < s.Count; i++)
        {
            var f = 0;
            if (s[i].Minutes < 0) throw new ArgumentOutOfRangeException(nameof(s), "bad minutes");
            if (s[i].Kind == "car")
            {
                if (s[i].Minutes > 15)
                {
                    f = (s[i].Minutes + 59) / 60 * 300;
                    if (f > 2000) f = 2000;
                    p = p + 2;
                }
                if (s[i].LostTicket) f = f + 1500;
                l.Add(s[i].Plate + " Car $" + (f / 100m).ToString("0.00", CultureInfo.InvariantCulture));
            }
            else if (s[i].Kind == "motorbike")
            {
                if (s[i].Minutes > 15)
                {
                    f = (s[i].Minutes + 59) / 60 * 100;
                    if (f > 600) f = 600;
                    p = p + 1;
                }
                if (s[i].LostTicket) f = f + 1500;
                l.Add(s[i].Plate + " Motorbike $" + (f / 100m).ToString("0.00", CultureInfo.InvariantCulture));
            }
            else if (s[i].Kind == "van")
            {
                if (s[i].Minutes > 15)
                {
                    f = (s[i].Minutes + 59) / 60 * 500;
                    if (f > 3500) f = 3500;
                    p = p + 3;
                }
                if (s[i].LostTicket) f = f + 1500;
                l.Add(s[i].Plate + " Van $" + (f / 100m).ToString("0.00", CultureInfo.InvariantCulture));
            }
            else
            {
                throw new ArgumentException("unknown kind");
            }
            t = t + f;
        }
        var d = 0;
        if (s.Count >= 3) d = t / 10;
        return new Bill(l, d, t - d, p);
    }
}
