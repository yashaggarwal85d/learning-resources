import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// 1D prefix sum on arr = 4, 2, 1, -1, 3 (prefix sums 4, 6, 7, 6, 9; query [1,3] = 2); the 2D
// prefix sum on GeeksforGeeks's own 4x4 instance (full table verified, submatrix query
// rows[1,2] x cols[1,2] = 34, correcting an arithmetic slip in the source's own worked line);
// prefix XOR on arr = 1, 2, 1, 2, 5 (prefix XORs 1, 3, 2, 0, 5; query [1,3] = 1); subarray-sum-
// equals-k on arr = 10, 2, -2, -20, 10 with k = -10 (count 3); the 1D difference array on
// arr = 1, 2, 3, 4, 5 with two range-add operations (final array 1, 12, 8, 9, 0); the 2D
// difference array on a 3x3 grid with one rectangle update.

const reel: Reel = {
  steps: [
    {
      title: 'Range-sum queries answered by re-summing the same array, from scratch, every time.',
      body: <>Five numbers, several range queries. The naive way: add up each range's own numbers all over again, for every query, no matter how many came before.</>,
      duration: 4,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'Precompute one running total array up front. How fast can each query answer now?',
      body: <>The running total up to every index is already sitting there, computed once. What does that buy a query?</>,
      duration: 2.5,
      fig: 'PredictQuerySpeed',
      predict: {
        options: [
          { label: 'O(1) — one subtraction', correct: true },
          { label: 'O(log n) — binary search the precomputed array' },
          { label: 'O(sqrt n) — block decomposition' },
          { label: 'Depends how far apart the endpoints are' },
        ],
        explain: (
          <>
            The precomputed array already holds the running total up to every index. A range sum
            is just the difference of two of those totals, and that difference costs the same
            single subtraction no matter how far apart the two endpoints are.
          </>
        ),
      },
      Visual: S.PredictQuerySpeed,
    },
    {
      title: 'Build the running total once. Each range sum is now one subtraction.',
      body: <>One pass builds the running total. From then on, a range sum is the difference of two stored values — nothing is re-added.</>,
      duration: 4.5,
      fig: 'PrefixSum1D',
      takeaway: 'One pass replaces every future range-sum query with a single subtraction.',
      Visual: S.PrefixSum1D,
    },
    {
      title: 'The same idea in two dimensions: one running total per cell answers any rectangle.',
      body: <>Each cell adds the current value, the total above it, and the total to its left — minus the corner counted twice. Any rectangle's sum follows the same subtraction trick.</>,
      duration: 4.5,
      fig: 'PrefixSum2D',
      Visual: S.PrefixSum2D,
    },
    {
      title: 'XOR has no subtraction. Does the same precompute-and-cancel trick still work?',
      body: <>Addition undoes itself with subtraction. XOR has no subtraction at all — can a running total still cancel out an overlap?</>,
      duration: 2.5,
      fig: 'PredictXor',
      predict: {
        options: [
          { label: "Yes — XOR is its own inverse", correct: true },
          { label: 'No — XOR needs a completely different structure' },
          { label: 'Only for ranges that start at index 0' },
          { label: 'Only when the range length is even' },
        ],
        explain: (
          <>
            Any value XORed with itself is zero — the exact property subtraction relies on for
            addition. Applying the same prefix value twice cancels it out, so the identical
            construction and the identical query shape both carry over unchanged.
          </>
        ),
      },
      Visual: S.PredictXor,
    },
    {
      title: 'Prefix XOR works the same way: build it once, cancel the overlap on each query.',
      body: <>Same construction as before, XOR in place of addition. The query shape doesn't change either.</>,
      duration: 4.5,
      fig: 'PrefixXor',
      takeaway: 'Same construction, same query shape — only the operation changed.',
      Visual: S.PrefixXor,
    },
    {
      title: 'Negative numbers break the sliding window. A hash map of prefix sums finds every subarray summing to k instead.',
      body: <>The running sum is tracked as before, but now a hash map remembers how often each running total has shown up — and that count is the answer.</>,
      duration: 5,
      fig: 'SubarraySumK',
      takeaway: 'A sliding window needs a monotonic sum to know which side to shrink — negatives take that away.',
      Visual: S.SubarraySumK,
    },
    {
      title: 'A difference array runs prefix sums in reverse: mark where a change starts and stops.',
      body: <>Instead of updating every element in a range, mark just its two edges. One prefix-sum pass at the end resolves every marked update at once.</>,
      duration: 4.5,
      fig: 'DifferenceArray1D',
      takeaway: 'Each update costs O(1); the whole batch resolves in a single pass.',
      Visual: S.DifferenceArray1D,
    },
    {
      title: 'The same four-corner trick, one dimension up, updates a whole rectangle in constant time.',
      body: <>Four marks on a helper grid instead of touching every cell in the rectangle. A 2D prefix-sum pass recovers the final matrix.</>,
      duration: 4,
      fig: 'DifferenceArray2D',
      Visual: S.DifferenceArray2D,
    },
    {
      title: 'One running total, four jobs: range sums, range XORs, counting subarrays, and batched updates.',
      body: <>Prefix sum, prefix XOR, subarray-sum-k, difference arrays — four different questions, the same running-total idea underneath.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
