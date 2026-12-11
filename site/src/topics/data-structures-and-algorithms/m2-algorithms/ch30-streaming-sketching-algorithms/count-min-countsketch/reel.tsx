import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Count-Min and CountSketch. A full topic: linear hash-counter sketches that replace heavy hitters' identity-indexed
// counters with hashed ones, trading determinism for coverage of every item and turnstile (decrement) support.
// Count-Min's one-sided error, CountSketch's two-sided ell-2 guarantee, and conservative update. Every number is
// exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: 'For any item, could Count-Min’s reported count ever be lower than its true count?',
      body: <>A sketch built from a few kilobytes, tracking a million distinct items. Could it ever report too little?</>,
      duration: 3.2,
      fig: 'CountMinHook',
      predict: {
        options: [
          { label: 'Yes, sometimes' },
          { label: 'Yes, but only early in the stream' },
          { label: 'No, never', correct: true },
        ],
        explain: (
          <>
            No, never — a real, provable guarantee this reel derives from the structure's own
            update and query rules, not an empirical observation.
          </>
        ),
      },
      Visual: S.CountMinHook,
    },
    {
      title: 'Count-Min commits every row at once on arrival: one item hashes into one cell per row, and every one of those cells is incremented.',
      body: <>No eviction rule, no minimum to find on the way in — just d additions.</>,
      duration: 3.2,
      fig: 'GridUpdate',
      takeaway: 'Count-Min commits every row at once on arrival, with no eviction rule and no decision about which counter is right.',
      Visual: S.GridUpdate,
    },
    {
      title: 'Every cell an item hashes to is at least that item’s own true count, because collisions can only add. The minimum of several at-least-true numbers is still at least true.',
      body: <>Every row a query reads has already summed in any collision, on top of the item's own count.</>,
      duration: 3.4,
      fig: 'MinNeverUnder',
      Visual: S.MinNeverUnder,
    },
    {
      title: 'The worst-case bound is εN = 200 on this stream, but the measured over-error on the real, skewed log of URLs is only 88.',
      body: <>The guarantee holds; real, lopsided data does better than the worst case demands.</>,
      duration: 3.2,
      fig: 'BoundMeasured2',
      takeaway: 'The worst-case bound is real, but a sketch sized for it does much better on real, skewed data.',
      Visual: S.BoundMeasured2,
    },
    {
      title: 'Topic 99’s structures couldn’t support a decrement — there was no slot to find for an evicted item. Can Count-Min handle an item being removed from the stream?',
      body: <>No candidates, no eviction rule — just cells that are sums. Does that change what's possible?</>,
      duration: 3.6,
      fig: 'LinearityReveal',
      predict: {
        options: [
          { label: 'No, same limitation as Misra-Gries and SpaceSaving' },
          { label: 'Yes, because every cell is just a sum, so subtracting works the same as adding', correct: true },
          { label: 'Only with a special eviction rule' },
        ],
        explain: (
          <>
            Yes — because every cell is a linear sum of updates, subtracting a departure is
            exactly as valid an operation as adding an arrival, with no eviction rule to undo.
          </>
        ),
      },
      Visual: S.LinearityReveal,
    },
    {
      title: 'CountSketch adds a random sign to every row before adding, and reads off the median of the signed estimates, not the minimum.',
      body: <>Same grid, one more trick per row: a coin flip that decides whether this item adds or subtracts.</>,
      duration: 3.4,
      fig: 'SignedRows',
      takeaway: 'CountSketch adds a random sign to every row and reads off the median, not the minimum, of the estimates.',
      Visual: S.SignedRows,
    },
    {
      title: 'If CountSketch used the mean of the signed estimates instead of the median, what would go wrong?',
      body: <>One very large colliding item can corrupt a single row badly. Does that corrupt the final answer?</>,
      duration: 3.4,
      fig: 'MedianVsMean',
      predict: {
        options: [
          { label: 'Nothing, they are equivalent' },
          { label: 'One unusually large colliding item in a single row could drag the mean off arbitrarily, but the median resists it', correct: true },
          { label: 'The mean would be more accurate' },
        ],
        explain: (
          <>
            One bad row can drag the mean arbitrarily far, but the median only breaks if more than
            half the rows are bad — which the row count is chosen to make unlikely.
          </>
        ),
      },
      Visual: S.MedianVsMean,
    },
    {
      title: 'Conservative update raises a counter only as far as the point-query estimate already requires: 50 of over-error here, against 88 for the normal update on the same sketch.',
      body: <>Why add the full count to every row, when the estimate already tells you how far is enough?</>,
      duration: 3.4,
      fig: 'ConservativeUpdate',
      takeaway: 'Conservative update raises a counter only as far as the point estimate already requires, shrinking error for insertion-only streams.',
      Visual: S.ConservativeUpdate,
    },
    {
      title: 'Count-Min and CountSketch answer how often an item occurs. The next question — how many distinct items at all — needs a different trick entirely.',
      body: <>Counting frequency and counting distinctness turn out to be different questions, with different tools.</>,
      duration: 3.4,
      fig: 'WhyBitPatternsNext',
      takeaway: 'Count-Min and CountSketch answer how often an item occurs; the next question needs a different trick entirely.',
      Visual: S.WhyBitPatternsNext,
    },
  ],
};

export default reel;
