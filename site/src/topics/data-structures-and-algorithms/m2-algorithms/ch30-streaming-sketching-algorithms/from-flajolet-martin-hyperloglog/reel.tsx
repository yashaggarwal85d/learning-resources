import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// From Flajolet-Martin to HyperLogLog. A full topic: probabilistic distinct-counting via leading zeros of a hash,
// LogLog's bucketed geometric/arithmetic averaging, HyperLogLog's harmonic-mean estimator (2007) and its standard-
// error bound, HLL++'s empirical bias correction and sparse representation (Google, EDBT 2013), and ExaLogLog
// (Ertl, EDBT 2025) as the frontier. Every number is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: "Could the position of a hashed value's first 1-bit reveal how many distinct items a stream has seen?",
      body: <>A stream of distinct items, each hashed once. Nothing is counted, stored by identity, or kept in a table — only a bit pattern.</>,
      duration: 2.4,
      fig: 'DistinctHook',
      predict: {
        options: [
          { label: "No, a hash's bits are pure noise" },
          { label: 'Yes — a longer run of leading zeros becomes more likely the more distinct items you hash', correct: true },
          { label: 'Only if the items arrive already sorted' },
        ],
        explain: (
          <>
            Yes — a run of k leading zeros has probability 2⁻ᵏ for a uniform hash, so seeing one anywhere is weak
            evidence that you've tried roughly 2ᵏ distinct values, in expectation.
          </>
        ),
      },
      Visual: S.DistinctHook,
    },
    {
      title: "A single bitmap's leftmost-zero position estimates log₂ of the distinct count, but is typically off by a full binary order of magnitude.",
      body: <>Flajolet and Martin's own 1985 structure: one shared bitmap, no bucketing. Position i is set once some item's hash shows i leading zeros then a 1.</>,
      duration: 2.6,
      fig: 'BitmapEstimate',
      takeaway: "A single bitmap's leftmost-zero position estimates log₂ of distinct count, typically off by a full binary order of magnitude.",
      Visual: S.BitmapEstimate,
    },
    {
      title: "Splitting the work across m buckets and averaging their estimates cuts the error, roughly, by a factor of root m.",
      body: <>LogLog's fix: use the first b bits to route each item into one of m = 2^b buckets, then average every bucket's own leading-zero-run maximum. From here on, every register counts leading zeros of the hash directly (ρ), not a shared bitmap's leftmost zero — a different, more hashing-friendly form of the same idea.</>,
      duration: 2.6,
      fig: 'LogLogBucketing',
      takeaway: 'Splitting the work across m buckets and averaging their estimates cuts the error, roughly, by a factor of root m.',
      Visual: S.LogLogBucketing,
    },
    {
      title: "If you averaged the m buckets' maximums arithmetically instead of harmonically, what would one unusually large bucket do to the final estimate?",
      body: <>Eight buckets' maxima, one of them a lucky outlier. Each bucket's register value M contributes 2^M to the estimate, not M itself.</>,
      duration: 2.4,
      fig: 'HarmonicVsArithmetic',
      predict: {
        options: [
          { label: 'Nothing — averages are robust either way' },
          { label: 'It could drag the arithmetic mean far off, while the harmonic mean resists it', correct: true },
          { label: "It would only affect that one bucket's own contribution" },
        ],
        explain: (
          <>
            One outlier bucket can drag an arithmetic mean of 2^max values arbitrarily far, because 2^max grows
            exponentially in the outlier's register value — but the harmonic mean of those same values is
            dominated by the small values and barely moves. That is HyperLogLog's own stated reason for switching
            from LogLog's geometric mean.
          </>
        ),
      },
      Visual: S.HarmonicVsArithmetic,
    },
    {
      title: "HyperLogLog's standard-error bound is a real, derived guarantee — and a real run's measured error is smaller than its own worst case.",
      body: <>Theorem 1 gives a standard-error bound of about 1.04/√m, the m→∞ limiting constant (the true constant is slightly larger at small m — 1.106/√m at m=16).</>,
      duration: 2.4,
      fig: 'HLLBoundMeasured',
      takeaway: "HyperLogLog's standard-error bound is a real, derived guarantee; a real run's error is usually smaller.",
      Visual: S.HLLBoundMeasured,
    },
    {
      title: "Does HyperLogLog's asymptotic unbiasedness guarantee hold at small cardinalities too?",
      body: <>Theorem 1 says "asymptotically almost unbiased" — asymptotically in n. What happens when n is small next to m?</>,
      duration: 2.6,
      fig: 'SmallCardinalityBias',
      predict: {
        options: [
          { label: 'Yes — unbiased is unbiased, at any n' },
          { label: 'No — the raw estimator systematically overestimates when n is small relative to m', correct: true },
          { label: 'No — it underestimates when n is small' },
        ],
        explain: (
          <>
            No — measured over many runs, the raw HyperLogLog estimator overestimates small cardinalities, worst
            when almost every register is still untouched. The asymptotic guarantee is about the limit as n grows,
            not a promise at every n.
          </>
        ),
      },
      Visual: S.SmallCardinalityBias,
    },
    {
      title: "HLL++ measures the raw estimator's bias by simulation once, then corrects any future estimate by k-nearest-neighbor interpolation on those measurements.",
      body: <>Simulate many streams at chosen cardinalities, record the average (raw estimate − true n) at each, then for a new raw estimate interpolate the bias from its k = 6 nearest measured points.</>,
      duration: 2.6,
      fig: 'EmpiricalBiasCorrection',
      takeaway: "HLL++ measures the raw estimator's bias by simulation once, then corrects any future estimate by nearest-neighbor interpolation on those measurements.",
      Visual: S.EmpiricalBiasCorrection,
    },
    {
      title: "While almost all registers are still zero, HLL++ stores only the few that aren't — switching to the full dense array only once that stops being cheaper.",
      body: <>Early in a stream, most of the m registers haven't been touched. HLL++'s sparse representation stores (index, value) pairs instead of the full array, for as long as that's smaller.</>,
      duration: 2.4,
      fig: 'SparseMode',
      takeaway: "While almost all registers are zero, HLL++ stores only the few that aren't, switching to dense only when cheaper.",
      Visual: S.SparseMode,
    },
    {
      title: 'HyperLogLog counts how many distinct items a stream has seen, in kilobytes, for any count from ten to ten billion. Next: not how many, but which value sits at a given rank.',
      body: <>ExaLogLog (Ertl, 2025) keeps HyperLogLog's whole operational contract — commutative, idempotent, mergeable, reducible, constant-time insert — while needing 43% less space for the same error, derived theoretically and confirmed experimentally.</>,
      duration: 2.8,
      fig: 'ExaLogLogFrontierNext',
      takeaway: 'HyperLogLog answers how many, in kilobytes; next: not how many, but which value sits at a given rank.',
      Visual: S.ExaLogLogFrontierNext,
    },
  ],
};

export default reel;
