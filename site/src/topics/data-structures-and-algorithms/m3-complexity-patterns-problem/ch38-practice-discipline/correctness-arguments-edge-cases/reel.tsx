import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Two invariants and two termination arguments, proved against the exact structures built in the
// last topic (implement-once-from-scratch), then a shared edge-case table run for real against all
// six and a failure-mode catalogue earned from each structure's own shape. Every number here is
// examples.py's own output: quickselect on an all-duplicate array of 5,000 (k=2,500) takes 2,501
// iterations against 19 for a random array of the same size (132x more) -- a termination argument
// holding even at its own worst case, not a failure. Three real, verified crashes (BinaryHeap.pop on
// empty, quickselect on empty, LRUCache(0).put) and one real silent wrong answer (Dijkstra with one
// negative edge: this implementation says node 3 is at distance 6, the brute-force oracle says -93).

const reel: Reel = {
  steps: [
    {
      title: 'The from-scratch quickselect from the last topic is handed an array where every element is the same number.',
      body: <>Quickselect, built and benchmarked last topic, handed a shape nobody fed it before: all duplicates.</>,
      duration: 3.0,
      fig: 'DuplicateHandoff',
      predict: {
        options: [
          { label: 'Finishes within the O(n) time its complexity promises' },
          { label: 'Finishes, but far slower than the complexity promises', correct: true },
          { label: 'Never finishes' },
        ],
        explain: (
          <>
            Finishes, but far slower: 2,501 iterations against 19 on a random array of the same size — 132x
            more. The termination argument still holds, every pass still shrinks the search by at least one
            element; it is just visiting its own worst case, not breaking.
          </>
        ),
      },
      Visual: S.DuplicateHandoff,
    },
    {
      title: "The invariant that makes Lomuto's partition work, stated once and checked on both ends of the loop body.",
      body: <>The exact loop from examples.py: left of store, known less than the pivot; right of store and left of scan, not yet known.</>,
      duration: 2.8,
      fig: 'PartitionInvariant',
      Visual: S.PartitionInvariant,
    },
    {
      title: 'The measure that proves quickselect ends — and what it says about an array of all-duplicates.',
      body: <>The sub-array still being searched, shrinking every pass; on the all-duplicate array it still shrinks, by exactly one element every time.</>,
      duration: 3.0,
      fig: 'TerminationAndDuplicates',
      takeaway: 'A termination argument can hold and still describe an algorithm hitting its own worst case.',
      Visual: S.TerminationAndDuplicates,
    },
    {
      title: 'The resize invariant again — and the one thing that would break without it.',
      body: <>The load factor held under two-thirds after every insert; without that promise, the probe loop's own exit condition disappears.</>,
      duration: 3.0,
      fig: 'ResizeInvariantMatters',
      takeaway: "A correctness argument isn't decoration: break the hash map's invariant and its own lookup loop can run forever.",
      Visual: S.ResizeInvariantMatters,
    },
    {
      title: 'The shared edge-case list, run against all six structures — three of them fail cases nobody tried before.',
      body: <>Each structure's degenerate case, actually run: three real crashes, one by-design limit, two that pass.</>,
      duration: 3.2,
      fig: 'EdgeCaseTable',
      predict: {
        options: [
          { label: "The binary heap's pop() on an empty heap", correct: true },
          { label: 'Quickselect on an empty array', correct: true },
          { label: "The LRU cache built with capacity zero", correct: true },
        ],
        explain: (
          <>
            All three — each one crashes, and none of them was ever exercised by last topic's own tests,
            because none of those tests happened to call these structures with the one input each
            happens to mishandle.
          </>
        ),
      },
      takeaway: 'An edge case missing from a test suite is not a case that passed, just one nobody has asked yet.',
      Visual: S.EdgeCaseTable,
    },
    {
      title: "One negative edge, and Dijkstra doesn't crash, doesn't loop — it's just wrong.",
      body: <>A four-node graph with one negative edge; this implementation's own Dijkstra next to the brute-force oracle from the same examples.py.</>,
      duration: 3.0,
      fig: 'DijkstraSilentWrongAnswer',
      predict: {
        options: [
          { label: 'It crashes' },
          { label: 'It loops forever' },
          { label: 'It returns a wrong number, with nothing to say so', correct: true },
        ],
        explain: (
          <>
            A wrong number, silently: this implementation says node 3 is at distance 6; the oracle says -93.
            Node 1 is marked visited with a worse distance before node 2's negative edge corrects it, and a
            visited node's outgoing edges are never re-explored — nothing crashes, nothing hangs, it is just wrong.
          </>
        ),
      },
      Visual: S.DijkstraSilentWrongAnswer,
    },
    {
      title: 'Six structures, six shapes, six different ways to go wrong — each one earned, not assumed.',
      body: <>Six cards, each naming the failure mode its own structure's shape most invites, from the crashes and the wrong answer already shown.</>,
      duration: 3.2,
      fig: 'FailureModeCatalogue',
      takeaway: "Two structures share 'crash on edge case' because the same mistake, reading before checking for empty, shows up twice.",
      Visual: S.FailureModeCatalogue,
    },
    {
      title: 'Six structures, built once, now argued correct on paper — and an argument is only as good as the cases its author imagined.',
      body: <>The two invariants, the two termination arguments, the three verified crashes and the one silent wrong answer — all real, all run, none assumed.</>,
      duration: 3.2,
      fig: 'RecapAndHandoff',
      takeaway: 'An argument proved by hand is only as good as the cases its author thought to imagine.',
      Visual: S.RecapAndHandoff,
    },
  ],
};

export default reel;
