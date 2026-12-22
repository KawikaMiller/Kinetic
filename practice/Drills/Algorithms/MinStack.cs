namespace Drills.Algorithms;

/// <summary>
/// Min Stack: a stack of integers that can also report the smallest value it currently holds.
///
/// - Push(value): add to the top.
/// - Pop():       remove the top value and return it.
/// - Top():       return the top value without removing it.
/// - GetMin():    return the smallest value in the stack without removing it.
/// - Count:       number of values stored.
///
/// Pop, Top and GetMin throw InvalidOperationException on an empty stack.
///
/// - Push 5, 3, 7: GetMin() -> 3. Pop twice: GetMin() -> 5.
///
/// - Every operation, GetMin included, must be O(1). The biggest tests push 1,000,000 values.
/// - Values may be negative and may repeat.
/// - You may use System.Collections.Generic types.
///
/// Before coding, answer in chat: which operations can change what the minimum is? What should
/// happen to the minimum when the smallest value appears twice and one copy is popped?
/// </summary>
public class MinStack
{
    public MinStack()
    {
        throw new NotImplementedException();
    }

    public int Count => throw new NotImplementedException();

    public void Push(int value)
    {
        throw new NotImplementedException();
    }

    public int Pop()
    {
        throw new NotImplementedException();
    }

    public int Top()
    {
        throw new NotImplementedException();
    }

    public int GetMin()
    {
        throw new NotImplementedException();
    }
}
