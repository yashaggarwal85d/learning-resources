import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Heavy hitters: Misra-Gries and SpaceSaving. A full topic: two deterministic, hashing-free algorithms
// for approximate frequency counting with provable, data-independent error bounds, proven isomorphic
// (Agarwal et al.), and the real mergeable-summaries merge rule (sum, subtract the (k+1)-th largest, drop
// non-positives). Every number is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: 'With only 10 counters, tracking a stream of 10,000 events, how far off can the reported count for the single most-requested URL be, in the worst case?',
      body: <>Ten counters. Ten thousand events. How wrong can the top counter be, for any stream at all?</>,
      duration: 3.2,
      fig: 'HeavyHittersHook',
      predict: {
        options: [
          { label: 'Never off by more than 10' },
          { label: 'Off by up to 1,000', correct: true },
          { label: 'It depends on the data, no guarantee at all' },
        ],
        explain: (
          <>
            Off by up to ⌊10,000/10⌋ = 1,000 — a real, provable, data-independent bound, derived
            next from the reduction rule itself.
          </>
        ),
      },
      Visual: S.HeavyHittersHook,
    },
    {
      title: 'When an eleventh distinct item arrives, Misra–Gries never evicts one slot — it decrements every one of the ten counters at once, and any slot that hits zero is vacated.',
      body: <>No single slot is picked to lose. All ten lose together, or none do.</>,
      duration: 3.2,
      fig: 'MisraGriesReduction',
      takeaway: 'Misra–Gries never evicts one item outright — it decrements every candidate at once, which makes the error bound provable.',
      Visual: S.MisraGriesReduction,
    },
    {
      title: 'The worst-case bound is N/k = 909 on this stream, but the measured gap on the real log of URLs is only 823.',
      body: <>The guarantee holds; the real data does better than the guarantee demands.</>,
      duration: 3.4,
      fig: 'BoundMeasured',
      takeaway: 'The worst-case bound is real and tight in the worst case, but typical data does much better.',
      Visual: S.BoundMeasured,
    },
    {
      title: 'SpaceSaving replaces the minimum-count slot outright when an unmonitored item arrives, giving it the benefit of the doubt: it inherits min+1 instead of triggering a global decrement.',
      body: <>No tax on the other nine slots. The new item just takes the smallest one's place.</>,
      duration: 3.2,
      fig: 'SpaceSavingUpdate',
      takeaway: 'SpaceSaving replaces only the smallest counter, giving new items the benefit of the doubt instead of taxing everyone.',
      Visual: S.SpaceSavingUpdate,
    },
    {
      title: 'Misra–Gries’ reported count for a candidate it tracks is always an under-estimate. SpaceSaving’s reported count for a candidate it tracks is always an over-estimate.',
      body: <>Both algorithms guarantee an error bound. The two bounds point in opposite directions.</>,
      duration: 3.4,
      fig: 'OverVsUnderEstimate',
      predict: {
        options: [
          { label: 'Both always under-estimate' },
          { label: 'Both always over-estimate' },
          { label: 'Misra–Gries under-estimates, SpaceSaving over-estimates', correct: true },
          { label: 'Misra–Gries over-estimates, SpaceSaving under-estimates' },
        ],
        explain: (
          <>
            Misra–Gries always under-estimates a tracked candidate's true count (its counters only
            ever lose ground). SpaceSaving's monitored counters always over-estimate theirs (a new
            item inherits a head start it never truly had) — a claim about tracked candidates only,
            not about an item that was never admitted at all.
          </>
        ),
      },
      Visual: S.OverVsUnderEstimate,
    },
    {
      title: 'SpaceSaving’s current minimum counter value bounds every over-estimate at once: any item whose true frequency exceeds that minimum is provably still being tracked.',
      body: <>One number — the smallest counter — bounds the error on every slot simultaneously.</>,
      duration: 3.2,
      fig: 'MinBoundsError',
      takeaway: 'SpaceSaving’s minimum counter value bounds every over-estimate at once, and any truly frequent item is provably never evicted.',
      Visual: S.MinBoundsError,
    },
    {
      title: 'Misra–Gries and SpaceSaving are proven the same structure underneath their slots line up one to one, so a mergeability proof for one gives both.',
      body: <>Two algorithms that look different on the page turn out to be one structure.</>,
      duration: 3,
      fig: 'IsomorphismReveal',
      takeaway: 'Misra–Gries and SpaceSaving are proven the same structure underneath, so a mergeability proof for one gives both.',
      Visual: S.IsomorphismReveal,
    },
    {
      title: 'After summing two summaries’ counters, which step keeps the result down to k counters again: deleting the smallest ones outright, or something else?',
      body: <>Two machines, two summaries. Combining them takes more than just keeping the biggest.</>,
      duration: 3.6,
      fig: 'MergeSumPrune',
      predict: {
        options: [
          { label: 'Delete the smallest counters outright' },
          { label: 'Subtract the (k+1)-th largest counter from every counter, then drop non-positives', correct: true },
          { label: 'Keep only items both summaries tracked' },
        ],
        explain: (
          <>
            Subtract the (k+1)-th largest counter from every counter, then drop non-positives —
            a genuinely different, more careful operation than a plain "keep the biggest," proven
            to preserve the error bound rather than merely asserted to.
          </>
        ),
      },
      Visual: S.MergeSumPrune,
    },
    {
      title: 'Both algorithms track candidates by identity, with no hashing — the next topic trades that for coverage of every item, including ones that are never a candidate.',
      body: <>No slot to find means no decrement for an evicted item. The next structure fixes that.</>,
      duration: 3.2,
      fig: 'WhyHashingNext',
      takeaway: 'Both algorithms track candidates by identity, with no hashing — the next topic trades that for coverage of every item.',
      Visual: S.WhyHashingNext,
    },
  ],
};

export default reel;
