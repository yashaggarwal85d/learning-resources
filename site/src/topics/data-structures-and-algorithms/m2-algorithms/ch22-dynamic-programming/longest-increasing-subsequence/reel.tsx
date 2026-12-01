import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// cp-algorithms.com's own worked example, reused exactly: a = 8, 3, 4, 6, 5, 2, 0, 7, 9, 1. The
// O(n log n) algorithm redefines the DP array by value (tails[l] = smallest tail of any increasing
// subsequence of length l found so far), which stays provably sorted and lets each card's pile be
// found by binary search. Final tails[] = [0, 1, 5, 7, 9] — five piles, but NOT itself a valid
// LIS; the real one, recovered by a backward walk through each card's own pile position, is
// three, four, five, seven, nine. The payoff reruns the diff-algorithms topic's foo/bar/extra
// once-only-line anchors through this exact algorithm.

const reel: Reel = {
  steps: [
    {
      title: 'Growing a subsequence one validated comparison at a time explodes into a tangle well before the end.',
      body: <>Ten values; checking every pair to grow an increasing run is correct, but the tangle it draws grows fast — well before every pair is even checked.</>,
      duration: 4.5,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: "What's the length of the longest increasing subsequence hiding in this array?",
      body: <>8, 3, 4, 6, 5, 2, 0, 7, 9, 1 — before any mechanism, just a guess.</>,
      duration: 2.5,
      fig: 'PredictLength',
      predict: {
        options: [
          { label: 'Three' },
          { label: 'Four' },
          { label: 'Five — e.g. 3, 4, 6, 7, 9 or 3, 4, 5, 7, 9', correct: true },
          { label: 'Six' },
        ],
        explain: (
          <>
            Three and four undercount by stopping at the first short run that's easy to spot. Six
            overcounts — there's no increasing run of six in this array. Five is right, and more
            than one choice of five values reaches it.
          </>
        ),
      },
      Visual: S.PredictLength,
    },
    {
      title: 'Deal each card onto the leftmost pile it can beat — the number of piles is the answer.',
      body: <>Place each new card on the leftmost pile whose top card it can beat; start a new pile only when none will take it. Five piles form, confirming the guess.</>,
      duration: 6,
      fig: 'PatiencePiles',
      takeaway: 'Deal each card onto the leftmost pile it can beat. The number of piles is the LIS length.',
      Visual: S.PatiencePiles,
    },
    {
      title: 'tails[] always stays sorted, and each new card can only change one entry in it.',
      body: <>The same five pile tops, redrawn as the tails[] array: at every prefix of the array, tails[] stays sorted, and each new card changes at most one position in it.</>,
      duration: 5,
      fig: 'SortedInvariant',
      takeaway: 'tails[] always stays sorted, and each new card can only change one entry in it.',
      Visual: S.SortedInvariant,
    },
    {
      title: "Finding the right pile is binary search over a row that's already sorted.",
      body: <>Because tails[] is sorted, finding the leftmost pile a card can beat is exactly the earlier binary-search-on-answer pattern — one comparison sequence, not a scan.</>,
      duration: 4,
      fig: 'BinarySearch',
      takeaway: "Finding the right pile is binary search over an already-sorted row — O(log n) per card.",
      Visual: S.BinarySearch,
    },
    {
      title: 'Do these five top cards, read left to right, already form a valid increasing subsequence?',
      body: <>The five final pile tops, laid out as if they might already be the answer.</>,
      duration: 2.5,
      fig: 'PredictPilesGiveSequence',
      predict: {
        options: [
          { label: 'Yes — read them off left to right' },
          { label: "No — they're a patchwork from different partial subsequences, not one coherent chain", correct: true },
          { label: 'Only if no pile was ever updated' },
          { label: 'Only for this particular array' },
        ],
        explain: (
          <>
            tails[] is a patchwork: each slot was last overwritten by whichever card most recently
            qualified for that pile, and those cards don't have to chain into each other. The real
            LIS here is three, four, five, seven, nine — same length, different cards.
          </>
        ),
      },
      Visual: S.PredictPilesGiveSequence,
    },
    {
      title: 'The piles alone give only the length — a predecessor walk recovers the actual subsequence.',
      body: <>Record, for each card, the pile position it landed on. Walking the array backward, picking the last card at each descending pile level, is guaranteed to chain into valid predecessors.</>,
      duration: 6,
      fig: 'Reconstruction',
      takeaway: 'The piles alone give only the length. One small array of per-card positions, walked backward, gives the actual subsequence.',
      Visual: S.Reconstruction,
    },
    {
      title: "Patience diff's anchor step is this algorithm, run on matched-line positions instead of array values.",
      body: <>The diff-algorithms topic's foo/bar/extra once-only-line anchors, re-solved end to end: the increasing run of matched positions that can anchor together is exactly this topic's algorithm, applied to line positions.</>,
      duration: 4.5,
      fig: 'PatienceDiffBridge',
      takeaway: "Patience diff's anchor step is this algorithm, run on matched-line positions instead of array values.",
      Visual: S.PatienceDiffBridge,
    },
    {
      title: 'One problem, four techniques: DP by position, DP by value, binary search, and a predecessor walk.',
      body: <>DP by position gets O(n^2). Redefining the DP array by value makes it provably sorted, which licenses binary search for O(n log n). A predecessor walk recovers the actual subsequence, not just its length. Next: a DP state that's a whole interval.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
