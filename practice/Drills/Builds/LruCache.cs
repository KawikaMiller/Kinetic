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
    // private LinkedListNode<(TKey Key, TValue Value)> _mostRecentNodeAccessed;
    private readonly int _capacity;

    public LruCache(int capacity)
    {
        if(capacity <= 0) throw new ArgumentOutOfRangeException(nameof(capacity), "Capacity must be greater than 0");
        
        _capacity = capacity;
    }

    public int Count => _linkedList.Count;

    public bool TryGet(TKey key, out TValue value)
    {
        var wasNodeFound = _map.TryGetValue(key, out LinkedListNode<(TKey Key, TValue Value)> foundNode);
        
        if(wasNodeFound && foundNode != null)
        {
            value = foundNode.Value.Value;
            // _mostRecentNodeAccessed = foundNode;
            return true;
        }
        else
        {
            value = default;
            return false;
        }
    }

    public void Put(TKey key, TValue value)
    {
        LinkedListNode<(TKey, TValue)> newNode = new((key, value));

        if(Count == 0)
        {
            _linkedList.AddFirst(newNode);
            var canAddNode = _map.TryAdd(key, newNode);
            if(!canAddNode)
            {
                _map[key] = newNode;
            }
            // _mostRecentNodeAccessed = newNode;
        }
        else if(Count < _capacity && _linkedList.Last != null)
        {
            _linkedList.AddAfter(_linkedList.Last, newNode);
            var canAddNode = _map.TryAdd(key, newNode);
            if(!canAddNode)
            {
                _map[key] = newNode;
            }
            // _mostRecentNodeAccessed = newNode;
        }
        else
        {
            var oldHead = _linkedList.First;
            
            _linkedList.RemoveFirst();
            _linkedList.AddLast(newNode);

            _map.Remove(oldHead.Value.Key);
            var canAddNode = _map.TryAdd(key, newNode);
            if(!canAddNode)
            {
                _map[key] = newNode;
            }
        }
    }
}
