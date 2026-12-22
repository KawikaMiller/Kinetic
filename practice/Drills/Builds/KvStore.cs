namespace Drills.Builds;

/// <summary>
/// Build: a string key-value store kept in a file, that survives a crash.
///
/// - new KvStore(path):     starts with whatever the file holds (creating it if absent).
/// - Set(key, value):       stores.
/// - TryGet(key, out v):    true and the value if present, otherwise false.
/// - Delete(key):           removes; returns whether the key was there.
/// - Count:                 number of keys.
/// - Dispose():             releases the file.
///
/// - Other programs must be able to read the file while the store has it open.
/// - Once Set or Delete has returned, the change must survive a crash of the program or the
///   machine: it must be all the way on the disk, not only out of your process.
///   (A test can check the second half only, not the first.)
/// - A crash during a call may keep the change or lose it, but never half of it, and never harms
///   earlier changes. The store must keep working after it comes back.
/// - Keys and values can be any strings, including empty ones, line breaks, quotes and any Unicode.
/// - The file only grows by appending: never change bytes already written. Cutting off an unusable
///   end is allowed. A crash never alters bytes: it only leaves the file shorter.
///
/// The tests mimic a crash by cutting a copy of your file off at every point inside the last
/// change.
///
/// Before coding, answer in chat: if the file ends part way through your last write, how can you
/// tell? After restarting from such a file, where does your next write land?
/// </summary>
public class KvStore : IDisposable
{
    public KvStore(string path)
    {
        throw new NotImplementedException();
    }

    public int Count => throw new NotImplementedException();

    public bool TryGet(string key, out string value) => throw new NotImplementedException();

    public void Set(string key, string value) => throw new NotImplementedException();

    public bool Delete(string key) => throw new NotImplementedException();

    public void Dispose() => throw new NotImplementedException();
}
