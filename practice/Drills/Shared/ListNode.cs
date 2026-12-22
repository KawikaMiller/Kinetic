namespace Drills;

/// <summary>A singly linked list node, shared by the linked-list drills.</summary>
public class ListNode
{
    public int Val;
    public ListNode? Next;

    public ListNode(int val, ListNode? next = null)
    {
        Val = val;
        Next = next;
    }
}
