/**
 * The C# shown beside each scene, and the line numbers the traces in model.ts point at.
 * model.test.ts checks every line number against the text, so the highlight can't drift.
 */

export const NODE_CLASS = ['class Node', '{', '    public int val;', '    public Node? next;', '}'];

export const REVERSE_CODE = [
  'Node? Reverse(Node? head)',
  '{',
  '    Node? prev = null;',
  '    Node? curr = head;',
  '    while (curr != null)',
  '    {',
  '        Node? next = curr.next;   // save the rest',
  '        curr.next = prev;         // flip the arrow',
  '        prev = curr;              // step prev forward',
  '        curr = next;              // step curr forward',
  '    }',
  '    return prev;',
  '}',
];

export const REVERSE_WRONG_CODE = [
  'Node? Reverse(Node? head)',
  '{',
  '    Node? prev = null;',
  '    Node? curr = head;',
  '    while (curr != null)',
  '    {',
  '        curr.next = prev;         // flips first',
  '        Node? next = curr.next;   // reads prev, not the rest',
  '        prev = curr;',
  '        curr = next;',
  '    }',
  '    return prev;',
  '}',
];

export const REVERSE_LINE = { prev: 2, curr: 3, check: 4, first: 6, second: 7, prevStep: 8, currStep: 9, ret: 11 } as const;

export const INSERT_CODE = [
  'void InsertAfter(Node node, int value)',
  '{',
  '    var newNode = new Node(value);',
  '    newNode.next = node.next;   // 1. point at the rest',
  '    node.next = newNode;        // 2. link it in',
  '}',
];

export const INSERT_WRONG_CODE = [
  'void InsertAfter(Node node, int value)',
  '{',
  '    var newNode = new Node(value);',
  '    node.next = newNode;        // 1. rest is lost',
  '    newNode.next = node.next;   // 2. reads newNode',
  '}',
];

export const INSERT_LINE = { create: 2, first: 3, second: 4 } as const;

export const DELETE_CODE = [
  'void DeleteAfter(Node node)',
  '{',
  '    node.next = node.next.next;   // skip over the node after `node`',
  '}',
];

export const DELETE_LINE = { skip: 2 } as const;

export const DELETE_HEAD_CODE = [
  'head = head.next;   // no node comes before the head, so there is nothing to rewire',
];

export const DELETE_HEAD_LINE = { move: 0 } as const;

export const MERGE_CODE = [
  'Node? Merge(Node? a, Node? b)',
  '{',
  '    var dummy = new Node(0);',
  '    var tail = dummy;',
  '    while (a != null && b != null)',
  '    {',
  '        if (a.val <= b.val)',
  '        {',
  '            tail.next = a;',
  '            a = a.next;',
  '        }',
  '        else',
  '        {',
  '            tail.next = b;',
  '            b = b.next;',
  '        }',
  '        tail = tail.next;',
  '    }',
  '    tail.next = a ?? b;',
  '    return dummy.next;',
  '}',
];

export const MERGE_LINE = { dummy: 2, tail: 3, check: 4, compare: 6, attachA: 8, advanceA: 9, attachB: 13, advanceB: 14, tailStep: 16, rest: 18, ret: 19 } as const;

/** The same merge without a dummy: three special cases before and inside the loop. */
export const MERGE_NO_DUMMY_CODE = [
  'Node? Merge(Node? a, Node? b)',
  '{',
  '    if (a == null) return b;          // special case 1',
  '    if (b == null) return a;          // special case 2',
  '    Node head;                        // special case 3: first node',
  '    if (a.val <= b.val) { head = a; a = a.next; }',
  '    else                { head = b; b = b.next; }',
  '    var tail = head;',
  '    while (a != null && b != null)',
  '    {',
  '        // ...same loop body as before...',
  '    }',
  '    tail.next = a ?? b;',
  '    return head;',
  '}',
];

export const MERGE_NO_DUMMY_SPECIAL = [2, 3, 4, 5, 6] as const;

export const NTH_CODE = [
  'Node? RemoveNthFromEnd(Node? head, int n)',
  '{',
  '    var dummy = new Node(0) { next = head };',
  '    var fast = dummy;',
  '    var slow = dummy;',
  '    for (int i = 0; i < n; i++)',
  '        fast = fast.next;            // get n ahead',
  '    while (fast.next != null)',
  '    {',
  '        fast = fast.next;',
  '        slow = slow.next;',
  '    }',
  '    slow.next = slow.next.next;      // skip the target',
  '    return dummy.next;',
  '}',
];

export const NTH_LINE = { dummy: 2, fast: 3, slow: 4, gap: 6, check: 7, fastStep: 9, slowStep: 10, unlink: 12, ret: 13 } as const;
