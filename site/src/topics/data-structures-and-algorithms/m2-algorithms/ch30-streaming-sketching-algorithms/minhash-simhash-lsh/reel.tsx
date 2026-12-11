import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// MinHash's exact-in-expectation resemblance estimator (Broder 1997), b-bit MinHash's storage/variance
// trade (Li & Konig 2010), SimHash's random-hyperplane cosine estimator (Charikar 2002), and LSH banding's
// candidate-pair collapse. The chapter's last topic: comparing sets or vectors instead of summarizing one
// stream. Every number is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: 'Comparing every pair of a million documents costs 500 billion comparisons. Is there a way to find the similar ones without comparing (almost) every pair?',
      body: <>A strip of document icons, and a counter climbing to the exact number of pairwise comparisons a million documents would need.</>,
      duration: 3.0,
      fig: 'PairCountHook',
      predict: {
        options: [
          { label: 'No — finding similar pairs always needs comparing every pair' },
          { label: 'Yes — a compressed representative of each item can make most pairs skippable', correct: true },
          { label: 'Only if the documents are already sorted' },
        ],
        explain: (
          <>
            Yes. The rest of this chapter has been building exactly this kind of compressed representative —
            this topic turns that same idea toward comparing items to each other instead of summarizing one
            stream.
          </>
        ),
      },
      Visual: S.PairCountHook,
    },
    {
      title: 'Hash every item with the same random function; the smallest hashed value in a set is a uniformly random representative of it.',
      body: <>A shared, randomly hashed universe of items; some in set A, some in set B, some in both — the lowest-hashed item in each set locks on.</>,
      duration: 2.8,
      fig: 'MinHashConstruction',
      Visual: S.MinHashConstruction,
    },
    {
      title: "The union's own minimum lands in the intersection exactly as often as the intersection's share of the union — Pr[min(A)=min(B)] is exactly the Jaccard similarity.",
      body: <>The overall minimum of the combined union is itself a uniformly random pick from the union — so it lands in the shared region with probability exactly the Jaccard similarity.</>,
      duration: 3.0,
      fig: 'ExactResemblanceProof',
      takeaway: 'A single min-hash match is a fair coin whose bias is exactly the two sets’ true Jaccard similarity.',
      Visual: S.ExactResemblanceProof,
    },
    {
      title: 'Averaging k independent min-hash matches is an ordinary sample mean: does its error shrink at a fixed rate, halve every time k doubles, or shrink as 1/√k?',
      body: <>Four columns, k=16 to k=512, each a measured mean estimate with an error bar shrinking as k grows.</>,
      duration: 3.0,
      fig: 'KHashAveraging',
      predict: {
        options: [
          { label: 'The typical error stays about the same as k grows' },
          { label: 'The typical error halves every time k doubles' },
          { label: 'The typical error shrinks proportional to 1/√k, the standard sample-mean rate', correct: true },
        ],
        explain: (
          <>
            A single min-hash match is one coin flip; k independent ones average exactly like any other sample
            mean — the measured standard error at k=512 is a small fraction of its value at k=16, tracking the
            generic 1/√k rate (32 times as many hashes, error down by √32), not a new law specific to MinHash.
          </>
        ),
      },
      Visual: S.KHashAveraging,
    },
    {
      title: 'Keeping only the lowest bit of each min-hash value saves about 21.3x the space and costs at most 3x the variance, at resemblance 0.5 — a stated trade, not a guess.',
      body: <>A full 64-bit min-hash value collapsing to its lowest bit; the storage saved and the variance cost, both from the paper's own worked example.</>,
      duration: 2.8,
      fig: 'BBitTrade',
      takeaway: 'Keeping 1 bit instead of 64 saves about 21.3× the space and costs at most 3× the variance — a stated trade, not a guess.',
      Visual: S.BBitTrade,
    },
    {
      title: 'A random hyperplane turns an angle into a coin flip whose bias is exactly 1 − θ/π; Hamming distance on the bits estimates cosine similarity.',
      body: <>Two vectors from the origin and a random line through it; each vector's side of the line becomes its bit.</>,
      duration: 3.0,
      fig: 'SimHashHyperplane',
      takeaway: 'SimHash turns an angle into a coin flip whose bias is exactly 1 − θ/π — Hamming distance on the bits estimates cosine similarity.',
      Visual: S.SimHashHyperplane,
    },
    {
      title: 'MinHash estimates Jaccard similarity of sets; SimHash estimates cosine similarity of vectors. On the same two documents, do they report the same number?',
      body: <>The same two documents, modelled two ways — as shingle sets and as weighted term vectors — give two visibly different similarity estimates.</>,
      duration: 3.0,
      fig: 'MinHashVsSimHash',
      predict: {
        options: [
          { label: 'Yes — both are "hashes that estimate similarity," so they agree' },
          { label: 'No — MinHash estimates Jaccard of sets, SimHash estimates cosine of vectors, and the numbers can differ sharply', correct: true },
          { label: 'Only SimHash is accurate; MinHash is always an overestimate' },
        ],
        explain: (
          <>
            No, they can disagree sharply. These two documents' shingle sets are identical (Jaccard = 1.0), but
            their term-frequency-weighted vectors point in different directions (cosine ≈ 0.42) — same
            documents, two different, equally valid, non-interchangeable similarity notions.
          </>
        ),
      },
      Visual: S.MinHashVsSimHash,
    },
    {
      title: 'Splitting a signature into bands and accepting any single band match turns comparing every pair into comparing only the pairs that share a band.',
      body: <>A dense grid of every possible pair fades out while a sparse set of band-matched candidate pairs lights up instead.</>,
      duration: 3.0,
      fig: 'BandingPayoff',
      takeaway: 'Banding turns comparing every pair into comparing only the pairs that share a band — a tunable, provable trade.',
      Visual: S.BandingPayoff,
    },
    {
      title: 'Every sketch in this chapter compresses something real into something small enough to carry, and proves exactly how much is lost.',
      body: <>Min-hash match, the b-bit trade, SimHash's hyperplane bit, and banding — four ideas, one closing line.</>,
      duration: 3.2,
      fig: 'MinHashSimHashRecap',
      takeaway: 'Every sketch in this chapter compresses something real into something small enough to carry, and proves exactly how much is lost.',
      Visual: S.MinHashSimHashRecap,
    },
  ],
};

export default reel;
