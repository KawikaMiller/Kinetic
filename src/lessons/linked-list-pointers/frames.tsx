import type { ReactNode } from 'react';
import type { Frame } from '../../core/types';
import { columnGap, readChain, traceDeleteAfter, traceDeleteHead, traceInsert, traceMerge, traceRemoveNth, traceReverse, valueAt, type Order, type Step } from './model';

export type ListFrame = Step & Frame;

/** A node written as its value, or `null`. */
const at = (step: Step, name: string): ReactNode => {
  const v = valueAt(step, name);
  return v == null ? <code>null</code> : <b>{v}</b>;
};

const listText = (values: readonly number[]) => (values.length ? values.join(' → ') : 'empty');
const orphanText = (step: Step) => step.orphans.map((id) => step.nodes.find((n) => n.id === id)?.value).join(', ');
const resultText = (step: Step) => listText(readChain(step.nodes, step.vars.result).values);

const withSay = (steps: Step[], say: (s: Step, i: number) => ReactNode): ListFrame[] => steps.map((s, i) => ({ ...s, say: say(s, i) }));

export function reverseFrames(values: readonly number[], order: Order): ListFrame[] {
  const total = values.length;
  return withSay(traceReverse(values, order), (s) => {
    switch (s.event) {
      case 'start':
        return total === 0 ? (
          <>An empty list: <code>head</code> is null. Reversing it should do nothing, and the loop below handles that without a special case.</>
        ) : (
          <>Reversing means flipping every <code>next</code> arrow to point backwards, without losing a single node. <code>head</code> points at the first of {total}.</>
        );
      case 'init-prev':
        return <><code>prev</code> starts as null: after the flip, the old first node will point at nothing, because it becomes the last.</>;
      case 'init-curr':
        return total === 0 ? <><code>curr</code> is null, so the loop will not run at all.</> : <><code>curr</code> is the node we are about to flip. It starts at the head.</>;
      case 'save-next':
        return (
          <>
            Save the rest first: <code>next</code> now points at {at(s, 'next')}. The arrow in node {at(s, 'curr')} is the only link to the rest of the list, and the next line overwrites it.
          </>
        );
      case 'flip':
        return (
          <>
            <span className="hl">Flip the arrow</span>: node {at(s, 'curr')} now points back at {at(s, 'prev')}. Nothing is lost, because <code>next</code> still holds the rest.
          </>
        );
      case 'advance-prev':
        return <><code>prev</code> moves onto node {at(s, 'prev')}. Everything behind it is already reversed.</>;
      case 'advance-curr':
        return s.vars.curr === null ? (
          <><code>curr = next</code>: curr is null, nothing left to flip.</>
        ) : (
          <><code>curr = next</code>: on to node {at(s, 'curr')}, and the cycle starts again.</>
        );
      case 'flip-first':
        return s.orphans.length ? (
          <>
            <span className="hl bad">Wrong order.</span> <code>curr.next = prev</code> overwrote the only link to the rest. Nodes {orphanText(s)} are <span className="hl bad">orphaned</span>: nothing points at them, so the program cannot reach them again.
          </>
        ) : (
          <>
            <span className="hl bad">Wrong order</span>, but with one node there is no rest to lose, so you got away with it. Try a longer list.
          </>
        );
      case 'save-late':
        return s.orphans.length ? (
          <>
            Too late: <code>curr.next</code> is already <code>prev</code>, so <code>next</code> is {at(s, 'next')}. The saved pointer is not the rest of the list. The orphans stay lost.
          </>
        ) : (
          <><code>next</code> reads the arrow we just changed, so it is {at(s, 'next')}. With one node that happens to be right.</>
        );
      case 'loop-end':
        return <><code>curr</code> is null, so the loop ends.</>;
      case 'return': {
        const reversed = readChain(s.nodes, s.vars.result).values;
        const lost = s.orphans.length;
        return lost ? (
          <>
            <code>return prev</code> hands back a list of just {listText(reversed)}. The loop ran once, and <span className="hl bad">{lost} node{lost === 1 ? '' : 's'}</span> ({orphanText(s)}) vanished. Saving <code>next</code> before flipping is the whole trick.
          </>
        ) : (
          <>
            <code>return prev</code>: prev is the old last node, so it is the new head. Reversed list: <span className="hl ok">{listText(reversed)}</span>. Every node is still there.
          </>
        );
      }
      default:
        return null;
    }
  });
}

export function insertFrames(values: readonly number[], after: number, order: Order): ListFrame[] {
  return withSay(traceInsert(values, after, order), (s) => {
    const rest = s.nodes.find((n) => n.id === `n${after + 1}`);
    switch (s.event) {
      case 'start':
        return <>Insert a new node after node {at(s, 'node')}. Two arrows change, and the order matters.</>;
      case 'create':
        return <>Make the new node. It floats free: its <code>next</code> is null and nothing points at it yet. In memory it could be anywhere; only the arrows decide where it sits in the list.</>;
      case 'link-new':
        return rest ? (
          <>
            <span className="hl">Step 1</span>: <code>newNode.next = node.next</code>. The new node points at <b>{rest.value}</b>, the rest of the list. The list itself has not changed yet.
          </>
        ) : (
          <><span className="hl">Step 1</span>: <code>node.next</code> is null, so the new node's next is null too. It is about to become the last node.</>
        );
      case 'link-list':
        return <><span className="hl ok">Step 2</span>: <code>node.next = newNode</code>. The list now goes through the new node. Two assignments, and nothing had to shift.</>;
      case 'link-list-first':
        return s.orphans.length ? (
          <>
            <span className="hl bad">Wrong order.</span> <code>node.next = newNode</code> overwrote the only link to the rest. Nodes {orphanText(s)} are <span className="hl bad">orphaned</span>.
          </>
        ) : (
          <><span className="hl bad">Wrong order</span>: node was the last one, so no nodes are lost here. The next line still goes wrong.</>
        );
      case 'link-new-late':
        return (
          <>
            <code>node.next</code> is the new node now, so <code>newNode.next = node.next</code> makes the new node point at <span className="hl bad">itself</span>.
            {s.orphans.length ? ' The rest of the list is lost and the new node loops forever.' : ' The list now loops forever at the new node.'}
          </>
        );
      default:
        return null;
    }
  });
}

export function deleteFrames(values: readonly number[], after: number): ListFrame[] {
  return withSay(traceDeleteAfter(values, after), (s) => {
    const target = s.nodes.find((n) => n.id === `n${after + 1}`)?.value;
    const beyond = s.nodes.find((n) => n.id === `n${after + 2}`);
    switch (s.event) {
      case 'start':
        return <>Delete the node after {at(s, 'node')}, which is <b>{target}</b>. The node to change is the one <em>before</em> the target: it owns the arrow we need to rewire.</>;
      case 'skip':
        return (
          <>
            <span className="hl">One assignment</span>: <code>node.next = node.next.next</code>. The arrow from {at(s, 'node')} jumps over <b>{target}</b> and lands on {beyond ? <b>{beyond.value}</b> : <code>null</code>}.
          </>
        );
      default:
        return (
          <>
            <b>{target}</b> is <span className="hl bad">garbage</span>: nothing points at it. Its own arrow still points onward, but nobody can follow it. C# reclaims it later; in C you would free it yourself first.
          </>
        );
    }
  });
}

export function deleteHeadFrames(values: readonly number[]): ListFrame[] {
  const head = values[0];
  return withSay(traceDeleteHead(values), (s) => {
    switch (s.event) {
      case 'start':
        return <>Delete the first node. Unlike the middle of a list, there is no node before it whose arrow we could rewire.</>;
      case 'head-move':
        return (
          <>
            <code>head = head.next</code>: the variable itself moves, to {at(s, 'head')}. The old head <b>{head}</b> is <span className="hl bad">garbage</span> now.
          </>
        );
      default:
        return <>So deleting the head is a different rule from deleting anywhere else: move a variable, not an arrow. A <b>dummy head</b> makes both the same rule, as the next two scenes show.</>;
    }
  });
}

export function mergeFrames(a: readonly number[], b: readonly number[]): ListFrame[] {
  return withSay(traceMerge(a, b), (s) => {
    switch (s.event) {
      case 'start':
        return (
          <>
            Two sorted lists, <code>a</code> and <code>b</code>. We build one sorted list by relinking the nodes that already exist: nothing is copied.
            {a.length === 0 || b.length === 0 ? ' One of them is empty, which is the case that usually needs special code.' : ''}
          </>
        );
      case 'dummy':
        return <>Make a <b>dummy</b> node. Its value is never used. It gives the result a first node that always exists, even if both lists are empty.</>;
      case 'tail':
        return <><code>tail</code> marks where the next node gets attached. It starts on the dummy, so the very first attach needs no special case.</>;
      case 'compare':
        return (
          <>
            Compare <code>a</code> = {at(s, 'a')} with <code>b</code> = {at(s, 'b')}. The smaller goes next; on a tie, <code>a</code> goes first.
          </>
        );
      case 'attach-a':
      case 'attach-b': {
        const side = s.event === 'attach-a' ? 'a' : 'b';
        return (
          <>
            <code>tail.next = {side}</code>: the result now ends with {at(s, side)}. The node moves down into the result row. Its own arrow still points into its old list; that gets overwritten soon.
          </>
        );
      }
      case 'advance-a':
        return <><code>a = a.next</code>: a moves on to {at(s, 'a')}.</>;
      case 'advance-b':
        return <><code>b = b.next</code>: b moves on to {at(s, 'b')}.</>;
      case 'tail-step':
        return <><code>tail = tail.next</code>: tail steps onto the node we just attached, ready for the next one.</>;
      case 'loop-end':
        return (
          <>
            {s.vars.a === null && s.vars.b === null ? 'Both lists ran out.' : s.vars.a === null ? <><code>a</code> ran out.</> : s.vars.b === null ? <><code>b</code> ran out.</> : 'The loop is over.'}{' '}
            Whatever is left of the other list is already sorted and already linked, so we can attach it in one go.
          </>
        );
      case 'attach-rest':
        return <><code>tail.next = a ?? b</code>: hang the whole remaining chain on with a single assignment. If both are empty, this just sets null.</>;
      default:
        return (
          <>
            <code>return dummy.next</code>: skip the dummy, and the merged list starts at the first real node. Result: <span className="hl ok">{resultText(s)}</span>.
            {a.length === 0 || b.length === 0 ? ' No special case ran: the dummy kept tail valid the whole time.' : ''}
          </>
        );
    }
  });
}

export function nthFrames(values: readonly number[], n: number): ListFrame[] {
  const removesHead = n === values.length;
  return withSay(traceRemoveNth(values, n), (s) => {
    const target = values[values.length - n];
    switch (s.event) {
      case 'dummy':
        return <>Make a <b>dummy</b> node pointing at the head. Now every real node, the first included, has a node in front of it.</>;
      case 'fast-init':
        return <><code>fast</code> starts on the dummy.</>;
      case 'slow-init':
        return <><code>slow</code> starts on the dummy too. We want n = {n}: the target is the node {n} from the end.</>;
      case 'gap': {
        const gap = columnGap(s, 'fast', 'slow');
        return gap < n ? (
          <><code>fast</code> steps forward: {gap} of {n}. Only fast moves, so the gap between fast and slow grows.</>
        ) : (
          <>The gap is now <span className="hl">{n}</span>. From here, both pointers move together, so it stays {n}.</>
        );
      }
      case 'walk-fast':
        return <><code>fast</code> steps to {at(s, 'fast')}. The gap grows to {columnGap(s, 'fast', 'slow')} for a moment.</>;
      case 'walk-slow':
        return <><code>slow</code> steps to {at(s, 'slow')}, and the gap is back to {n}.</>;
      case 'stop':
        return (
          <>
            <code>fast.next</code> is null, so fast is on the last node. <code>slow</code> is {n} behind it, so <code>slow.next</code> is the node we want to remove.
            {removesHead ? ' Slow never left the dummy: the target is the head.' : ''}
          </>
        );
      case 'unlink':
        return removesHead ? (
          <>
            <code>slow.next = slow.next.next</code> on the dummy: the head <b>{target}</b> is <span className="hl bad">unlinked</span> with the same line as any other node. Without a dummy, slow would need a node before the head, and there is none.
          </>
        ) : (
          <>
            <code>slow.next = slow.next.next</code>: slow's arrow jumps over <b>{target}</b>, which is <span className="hl bad">unlinked</span>. One pass over the list, no need to know its length.
          </>
        );
      default:
        return (
          <>
            <code>return dummy.next</code>: the dummy is thrown away and the list starts wherever dummy pointed. Result: <span className="hl ok">{resultText(s)}</span>.
          </>
        );
    }
  });
}
