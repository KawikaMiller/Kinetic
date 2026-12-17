namespace Drills.Builds;

/// <summary>
/// Build 1: LRU (Least Recently Used) cache.
///
/// A cache with a fixed capacity. When it is full and a NEW key is added,
/// the least recently used entry is evicted.
///
/// Both reading and writing a key count as "using" it.
///
/// - TryGet(key, out value): true and the value if present, otherwise false.
/// - Put(key, value):        adds the key, or updates its value if it already exists.
/// - Count:                  number of entries currently stored.
///
/// Constructor: capacity must be >= 1, otherwise throw ArgumentOutOfRangeException.
///
/// Requirement: TryGet and Put must each be O(1).
/// You may use System.Collections.Generic types. State your Big-O (time and space)
/// for each operation in chat before you code.
/// </summary>
public class LruCache<TKey, TValue> where TKey : notnull
{
    private readonly Dictionary<TKey, LinkedListNode<(TKey Key, TValue Value)>> _map = [];
    private readonly LinkedList<(TKey Key, TValue Value)> _linkedList = new();
    private readonly int _capacity;

    public LruCache(int capacity)
    {
        if (capacity <= 0) throw new ArgumentOutOfRangeException(nameof(capacity), "Capacity must be greater than 0");

        _capacity = capacity;
    }

    public int Count => _linkedList.Count;

    public bool TryGet(TKey key, out TValue value)
    {
        // search for node in map by key
        // if node was found, send node as out value
        // and update its position on the linked list
        if (_map.TryGetValue(key, out var foundNode))
        {
            value = foundNode.Value.Value;
            _linkedList.Remove(foundNode);
            _linkedList.AddLast(foundNode);
            return true;
        }
        // otherwise send default as out value
        // make no changes to linked list
        else
        {
            value = default;
            return false;
        }
    }

    public void Put(TKey key, TValue value)
    {

        // if the node was found, the linked list node positions will be changed
        // but we still need to update the value
        if (TryGet(key, out _))
        {
            // so we update the value here
            _map[key].ValueRef.Value = value;
        }
        // otherwise we need to check if capacity is full or not
        else
        {
            LinkedListNode<(TKey, TValue)> newNode = new((key, value));

            if (Count < _capacity)
            {
                _linkedList.AddLast(newNode);
            }
            else
            {
                var oldHead = _linkedList.First;

                _linkedList.RemoveFirst();
                _linkedList.AddLast(newNode);

                _map.Remove(oldHead.Value.Key);
            }
            _map.Add(key, newNode);
        }
    }
}