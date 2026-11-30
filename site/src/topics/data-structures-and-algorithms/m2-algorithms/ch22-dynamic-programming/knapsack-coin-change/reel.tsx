import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Topic 72's own counter-example (items A/B/C, weight 6/5/5, value 30/21/21, capacity 10 —
// CHAPTER.md's planned instance, re-verified against exchange-arguments-matroids's own
// examples.py) reopened and solved for real: 0/1, unbounded, and bounded knapsack as three
// variants of one two-number table, coin change as the same table shape read two ways, and
// pseudo-polynomial time named and declared forward to the chapter on intractability. Every number independently
// verified in this topic's own examples.py against brute force.

const reel: Reel = {
  steps: [
    {
      title: 'Greedy reached thirty here. A table that tracks every capacity, not just a sorted order, reaches forty-two.',
      body: <>The exact instance exchange arguments couldn't fix: three items, one capacity, and a greedy rule that leaves twelve units of value on the table.</>,
      duration: 4.5,
      fig: 'GreedyRecap',
      Visual: S.GreedyRecap,
    },
    {
      title: 'Does a table that tracks every capacity actually reach forty-two, or does it get stuck near thirty too?',
      body: <>The state ranges over capacity directly, not a sorted prefix of items — does that change what it can reach?</>,
      duration: 2.5,
      fig: 'PredictReachesOptimum',
      predict: {
        options: [
          { label: 'Yes — it reaches forty-two, since the table enumerates every feasible combination of items and capacities, not just one sorted order', correct: true },
          { label: "No — DP only helps when the mistake is a near-miss tie, and this isn't a tie, so it's stuck at thirty too" },
          { label: 'Only partway — DP checks more combinations than greedy but not literally every one, landing somewhere between thirty and forty-two' },
          { label: 'Yes, but only because this instance has just three items, small enough to check by hand anyway' },
        ],
        explain: (
          <>
            The table's state is literally every reachable items-considered, capacity-used pair —
            not a shortcut over the search space, the whole thing, just computed without repeating
            work. For three items that's a handful of cells; the same shape scales to thousands of
            items without re-deriving anything.
          </>
        ),
      },
      Visual: S.PredictReachesOptimum,
    },
    {
      title: 'State: how many items considered and how much capacity used. Transition: skip this item, or take it and use less capacity.',
      body: <>A new state shape — two numbers, not one — read off a smaller row or a smaller capacity, never both at once.</>,
      duration: 5,
      fig: 'StateAndTable',
      takeaway: "Knapsack's state is two numbers — how many items, how much capacity — read off a smaller row or capacity.",
      Visual: S.StateAndTable,
    },
    {
      title: 'Filled all the way, the last cell reads forty-two — exactly where greedy stopped at thirty.',
      body: <>The same forty-two a full check over every possible subset agrees with, reached through items B and C.</>,
      duration: 4.5,
      fig: 'TableReachesFortyTwo',
      takeaway: 'The instance greedy got wrong, solved exactly: forty-two, through items B and C, matching brute force.',
      Visual: S.TableReachesFortyTwo,
    },
    {
      title: 'Flip the one line that walks capacity backward to walk it forward instead. What changes?',
      body: <>Every other line of the rolled array stays identical. Does the direction alone change which algorithm this is?</>,
      duration: 2.5,
      fig: 'PredictDirectionFlip',
      predict: {
        options: [
          { label: 'A bug — forward iteration corrupts the table and the answer comes out wrong' },
          { label: "Exactly the unbounded-knapsack algorithm — forward iteration lets a newly updated cell feed into itself, which is 'take this item again'", correct: true },
          { label: 'The bounded-knapsack algorithm, since forward iteration limits how many times an item can be reused' },
          { label: "No difference — the direction capacity is walked in doesn't affect this transition" },
        ],
        explain: (
          <>
            Walking backward guarantees the earlier cell still holds last item's value when it's
            read, so each item counts once. Walking forward lets a cell already updated for the
            current item feed a later cell for that same item — exactly "this item may be taken
            again," unbounded knapsack's whole rule.
          </>
        ),
      },
      Visual: S.PredictDirectionFlip,
    },
    {
      title: 'Backward: twenty-one, one of each. Forward: twenty-four, reusing one item twice.',
      body: <>Same items, same starting code — only the loop's direction changed, and the answer changed with it.</>,
      duration: 4.5,
      fig: 'DirectionFlipResult',
      takeaway: "0/1 and unbounded knapsack's rolled code differ in exactly one line: which direction the capacity loop walks.",
      Visual: S.DirectionFlipResult,
    },
    {
      title: 'Capped at a count per item, the same transition just enumerates how many copies to take.',
      body: <>Not a fourth discipline — unbounded knapsack, with each item's reuse capped by a count.</>,
      duration: 4.5,
      fig: 'BoundedCount',
      takeaway: 'Bounded knapsack is unbounded knapsack with a per-item count cap on the same table.',
      Visual: S.BoundedCount,
    },
    {
      title: 'The same table, read for the fewest coins or for how many ways — not two different algorithms.',
      body: <>One aggregation swapped for another: the minimum over choices instead of the sum over choices.</>,
      duration: 5,
      fig: 'CoinChangeTwoWays',
      takeaway: 'Minimum coins takes the min over choices; counting ways sums them — same table, one changed aggregation.',
      Visual: S.CoinChangeTwoWays,
    },
    {
      title: '0/1, unbounded, bounded, coin change — one table, four questions, and a running time that is polynomial in the wrong thing on purpose.',
      body: <>State, transition, base case, evaluation order — the same four decisions, now on a table indexed by item and capacity instead of just position.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
