import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'A linked list changes shape when you reassign next pointers, and the order of those assignments decides whether you keep every node or lose some.',
    what: "Each node holds a value and one arrow to the next node. To reverse, splice, merge or trim a list you don't move any values: you reassign arrows. Every assignment overwrites an old arrow, and if that arrow was your only link to the rest of the list, the rest is gone. So you save it first. Four habits cover almost every problem: save before you overwrite, give the list a dummy head so the first node isn't special, keep two pointers a fixed distance apart, and trace one step by hand.",
    analogy: 'A treasure hunt where each clue only says where the next clue is. Tear up clue 3 before you copy down where it pointed, and the rest of the hunt is lost for good.',
    useCases: [
      'Reversing a list in place: a classic interview question, and the idea behind undo and history chains',
      'Merging two sorted lists, which is the merge step of merge sort on linked lists',
      'Inserting and deleting in the middle in O(1) once you hold the node, as an LRU cache does with its (doubly) linked list',
      'Removing the n-th node from the end, or finding the middle, with two pointers in a single pass',
    ],
    why: 'These are some of the most-asked linked-list problems, and they nearly all go wrong the same way: a lost pointer. Once you know the order (save, rewire, advance) and the dummy-head trick, they stop being fiddly. You will write them by hand in C# next.',
    watch: "Each box is a node: the left cell is its value, the right cell with a dot is its next arrow. Grey arrows are next pointers, the arrow that was just reassigned is yellow, and a short stub ending in the word null means next is null. The coloured pills above a node are pointer variables. In Reverse: curr yellow, prev blue, next violet, head grey, result green. In Splice: node yellow, newNode violet. In Merge: tail yellow, a blue, b violet. In Remove n-th: fast violet, slow blue. A node that no variable can reach is drawn dashed red, with its arrow, and labelled lost, garbage or removed. The dashed box marked dummy is the dummy head. The yellow line in the C# panel is the line that just ran. In Merge, nodes slide into a third row as they are attached; that sliding is only there so you can see the order, nothing moves in memory.",
  },
  tryThis: [
    'In Reverse with Right order, step one line at a time. Watch next: it always holds the rest of the list before the arrow flips.',
    'Switch the loop body to Wrong order and step to the red nodes. Which line destroyed the link, and why does moving it down one line fix it?',
    'In Splice, insert after node 2 in right order, then wrong order, and compare Lost nodes. Then insert after the last node: what changes?',
    'In Merge, pick "A is empty" and watch tail. The first attach works with no special code. Compare it with the red lines in the version without a dummy.',
    'In Remove n-th, press "Remove the head". Where does slow end up, and why does the same unlink line still work?',
  ],
  keyIdeas: [
    'Assigning to next overwrites an arrow. If it was the only link to the rest of the list, save it first.',
    'The safe loop order is save, rewire, advance: next = curr.next, then curr.next = prev, then move prev and curr.',
    'A dummy head gives the first node a node in front of it, so an empty list or removing the head needs no special case.',
    'Two pointers kept n apart find the n-th node from the end in one pass, without knowing the length.',
  ],
  quiz: [
    {
      q: 'In reversing a list, what goes wrong if the loop runs curr.next = prev and only then next = curr.next?',
      options: [
        'Nothing goes wrong: the two lines do the same job in either order, so the swap is harmless',
        'next holds prev, not the rest, and nothing points at the rest any more',
        'The list becomes circular, because curr ends up pointing at itself after the swap',
        'The loop never ends, because curr is never set to null by the last assignment in the body',
      ],
      answer: 1,
      why: 'curr.next was the only arrow to the rest of the list. After it is overwritten, reading curr.next gives back prev, so next is wrong and the remaining nodes are orphaned. On the first pass prev is null, so the loop just ends after one node.',
    },
    {
      q: 'What does the dummy head buy you when merging two sorted lists?',
      options: [
        'It makes the merge faster, because the loop makes fewer comparisons between the two lists',
        'It stores the smallest value so the loop can skip the very first comparison of a and b',
        'tail is a real node from the start, so every attach looks the same, even with an empty list',
        'It keeps the original lists unchanged, because the merge then copies every node it uses',
      ],
      answer: 2,
      why: "Without it you must handle an empty list, then pick the first node by hand, because there is no tail yet to attach to. With a dummy, tail starts on it and dummy.next is the answer. It costs one node and removes those special cases. The merge reuses the original nodes either way.",
    },
    {
      q: 'You remove the n-th node from the end, and n equals the length of the list (so the head). Where does slow finish?',
      options: [
        'On the head, so the unlink line has to skip the node after the head',
        'On the last node, so the unlink line has to set the tail to null instead',
        'On null, because fast has run off the end, so the unlink line does nothing',
        'On the dummy, so slow.next is the head and the same line skips it',
      ],
      answer: 3,
      why: 'Fast starts n nodes ahead of the dummy, which puts it on the last node straight away. The while loop never runs, so slow stays on the dummy. slow.next is the head, and slow.next = slow.next.next removes it like any other node. Without a dummy there is no node before the head to stop on.',
    },
    {
      q: 'You insert with node.next = newNode; newNode.next = node.next; Which sentence describes the result?',
      options: [
        'The new node points at itself, and every node after node is orphaned',
        'The new node sits in the right place, with the rest of the list after it',
        'The new node is added at the end of the list instead of after node',
        'Only the new node is lost, because it was never linked into the list at all',
      ],
      answer: 0,
      why: "The first line overwrites node's only arrow to the rest, which is now orphaned. The second line then reads node.next, which is newNode, so newNode points at itself. The right order links the new node to the rest first (newNode.next = node.next), then links the list to the new node.",
    },
  ],
};

export default lesson;
