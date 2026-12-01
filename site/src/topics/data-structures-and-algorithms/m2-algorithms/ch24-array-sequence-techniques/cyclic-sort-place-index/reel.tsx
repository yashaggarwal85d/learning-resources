import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// hook array arr = three, one, two, five, three, seven, six (missing four, duplicate three); GfG's
// own single-missing instance arr = two, negative three, four, one, one, seven (answer three) and
// multi instance arr = one, one, two, three, three, five (missing four and six; duplicate one and
// three); the wrong-vs-right swap condition on arr = two, one, two (wrong condition loops forever,
// right condition finishes in one swap); GfG's sign-marking instance arr = one, three, two, one
// (duplicate one); the modular-encoding walk, decoded by remainder and quotient.

const reel: Reel = {
  steps: [
    {
      title: 'A shuffled permutation with one value missing and one repeated, no spare array allowed.',
      body: <>Seven boxes hold the values one through seven, shuffled, except one value is missing and another shows up twice. Find both without a second array.</>,
      duration: 3.5,
      fig: 'ShuffledHome',
      Visual: S.ShuffledHome,
    },
    {
      title: 'Sorting and hashing both work — this one spends no extra time and no extra memory.',
      body: <>Sorting finds the break. Hashing every value seen also finds it. A third option swaps each value toward its own slot, spending neither extra time nor extra memory.</>,
      duration: 2.5,
      fig: 'PredictApproach',
      predict: {
        options: [
          { label: 'Sort it, then scan for the first gap' },
          { label: 'Hash every value as it is seen' },
          { label: 'Swap each value toward the slot that already matches it', correct: true },
          { label: 'None of these can do it in one pass' },
        ],
        explain: (
          <>
            Sorting works, but costs more time than necessary. Hashing works, but costs the exact
            extra space the problem rules out. Swapping each value toward its own slot spends
            neither — every value already names the slot it belongs in, so the array can act as
            its own hash set.
          </>
        ),
      },
      Visual: S.PredictApproach,
    },
    {
      title: 'Swap each value toward the slot that already matches it, until every slot that can be home is.',
      body: <>Walk the array: whenever the value at this index does not already match the value sitting at its target slot, swap them. A value lands exactly where its own number says it belongs.</>,
      duration: 4.5,
      fig: 'CyclicSortTrace',
      Visual: S.CyclicSortTrace,
    },
    {
      title: 'Every swap seats one value home for good, so the whole pass still costs a single pass.',
      body: <>The inner loop looks like it could run forever, but every swap it performs seats some value permanently. The running tally of seated values never passes the length of the array.</>,
      duration: 4,
      fig: 'AmortizedSwapCount',
      takeaway: 'A while-loop inside a for-loop still costs one pass when every step seats a value for good.',
      Visual: S.AmortizedSwapCount,
    },
    {
      title: "Compare against what the target slot already holds, never against where you're standing.",
      body: <>On an array where a duplicate already sits at its own home, comparing to position alone never clears: it keeps swapping that value with itself forever. Comparing to the slot's own value fixes it in one step.</>,
      duration: 4.5,
      fig: 'SwapConditionCompare',
      takeaway: "Compare to what a slot already holds, never to the position you're standing at.",
      Visual: S.SwapConditionCompare,
    },
    {
      title: "One broken slot names both the value that's missing and the value that repeats.",
      body: <>After the array settles, exactly one slot will not hold the value its own index expects. What does that single broken slot actually tell you?</>,
      duration: 2.5,
      fig: 'PredictFinalScan',
      predict: {
        options: [
          { label: 'Only the first mismatch, like the single-missing case' },
          { label: "One mismatched slot reports a missing value and a duplicate value at once", correct: true },
          { label: 'Missing and duplicate need two separate scans to tell apart' },
          { label: 'Nothing — the array must be scanned again from scratch' },
        ],
        explain: (
          <>
            The slot's own index names the value that should be there and is not — the missing
            value. The value actually sitting in that slot is some other value's duplicate — it
            could not be home twice, so it spilled into a slot that was not its own. One broken
            slot already holds both facts.
          </>
        ),
      },
      Visual: S.PredictFinalScan,
    },
    {
      title: 'Negate the slot a value points to — no swap, just a sign flipped in passing.',
      body: <>A different trick for the same budget: walk the array once, and for every value, negate whatever sits at the slot that value points to. Landing on an already-negative slot means that value has been seen before.</>,
      duration: 4,
      fig: 'SignMarking',
      takeaway: 'Negate what a value points to; landing on a negative slot twice is the repeat.',
      Visual: S.SignMarking,
    },
    {
      title: "When one sign can't carry how many times a value showed up, let the slot carry a count.",
      body: <>A sign only ever answers seen-or-not. To recover how many times a value occurred, add the array's own length to a slot on every visit — the remainder gives back the value, the quotient gives back the count.</>,
      duration: 4,
      fig: 'ModularEncode',
      takeaway: 'One slot can carry two numbers: a remainder and a quotient.',
      Visual: S.ModularEncode,
    },
    {
      title: 'Move it, mark it, or encode it: one fact about the array, three different costs.',
      body: <>Cyclic sort swaps a value to its home. Sign marking negates the slot a value points to. Modular encoding packs a count into that same slot. All three spend the one fact that the value range matches the array's length.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
