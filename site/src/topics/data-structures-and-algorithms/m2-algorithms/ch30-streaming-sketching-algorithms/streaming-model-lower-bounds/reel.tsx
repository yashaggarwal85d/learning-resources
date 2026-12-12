import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// The streaming model and its lower bounds. A full topic: cash-register vs turnstile streams, space measured in
// bits, the two-party communication-complexity reduction (Alon-Matias-Szegedy, citing Kalyanasundaram-Schnitger),
// and why exact distinct counting and exact heavy-hitter detection both need Omega(n) memory bits. Every number
// is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: 'Can any algorithm report the exact number of distinct visitors today, using memory far smaller than the number of visitors — for any input, not just lucky ones?',
      body: <>Billions of events, a few kilobytes of memory, and an exact answer. Is that ever possible?</>,
      duration: 3.4,
      fig: 'ExactCountHook',
      predict: {
        options: [
          { label: 'Yes, with a clever enough hash function' },
          { label: 'Yes, but only probabilistically' },
          { label: 'No — provably, for any algorithm', correct: true },
          { label: 'It depends on how the stream is ordered' },
        ],
        explain: (
          <>
            Provably no, for any algorithm at all — not a limitation of today's tricks. The proof
            reuses one argument twice this reel, once for an easier question and once for this one.
          </>
        ),
      },
      Visual: S.ExactCountHook,
    },
    {
      title: 'A cash-register stream only ever adds — page views on a server. A turnstile stream adds and removes — items currently sitting in a shopping cart.',
      body: <>One stream only grows. The other also shrinks.</>,
      duration: 3.2,
      fig: 'CashRegisterVsTurnstile',
      takeaway: 'A turnstile stream can both add and remove; a cash register stream can only add.',
      Visual: S.CashRegisterVsTurnstile,
    },
    {
      title: 'Every structure in this chapter is measured the same way from here on: in bits of memory, not in counters or tables.',
      body: <>Not "a counter" or "a table" — how many bits that counter or table actually costs.</>,
      duration: 3,
      fig: 'SpaceAsResource',
      Visual: S.SpaceAsResource,
    },
    {
      title: 'To tell whether Alice and Bob’s sets share anything, for sets drawn from n possible items, how many bits must they exchange in the worst case, if they must be right most of the time?',
      body: <>Two parties, no shortcuts. How many bits does telling "shared something" from "shared nothing" cost?</>,
      duration: 3.2,
      fig: 'DisjointnessSetup',
      predict: {
        options: [
          { label: 'About log n bits' },
          { label: 'About the square root of n bits' },
          { label: 'About n bits', correct: true },
          { label: 'A constant number of bits, however big n gets' },
        ],
        explain: (
          <>
            Close to n bits, proven by Kalyanasundaram and Schnitger: telling "disjoint" from "not
            disjoint" costs close to naming every item.
          </>
        ),
      },
      Visual: S.DisjointnessSetup,
    },
    {
      title: 'Any streaming algorithm using s bits of memory gives Alice and Bob an s-bit way to decide whether their sets intersect — so s cannot be smaller than disjointness itself needs.',
      body: <>A memory-bounded algorithm is secretly a short conversation between two parties.</>,
      duration: 3.4,
      fig: 'AlgorithmToProtocol',
      takeaway: 'A memory-bounded streaming algorithm is secretly a short conversation between two parties.',
      Visual: S.AlgorithmToProtocol,
    },
    {
      title: 'Approximating the single largest item’s frequency within a constant factor needs Omega of n memory bits — the same bound disjointness forces on any protocol.',
      body: <>Telling apart "the biggest count is one" from "the biggest count is two" already costs that much.</>,
      duration: 3.6,
      fig: 'PropositionWorked',
      takeaway: 'Approximating the largest item’s frequency by a constant factor needs close to n memory bits.',
      Visual: S.PropositionWorked,
    },
    {
      title: 'At twenty items, there are exactly one million forty-eight thousand five hundred seventy-six possible subsets — and twenty bits is exactly enough to tell them all apart.',
      body: <>The asymptotic bound becomes one number you can check by hand.</>,
      duration: 3.2,
      fig: 'TwentyBitWorked',
      Visual: S.TwentyBitWorked,
    },
    {
      title: 'If Alice and Bob could exchange only a handful of bits, could they ever tell a disjoint pair of sets apart from a pair sharing one item, just from an exact distinct count?',
      body: <>The counts really do differ. Does that make them cheap to tell apart?</>,
      duration: 3.4,
      fig: 'ExactF0Reduction',
      predict: {
        options: [
          { label: 'Yes, since the exact counts are different numbers' },
          { label: 'No — telling them apart this way still needs close to n bits', correct: true },
          { label: 'Only if the sets are small' },
          { label: 'Only in the turnstile model' },
        ],
        explain: (
          <>
            No — the same reduction this reel just built, aimed at an exact count instead of an
            approximate frequency, forces the same Omega of n bits. A provably exact answer and a
            small memory budget cannot both hold.
          </>
        ),
      },
      takeaway: 'Exact distinct counting needs close to n bits too, by the identical argument used two steps ago.',
      Visual: S.ExactF0Reduction,
    },
    {
      title: 'The reduction only ever sends the memory state one way, so the bound holds even for an algorithm that rereads the stream a few times.',
      body: <>A return trip was never used, so a few extra passes don’t escape the bound either.</>,
      duration: 2.8,
      fig: 'OneWaySuffices',
      takeaway: 'The reduction only ever sends the memory state one way, so a few extra passes don’t escape it either.',
      Visual: S.OneWaySuffices,
    },
    {
      title: 'Exactness is provably too expensive here — so every structure from here on trades it, on purpose, for a stated, bounded error.',
      body: <>Six topics, six different trades of this wall for a stated, controllable error.</>,
      duration: 3.4,
      fig: 'ChapterPreview',
      takeaway: 'Exactness is provably too costly here, so every later structure trades it on purpose for a stated error.',
      Visual: S.ChapterPreview,
    },
  ],
};

export default reel;
