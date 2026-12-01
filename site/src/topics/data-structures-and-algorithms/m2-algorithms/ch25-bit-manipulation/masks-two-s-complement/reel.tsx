import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution:
// GfG's own worked instance for clear/isolate the lowest set bit (x = one zero one zero one zero
// one zero); the power-of-two instance (x = sixteen); the two's-complement negation of every
// eight-bit value, cross-checked against Python's own arithmetic; the all-ones (negative one)
// arithmetic-vs-logical shift divergence; sign-extending negative forty-two from eight bits to
// sixteen bits.

const reel: Reel = {
  steps: [
    {
      title: 'Four single-bit tricks, one shifted mask and one operator each.',
      body: <>One word, one bit position. Set it, clear it, toggle it, test it — each one built from a single shifted mask and one logical operator, nothing more.</>,
      duration: 3.5,
      fig: 'FourBitOps',
      Visual: S.FourBitOps,
    },
    {
      title: 'Subtracting one flips the lowest set bit and everything below it.',
      body: <>Subtract one from a value, and the lowest set bit clears while everything below it fills with ones. AND that against the original, and only the lowest set bit disappears.</>,
      duration: 4,
      fig: 'ClearLowestSetBit',
      takeaway: 'x & (x-1) clears the lowest set bit — nothing else about x changes.',
      Visual: S.ClearLowestSetBit,
    },
    {
      title: 'Clearing a single bit to zero — what does that actually test?',
      body: <>You already know what x & (x-1) does to the lowest set bit. What does it mean when the result is exactly zero?</>,
      duration: 2.5,
      fig: 'PredictPowerOfTwo',
      predict: {
        options: [
          { label: 'Whether x is even' },
          { label: 'Whether x is a power of two', correct: true },
          { label: 'Whether x has exactly two set bits' },
          { label: 'Whether x is negative' },
        ],
        explain: (
          <>
            A power of two has exactly one set bit, so clearing its lowest — and only — set bit
            leaves nothing behind. Any other positive value has at least one more set bit left
            over once its lowest one is cleared. Evenness is a different question entirely: it
            only looks at the single lowest bit, not the whole pattern.
          </>
        ),
      },
      Visual: S.PredictPowerOfTwo,
    },
    {
      title: "Negation's own carry chain turns that clear into an isolate.",
      body: <>Negation inverts every bit, then adds one. That addition's carry chain flips every bit below the lowest set bit back to zero — leaving exactly that one bit able to survive an AND against the original.</>,
      duration: 4.5,
      fig: 'IsolateLowestSetBit',
      takeaway: "Negation's carry chain is what makes x & -x isolate a single bit.",
      Visual: S.IsolateLowestSetBit,
    },
    {
      title: 'Arithmetic shift repeats the sign bit; logical shift always fills with zero.',
      body: <>Shift the same negative value right twice, two different ways. One keeps the sign bit alive by copying it into the vacated position; the other always fills with zero, changing what the bits actually mean.</>,
      duration: 4,
      fig: 'ShiftSignFill',
      takeaway: 'Arithmetic shift preserves sign by repeating it; logical shift never does.',
      Visual: S.ShiftSignFill,
    },
    {
      title: 'Widening a value repeats that same sign bit leftward instead.',
      body: <>The same rule, run in the other direction: widening a value into more bits fills the newly-added high bits with a copy of the sign bit, so the value's sign and magnitude both survive.</>,
      duration: 4,
      fig: 'SignExtend',
      Visual: S.SignExtend,
    },
    {
      title: 'One shifted mask, a carry chain, and a sign bit that must survive.',
      body: <>Set/clear/toggle/test, clearing or isolating the lowest set bit, the power-of-two check, and sign-aware shifting and widening — four tricks built from the same two ingredients: a shifted mask, and two's complement.</>,
      duration: 3.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
