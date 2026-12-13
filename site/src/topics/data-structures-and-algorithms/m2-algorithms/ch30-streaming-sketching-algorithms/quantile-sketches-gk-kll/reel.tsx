import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Quantile sketches: GK's deterministic tuple summary (2001, provably optimal among deterministic
// comparison-based algorithms), KLL's randomized compactor cascade (2016, provably optimal full stop),
// DDSketch's relative-value-error buckets (2019), and t-digest's unproven-but-adopted centroid heuristic.
// Every number is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: 'An absolute εn-rank error bound protects the median within εn positions. Does that same bound protect the p99.9 the same way?',
      body: <>A sorted strip of a latency stream; a reticle sweeping from the dense median toward the sparse p99.9 tail.</>,
      duration: 2.4,
      fig: 'LatencyHook',
      predict: {
        options: [
          { label: 'Yes — an absolute bound is an absolute bound' },
          { label: 'No — the same εn positions of rank error can mean a huge value error at a thin tail', correct: true },
          { label: 'Only if the distribution is symmetric' },
        ],
        explain: (
          <>
            No. At the dense median, εn positions of rank error spans a small range of values. At the sparse tail,
            the identical εn positions can span thousands of milliseconds — the same rank guarantee says nothing
            about how far off the reported value is.
          </>
        ),
      },
      Visual: S.LatencyHook,
    },
    {
      title: "GK's invariant g+Δ≤εt at every kept tuple is what makes any rank query's error provably bounded by εn.",
      body: <>Each kept value e_i carries (g_i, Δ_i): g_i counts the elements folded into it since the previous kept value, Δ_i bounds how much more uncertain its rank could be.</>,
      duration: 2.6,
      fig: 'GKTuples',
      takeaway: "GK's invariant g+Δ≤εt at every kept tuple makes any rank query's error provably bounded by εn.",
      Visual: S.GKTuples,
    },
    {
      title: "GK's O(ε⁻¹ log(εn)) space bound is a real number of tuples — and the sketch's own measured count sits comfortably under it.",
      body: <>For ε=0.02 on a 20,000-item stream, the formula's bound and the sketch's own measured tuple count, computed directly.</>,
      duration: 2.4,
      fig: 'GKSpaceCost',
      Visual: S.GKSpaceCost,
    },
    {
      title: 'GK is deterministic and optimal among deterministic comparison-based algorithms. Can a randomized sketch use asymptotically less space for the same guarantee?',
      body: <>A cascade of shrinking buffers; once full, a buffer randomly drops every other element and hands survivors up to the next level.</>,
      duration: 2.6,
      fig: 'KLLCompactorCascade',
      predict: {
        options: [
          { label: "No, GK's bound is already optimal, full stop" },
          { label: 'Yes — allowing a small failure probability δ lets KLL use less space than any deterministic algorithm can', correct: true },
          { label: 'Only for very large streams' },
        ],
        explain: (
          <>
            Yes. KLL's O((1/ε)·log log(1/δ)) space bound does not grow with n at all, while GK's deterministic
            bound keeps climbing as n grows without limit — the δ failure probability is the price paid for a
            sketch size that stays flat, and KLL's own paper proves a matching lower bound.
          </>
        ),
      },
      Visual: S.KLLCompactorCascade,
    },
    {
      title: "KLL's compactor cascade — mostly shrinking capacity, full capacity only at the top log log(1/δ) levels — provably hits the optimal bound.",
      body: <>Most of the cascade uses shrinking capacity; only the top log log(1/δ) compactors need full capacity — the specific mechanism, not a vague "randomization helps."</>,
      duration: 2.6,
      fig: 'KLLOptimal',
      takeaway: "KLL's compactor cascade — shrinking capacity except at the top log log(1/δ) levels — provably hits the optimal bound.",
      Visual: S.KLLOptimal,
    },
    {
      title: "DDSketch buckets by a fixed relative factor, so its tail error stays the same relative size as at the median.",
      body: <>DDSketch indexes a value x into bucket i = ⌈log_γ(x)⌉ for γ = (1+α)/(1−α); every bucket is within a fixed relative factor α of its neighbours.</>,
      duration: 2.6,
      fig: 'DDSketchBuckets',
      takeaway: "DDSketch buckets by a fixed relative factor, so its tail error stays the same relative size as at the median.",
      Visual: S.DDSketchBuckets,
    },
    {
      title: "t-digest has no proven worst-case error bound — GK, KLL and DDSketch all do. Does that mean t-digest shouldn't be used in production?",
      body: <>Centroids, denser near the median, sparser toward both tails; two centroids merge whenever their combined weight still fits the scale function's limit at that quantile.</>,
      duration: 2.6,
      fig: 'TDigestCentroids',
      predict: {
        options: [
          { label: 'Yes, an unproven structure is too risky to ship' },
          { label: 'No — empirically it performs well enough and is simple to implement, which is why real systems use it anyway', correct: true },
          { label: 'It depends only on the data being sorted first' },
        ],
        explain: (
          <>
            No. t-digest's own paper states directly that merging digests "makes it difficult to compute rigorous
            error bounds" — a heuristic, not a proof. But its empirical accuracy is strong enough, and its
            implementation simple enough, that Netflix, Microsoft, Apache Lucene and Elasticsearch all use it anyway.
          </>
        ),
      },
      Visual: S.TDigestCentroids,
    },
    {
      title: "DDSketch and KLL merge cleanly; GK is only one-way mergeable, and t-digest's merge only weakly preserves ordering.",
      body: <>Four merge rules, side by side: GK's tuple combination, KLL's level-by-level compactor merge, DDSketch's same-index bucket sum, t-digest's centroid combination.</>,
      duration: 2.6,
      fig: 'MergeabilityCompared',
      takeaway: "DDSketch and KLL merge cleanly; GK is only one-way mergeable, and t-digest's merge only weakly preserves ordering.",
      Visual: S.MergeabilityCompared,
    },
    {
      title: "Rank-error and relative-value-error are different promises for different tails; the chapter's last question compares two streams, not one.",
      body: <>Every sketch this chapter has built answers a question about one stream's own values. The chapter's last topic asks about pairs of streams or sets instead.</>,
      duration: 2.8,
      fig: 'QuantileRecapNext',
      takeaway: "Rank-error and relative-value-error are different promises for different tails; the chapter's last question compares two streams, not one.",
      Visual: S.QuantileRecapNext,
    },
  ],
};

export default reel;
