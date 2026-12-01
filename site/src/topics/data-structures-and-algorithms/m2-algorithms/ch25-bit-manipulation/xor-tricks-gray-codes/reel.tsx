import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// hook fold arr = four, one, two, one, two (answer four, trace zero, four, five, seven, six, four,
// all one hundred twenty permutations checked to land on the same answer); the XOR swap on x =
// twelve, y = five; the aliased-cell trace starting from five; the n=two to n=three reflect-and-
// prefix instance and its closed-form cross-check, both from Wikipedia's own worked example.

const reel: Reel = {
  steps: [
    {
      title: 'Fold a list with XOR and the pairs vanish.',
      body: <>Five boxed values, most of them paired, one clearly alone. Fold the whole row with XOR, one value at a time, and watch what survives.</>,
      duration: 3.5,
      fig: 'FoldHook',
      Visual: S.FoldHook,
    },
    {
      title: 'Which operation, folded in any order, always leaves the one unpaired value?',
      body: <>Addition also combines every value. AND and OR are the two other bitwise operators from the last topic. Only one of the four actually isolates the value with no partner.</>,
      duration: 2.5,
      fig: 'WhichOpPredict',
      predict: {
        options: [
          { label: 'XOR', correct: true },
          { label: 'Addition' },
          { label: 'AND' },
          { label: 'OR' },
        ],
        explain: (
          <>
            Addition never cancels a repeated value back to zero — two copies of one double it,
            they don't vanish. AND and OR aren't self-inverse either: ANDing or ORing a value with
            itself returns that same value, not zero, so a repeated value never disappears from the
            running fold. XOR is the one operation where a value combined with itself is annihilated.
          </>
        ),
      },
      Visual: S.WhichOpPredict,
    },
    {
      title: 'x^x=0 and x^0=x are the whole mechanism — any fold order cancels the same pairs.',
      body: <>Trace the fold in binary: every paired value meets its match somewhere in the running total and cancels, in whatever order the list happens to be in.</>,
      duration: 4.5,
      fig: 'SingleNumberFold',
      Visual: S.SingleNumberFold,
    },
    {
      title: 'The XOR swap, traced on two distinct cells.',
      body: <>Three XOR assignments, no third cell: X := X^Y, then Y := X^Y, then X := X^Y, and the two values have changed places.</>,
      duration: 4,
      fig: 'XorSwapTrace',
      takeaway: 'Three XOR assignments, no third cell — each line composes the same two values a different way.',
      Visual: S.XorSwapTrace,
    },
    {
      title: 'The same three lines, but x and y are the same memory location.',
      body: <>Run the identical three XOR assignments, except x and y now name the same cell. What comes out the other side?</>,
      duration: 2.5,
      fig: 'AliasingPredict',
      predict: {
        options: [
          { label: 'It swaps fine, since the two values are already equal' },
          { label: 'It throws an error' },
          { label: 'It zeroes the cell, destroying the value', correct: true },
          { label: 'Nothing changes — swapping a value with itself is a no-op' },
        ],
        explain: (
          <>
            "Swapping a value with itself is a no-op" is true for the ordinary three-line swap that
            uses a temporary variable. The XOR version isn't that swap — it only resembles it. The
            first line computes the cell XORed with itself, which is zero, and overwrites the only
            copy of the value with that zero before the next two lines ever run.
          </>
        ),
      },
      Visual: S.AliasingPredict,
    },
    {
      title: 'Same storage location: the first XOR zeroes it, and the swap erases the value instead of leaving it unchanged.',
      body: <>Trace the same three lines on one aliased cell: the first XOR already zeroes it, and the next two XORs just XOR zero with itself, twice.</>,
      duration: 4,
      fig: 'AliasingTraced',
      takeaway: 'Same storage location: the first XOR zeroes it, and the swap erases the value instead of leaving it unchanged.',
      Visual: S.AliasingTraced,
    },
    {
      title: 'Reflect, prefix with 0 then 1, concatenate — that builds a Gray code.',
      body: <>Take the 2-bit list, mirror it, prefix the original half with 0 and the mirrored half with 1, then join them — and g = b ^ (b&gt;&gt;1) computes that exact same rule in one formula.</>,
      duration: 4.5,
      fig: 'GrayReflectBuild',
      takeaway: 'Reflect, prefix with 0 then 1, concatenate — g = b ^ (b>>1) is that same rule as one formula.',
      Visual: S.GrayReflectBuild,
    },
    {
      title: 'One XOR fact, used three different directions.',
      body: <>Folding cancels pairs in any order. Swapping composes XOR in reverse — until aliasing collapses it. Gray-coding steps by exactly one bit at a time. One property of one operation, three different jobs.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
