import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// The chapter's own stuck-at-seven flow (dsa.max-flow-min-cut) and Kruskal's own safe-edge
// tree (dsa.cut-property-kruskal-s) reused unchanged as the two halves of the hook. The cut
// property is re-read as an exchange argument, then generalized to any matroid (Erickson's
// GREEDYBASIS and Theorem 1), specialized back onto the graphic matroid to certify Kruskal.
// Two counter-examples close it: coins {1,3,4} for 6 (examples.py, brute force) and a
// knapsack instance re-derived in FACT-CHECK.md after the chapter plan's original numbers
// turned out not to defeat the real greedy-by-ratio algorithm.

const reel: Reel = {
  steps: [
    {
      title: "The same greedy habit, two outcomes: the network flow stuck at seven units when nine were available, redrawn beside Kruskal's own spanning tree, which is always optimal.",
      body: <>Same greedy habit, opposite outcomes.</>,
      duration: 4,
      fig: 'Opening',
      Visual: S.Opening,
    },
    {
      title: "What makes Kruskal's greedy choice always safe, when the flow's greedy choice got stuck?",
      body: <>What makes one greedy choice safe, and the other not?</>,
      duration: 2.5,
      fig: 'PredictSafety',
      predict: {
        options: [
          { label: 'Any optimal solution can be reached from Kruskal’s own choices by swapping pieces, one at a time, without ever losing value', correct: true },
          { label: 'Kruskal sorts the edges first, and the flow algorithm didn’t sort anything' },
          { label: 'Kruskal’s graph has no cycles to worry about' },
          { label: 'The flow network just needed bigger pipes' },
        ],
        explain: (
          <>
            Kruskal's safety was already proved earlier, by the cut property. Read the
            right way, that proof is a template — an exchange argument — that works on more
            than spanning trees.
          </>
        ),
      },
      Visual: S.PredictSafety,
    },
    {
      title: "Kruskal's own safety proof, the cut property, restated as a general technique: swap any optimal solution's edges for the greedy ones, one at a time, without ever losing value.",
      body: <>Swap any optimal solution into the greedy one, never losing value.</>,
      duration: 5,
      fig: 'ExchangeArgument',
      takeaway: 'An exchange argument earns optimality by swapping any optimal solution into the greedy one without ever losing value.',
      Visual: S.ExchangeArgument,
    },
    {
      title: 'A matroid: a ground set, an independence family closed under taking subsets, and the exchange property between independent sets of different sizes.',
      body: <>Non-emptiness, heredity, exchange — a matroid's three axioms.</>,
      duration: 4.5,
      fig: 'MatroidDefinition',
      Visual: S.MatroidDefinition,
    },
    {
      title: "The graphic matroid: edge sets with no cycle are independent, a basis is a spanning tree — exactly Kruskal's own cycle test, relabelled.",
      body: <>Kruskal's own cycle test is the graphic matroid's independence check.</>,
      duration: 4.5,
      fig: 'GraphicMatroid',
      takeaway: "Kruskal's own cycle test is the graphic matroid's independence check, edge for edge.",
      Visual: S.GraphicMatroid,
    },
    {
      title: 'On any matroid, for any weight function, sorting by weight and keeping what stays independent returns an optimal basis — proved once, by the same exchange argument, never proved again per problem.',
      body: <>Any matroid, any weights: one proof, never repeated.</>,
      duration: 4.5,
      fig: 'GreedyMatroidTheorem',
      takeaway: 'On any matroid, any weights: sort by weight, keep what stays independent — optimal, no new proof needed.',
      Visual: S.GreedyMatroidTheorem,
    },
    {
      title: "A cashier who always hands over the largest coin that still fits — is 'take the biggest that fits' guaranteed optimal for every coin system?",
      body: <>Does 'take the biggest coin that fits' always work?</>,
      duration: 2.5,
      fig: 'PredictCoin',
      predict: {
        options: [
          { label: 'No — it can use more coins than necessary', correct: true },
          { label: 'Yes, the same exchange argument applies to any "stays under budget" rule' },
          { label: 'Yes, but only because 6 is an even number' },
          { label: "No, because coins can't be reused" },
        ],
        explain: (
          <>
            "Stays under budget" sounds exactly like a matroid's "stays independent" — but it
            isn't one, and the next step shows exactly where it breaks.
          </>
        ),
      },
      Visual: S.PredictCoin,
    },
    {
      title: 'Coins {1, 3, 4}, six cents owed: greedy takes four, one, one — three coins — where three plus three pays it in two.',
      body: <>Three coins against two, same six cents.</>,
      duration: 4.5,
      fig: 'CoinCounterexample',
      takeaway: "Three coins against two, same six cents: the biggest-fits-first rule isn't safe here.",
      Visual: S.CoinCounterexample,
    },
    {
      title: 'A ten-unit knapsack and three items by value-per-weight: the best-ratio item alone is worth thirty; skipping it for the other two is worth forty-two.',
      body: <>Thirty against forty-two — the best ratio alone loses.</>,
      duration: 5,
      fig: 'KnapsackCounterexample',
      takeaway: 'Greedy-by-ratio leaves 4 units of room unused and 12 units of value on the table.',
      Visual: S.KnapsackCounterexample,
    },
    {
      title: "A matroid is a one-time check that certifies greedy forever; coins and knapsack fail that check, and need their own proof — or, next chapter, their own algorithm.",
      body: <>One check certifies greedy forever; coins and knapsack fail it.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
