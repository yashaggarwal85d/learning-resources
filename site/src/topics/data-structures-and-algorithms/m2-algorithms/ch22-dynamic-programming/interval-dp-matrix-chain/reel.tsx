import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Wikipedia's own worked example, reused exactly: three matrices, 10x30, 30x5, 5x60. (AB)C costs
// 4,500; A(BC) costs 27,000 — six times apart. The chapter's own 4-matrix chain (DIMS = 10, 30,
// 5, 60, 10) gives the table its own interval length to fill: m[1][4] = 5,000, winning split
// between the 2nd and 3rd matrix. The same interval-DP shape, applied to optimal BSTs on FREQ =
// 4, 2, 6, 3, gives e[1][4] = 26 with key 3 (frequency 6) as the whole tree's root. Knuth's
// speedup checks far fewer split points than the naive O(n^3) sweep — 3,598 against 35,990 on a
// 60-element synthetic instance — while landing on the identical table.

const reel: Reel = {
  steps: [
    {
      title: 'Multiplying the same three matrices in a different order can cost six times as much.',
      body: <>A, B, and C can be multiplied as (AB)C or A(BC) — the same product, either way, but one costs 4,500 operations and the other 27,000.</>,
      duration: 4.5,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'Where should the first split go, to multiply this four-matrix chain as cheaply as possible?',
      body: <>Split the chain into two sub-chains, solve each, then combine — where should that first cut land?</>,
      duration: 2.5,
      fig: 'PredictOptimalSplit',
      predict: {
        options: [
          { label: 'Between the 1st and 2nd matrix' },
          { label: 'Between the 2nd and 3rd matrix', correct: true },
          { label: 'Between the 3rd and 4th matrix' },
          { label: "It never matters — every parenthesization costs the same" },
        ],
        explain: (
          <>
            Every parenthesization gives the same product, since multiplication is associative —
            but that says nothing about cost. Splitting between the 2nd and 3rd matrix turns out
            to be cheapest here.
          </>
        ),
      },
      Visual: S.PredictOptimalSplit,
    },
    {
      title: 'The table is indexed by an interval, filled shortest-interval first, so every split it needs is already there.',
      body: <>m[i,j], the minimum cost to multiply matrices i through j, is the minimum over every split point k of m[i,k] + m[k+1,j] plus the cost to combine them. Filling by increasing interval length means both halves are always already settled.</>,
      duration: 6,
      fig: 'FillTheTable',
      takeaway: 'The table is indexed by an interval, filled shortest-interval first — every split a cell needs is already settled.',
      Visual: S.FillTheTable,
    },
    {
      title: 'The split recorded at each cell, walked the same way, rebuilds the actual parenthesization.',
      body: <>The winning split at each interval, stored alongside its cost, is enough to rebuild the parenthesization itself — recurse on the two halves the same way the table was filled.</>,
      duration: 5,
      fig: 'Reconstruction',
      takeaway: 'The table gives the cost. The split recorded at each cell, walked the same way, gives the actual parenthesization.',
      Visual: S.Reconstruction,
    },
    {
      title: 'Same shape, new meaning: a root choice instead of a split point, an access weight instead of a multiplication count.',
      body: <>The identical interval table, filled in the identical order — but now each cell tries every candidate root instead of every split point, and combines access weight instead of a multiplication count.</>,
      duration: 6,
      fig: 'OptimalBST',
      takeaway: 'Same shape, new meaning: a root choice instead of a split point, an access weight instead of a multiplication count.',
      Visual: S.OptimalBST,
    },
    {
      title: "Which key should be the whole tree's root?",
      body: <>Four keys, with their own access frequencies. Which one minimizes expected search cost as the root?</>,
      duration: 2.5,
      fig: 'PredictBSTRoot',
      predict: {
        options: [
          { label: 'The 1st key' },
          { label: 'The 3rd key — the most frequently accessed', correct: true },
          { label: 'The key with the lowest frequency' },
          { label: "It doesn't affect expected cost, only the tree's shape does" },
        ],
        explain: (
          <>
            On this instance the heaviest key wins the root — but that's a fact about this
            table, not a general rule: a lighter key with heavy neighbors can still win the root
            on a different instance. The table, not a shortcut, decides.
          </>
        ),
      },
      Visual: S.PredictBSTRoot,
    },
    {
      title: 'Every interval scans every split point: intervals-squared cells, each doing linear work.',
      body: <>There are about n-squared intervals in the table, and each one's own split (or root) search scans up to n candidates — a cost that multiplies out to n-cubed.</>,
      duration: 4.5,
      fig: 'NaiveCost',
      takeaway: 'O(n^2) intervals, each scanning O(n) split points: O(n^3) total — the cost this topic’s speed-up targets next.',
      Visual: S.NaiveCost,
    },
    {
      title: 'The optimal split can only move one way, so the inner search shrinks to a window that totals far less work overall.',
      body: <>Knuth proved the optimal split point only moves one way as either end of the interval moves: opt(i,j-1) is never past opt(i,j), which is never past opt(i+1,j). Searching only that window, not the full row, still finds the same answer.</>,
      duration: 6,
      fig: 'KnuthSpeedup',
      takeaway: 'The optimal split can only move one way, so the inner search shrinks from O(n) to a far narrower window.',
      Visual: S.KnuthSpeedup,
    },
    {
      title: 'One table shape, filled the same way every time, answers two differently dressed-up problems.',
      body: <>Interval DP, matrix-chain order, optimal BSTs, and Knuth's speedup from O(n^3) to O(n^2). Next: a state space the size of the output itself, where the table would never be read twice.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
