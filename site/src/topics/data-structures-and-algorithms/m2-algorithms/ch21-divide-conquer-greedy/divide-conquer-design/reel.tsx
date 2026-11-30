import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// A refresher: the split-solve-combine shape named on two algorithms already built (merge sort,
// binary search), then each one's own recurrence read off the master theorem rather than
// re-derived. Every number is examples.py's own: 48 comparisons at depth 4 for merge sort on the
// 16-key deck, 4 iterations landing on index 7 for binary search on the 12-element array, and the
// generic master-theorem case classifier applied to both recurrences.

const reel: Reel = {
  steps: [
    {
      title: 'Two algorithms you already know, both splitting their input in half before doing anything else — merge sort’s 16-key deck, binary search’s 12-element array.',
      body: <>Two known algorithms, one unnamed shared shape.</>,
      duration: 4,
      fig: 'Opening',
      Visual: S.Opening,
    },
    {
      title: 'Which shape best describes what both algorithms do?',
      body: <>Split, solve, combine — or something else?</>,
      duration: 2.5,
      fig: 'PredictShape',
      predict: {
        options: [
          { label: 'Split, solve the pieces, combine the answers', correct: true },
          { label: 'Sort first, then search' },
          { label: 'Always halve, and never recombine anything' },
          { label: 'Pick the one piece that matters, discard the rest, no recursion' },
        ],
        explain: (
          <>
            Both split in half and recurse; they differ only in how much work combine costs once
            the recursive calls return — that is the whole reel.
          </>
        ),
      },
      Visual: S.PredictShape,
    },
    {
      title: 'Merge sort splits the sixteen-key deck down to single elements, then merges back up. Each level’s merges together cost close to sixteen comparisons — the combine step does real work.',
      body: <>Combine does real work: every level costs close to n comparisons.</>,
      duration: 4.5,
      fig: 'MergeSortTemplate',
      takeaway: 'Combine does real work here: every level’s merges together cost close to n comparisons.',
      Visual: S.MergeSortTemplate,
    },
    {
      title: 'Binary search applies the same shape to the twelve-element array: split the range, recurse on the one half that can hold the target, and combine is just returning what that half found — one comparison, not a merge.',
      body: <>Same shape, but combine costs one comparison, not up to n.</>,
      duration: 4.5,
      fig: 'BinarySearchTemplate',
      takeaway: 'Same shape as merge sort, but combine costs one comparison, not up to n — the whole difference.',
      Visual: S.BinarySearchTemplate,
    },
    {
      title: 'Write each one as a recurrence and the master theorem reads its cost straight off: two T of n over two plus theta of n lands in case two, theta of n log n; T of n over two plus theta of one lands in case two as well, theta of log n.',
      body: <>Two recurrences, the same master-theorem case, two different bounds.</>,
      duration: 5,
      fig: 'RecurrenceReveal',
      takeaway: 'Read a recurrence’s growth off the master theorem’s three cases instead of re-deriving it from scratch.',
      Visual: S.RecurrenceReveal,
    },
    {
      title: 'Both trees are exactly four levels deep on these sizes — and one totals forty-eight comparisons while the other totals four. Same depth, because the combine step is what you pay for, not the depth.',
      body: <>Same depth, 48 against 4 — the combine step decides the total.</>,
      duration: 4,
      fig: 'DepthCompare',
      Visual: S.DepthCompare,
    },
    {
      title: 'One template, two algorithms you already had, and a recurrence read off a theorem instead of re-derived. The other habit this chapter names does not shrink the problem at all.',
      body: <>One template; the next habit does not shrink the problem at all.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
