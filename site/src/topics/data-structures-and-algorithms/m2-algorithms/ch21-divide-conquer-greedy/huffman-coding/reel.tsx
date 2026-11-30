import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// An 8-symbol skewed frequency table (A=50 down to H=1, independently verified in
// examples.py) built into a Huffman tree by repeatedly merging the two lightest nodes,
// proved optimal by an exchange argument (full tree -> sibling exchange -> induction,
// Har-Peled's UIUC CS 573 notes), then reassigned as a DEFLATE-style canonical code
// (RFC 1951 Sec 3.2.2) from its lengths alone. Step 2's predict explicitly rules out
// reading this as another instance of last topic's matroid theorem.

const reel: Reel = {
  steps: [
    {
      title: 'Eight symbols, a fixed three-bit code costing 300 bits — and a greedy rule that always merges the two lightest pieces first, costing 220.',
      body: <>Same eight symbols, two costs — what rule gets to 220?</>,
      duration: 4,
      fig: 'Opening',
      Visual: S.Opening,
    },
    {
      title: 'Last topic, one theorem certified every matroid-shaped greedy rule at once. Does merging the two lightest pieces first fit that same theorem?',
      body: <>Does last topic's matroid theorem cover this greedy rule too?</>,
      duration: 2.5,
      fig: 'PredictMatroid',
      predict: {
        options: [
          { label: "No — the things being merged are trees, not a growing independent subset, so there's no matroid here to check", correct: true },
          { label: 'Yes — any "always take the two smallest" rule is a matroid by definition' },
          { label: 'No — because trees can have cycles' },
          { label: 'Yes — the exchange property clearly holds between two frequency values' },
        ],
        explain: (
          <>
            A matroid's exchange property is about growing one independent set, element by
            element. Here, a whole forest of partial trees collapses by one merge at a time —
            there's no family of "independent" subsets to check axioms against. This greedy
            rule needs its own proof, from scratch.
          </>
        ),
      },
      Visual: S.PredictMatroid,
    },
    {
      title: 'Merge the two lightest trees, feed the weight back in, and repeat until one tree remains.',
      body: <>Merge the two lightest, feed the weight back, repeat.</>,
      duration: 5.5,
      fig: 'BuildTree',
      takeaway: 'Infrequent symbols get merged early and end up deep; frequent symbols get merged last and end up shallow.',
      Visual: S.BuildTree,
    },
    {
      title: "Reading the tree back out: A's one merge away from the root gets a 1-bit code; H, buried in six merges, gets 6 bits — 220 bits total, 80 under the fixed code.",
      body: <>Shallow symbols get short codes; buried symbols get long ones.</>,
      duration: 5,
      fig: 'ReadCodewords',
      takeaway: '220 bits against 300 — the greedy merge rule beat the fixed code by over a quarter, symbol for symbol.',
      Visual: S.ReadCodewords,
    },
    {
      title: 'Any optimal prefix-free tree is full — every node has zero or two children — which forces two leaves to share the deepest level.',
      body: <>A one-child node wastes a bit; an optimal tree never has one.</>,
      duration: 4.5,
      fig: 'FullTreeLemma',
      takeaway: 'A one-child node always costs a bit for nothing: an optimal tree is always full.',
      Visual: S.FullTreeLemma,
    },
    {
      title: "The two least-frequent symbols have some optimal tree where they're siblings: swap one into a deepest slot, and the swap can only help.",
      body: <>Swap a rare symbol into the deepest slot — cost can't rise.</>,
      duration: 5,
      fig: 'ExchangeIntoSiblings',
      takeaway: 'Swapping a least-frequent symbol into the deepest slot never raises cost, so some optimal tree has it there.',
      Visual: S.ExchangeIntoSiblings,
    },
    {
      title: 'If the two least-frequent symbols are always optimal as siblings, does repeating that trick — merge them, treat the pair as one new symbol, repeat — build an optimal tree overall?',
      body: <>Does repeating the sibling trick build an optimal tree overall?</>,
      duration: 2.5,
      fig: 'PredictInduction',
      predict: {
        options: [
          { label: "Yes — and that's exactly Huffman's algorithm, proved correct by induction on the smaller problem", correct: true },
          { label: 'No — merging changes the problem too much to say anything about the original' },
          { label: 'Yes, but only if the two symbols have equal frequency' },
          { label: 'No — the proof would need to check every possible tree shape directly' },
        ],
        explain: (
          <>
            One step is left: show that an optimal tree for the smaller, merged problem
            converts directly into an optimal tree for the original one, with a cost that
            differs by exactly the combined symbol's frequency. Induction on the symbol count
            finishes the job.
          </>
        ),
      },
      Visual: S.PredictInduction,
    },
    {
      title: 'Collapsing the two least-frequent symbols into one combined symbol and solving that smaller problem gives a tree whose cost is exactly the original optimum, minus their combined frequency.',
      body: <>Merge, solve smaller, expand back — the cost carries over exactly.</>,
      duration: 5.5,
      fig: 'InductiveOptimality',
      takeaway: "Merge, solve smaller, expand back: each step's optimality carries over exactly, so the whole greedy algorithm is optimal, by induction.",
      Visual: S.InductiveOptimality,
    },
    {
      title: "DEFLATE doesn't transmit the tree: the eight lengths 1, 2, 4, 4, 4, 5, 6, 6 are enough to rebuild the whole code, assigned shortest-length-first, consecutively, in symbol order.",
      body: <>The lengths alone rebuild the whole code — no tree required.</>,
      duration: 5,
      fig: 'CanonicalCodes',
      takeaway: 'Eight numbers, 1 through 6, are enough to rebuild the whole code — no tree ever has to be sent.',
      Visual: S.CanonicalCodes,
    },
    {
      title: "Merge the two lightest, prove it optimal by exchange and induction, then ship only the lengths — Huffman's own algorithm, still running inside every zip file and inside zstd today.",
      body: <>One simple rule, a real proof, and a trick still shipping today.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
