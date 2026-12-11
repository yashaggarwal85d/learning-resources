<section data-section="outcomes">

## Outcomes

By the end of this reel you can state the difference between an absolute rank-error guarantee (GK, KLL) and a relative-value-error guarantee (DDSketch); explain GK's tuple invariant and why its deterministic bound is optimal for its class, and why KLL's randomized compactor cascade beats that bound asymptotically with a proven matching lower bound; say why t-digest has no proven error bound yet ships widely anyway; and compare all four structures' mergeability honestly.

</section>

<section data-section="internals">

## Into the internals

GK keeps tuples `(v, g, Δ)`: `g` counts items folded into that tuple since the previous kept value, and `Δ` bounds the additional rank uncertainty it could carry. As long as `g_i + Δ_i ≤ ⌊2εt⌋` holds for every kept tuple at the current count `t` (the 2024 Princeton paper's invariant (A2), restating Greenwald & Khanna 2001), any rank query answered from the summary is off by at most `εn` positions — a derived guarantee, not a heuristic. KLL's compactor cascade works differently: each level is a buffer with its own capacity; once full, it sorts its contents, flips one coin to pick an odd or even starting offset, keeps every other element, and hands the survivors up to the next level with double the weight. Karnin, Lang and Liberty's headline result is that giving only the top `⌈log log(1/δ)⌉` levels full capacity `k` (and shrinking capacity by roughly 2/3 per level below that) achieves `O((1/ε)·log log(1/δ))` space with a *matching* lower bound — provably the best any randomized comparison-based sketch can do, closing the question the same way an optimal bound closed it for counting earlier in the chapter. DDSketch instead indexes a value `x` into bucket `i = ⌈log_γ(x)⌉` for `γ = (1+α)/(1−α)`; because every bucket's values are within a fixed *relative* factor `α` of each other, the estimate's relative error is the same size at the tail as at the median — the opposite shape of guarantee from GK and KLL's absolute `εn`. t-digest keeps centroids `(mean, weight)` and decides whether to merge two adjacent ones using a scale function `k(q) = (δ/2π)·arcsin(2q−1)`, which packs centroids tightly near the median and loosely near the tails — but its own paper states merging digests only "weakly" preserves the ordering a single pass has, which is exactly why no rigorous bound has been proven for it. One honest limitation worth naming: DDSketch's bucket index `i = ⌈log_γ(x)⌉` is only defined for `x > 0` — it has no native bucket for zero or negative values, so a stream that can include them (unlike this topic's strictly-positive latency stream) needs a separate zero-bucket or a split into positive and negative sketches, a detail the paper itself handles but this topic's reel does not animate.

</section>

<section data-section="lab">

## In the lab

`examples.py` runs real GK, KLL, DDSketch and t-digest implementations on a shared 20,000-item Pareto-tailed latency stream (seed 11). At ε = 0.02, GK's own formula bound is 300 tuples; the sketch's actual measured size on this stream is only 39 — real, non-adversarial data compresses GK far below its own worst case, which is why the KLL-vs-GK space comparison in this topic is made between the two structures' *bounds* as n grows without limit (GK's bound climbs from 300 at n = 20,000 to 1,682 at n = 2×10¹⁶; KLL's shape term `log log(1/δ)` at δ = 0.01 stays a flat 2.73, independent of n) rather than between one run's measured sizes. Querying GK directly shows the chapter's central point: at the median, GK's estimate is 18.26 against a true 17.88 (2.14% relative error); at p99.9, the *same* absolute rank-error bound produces an estimate of 9,849.08 against a true 576.14 — over 1,600% relative error, because the same handful of rank positions span an enormous range of values once the distribution thins out. DDSketch, queried on the identical stream, holds a steady ~1.6% relative error at both the median and p99.9 (103 buckets). t-digest needs a compression parameter of δ = 300 (190 centroids, nearly double DDSketch's bucket count) to bring its own p99.9 estimate to within 6.55% — still worse than DDSketch's guaranteed bound, and with no proof that it will stay that close on a different stream. A merge check confirms DDSketch's bucket-sum merge is exact: a sketch built from two merged halves of the stream gives *precisely* the same p99.9 estimate as one sketch built over the whole stream.

</section>

<section data-section="production">

## In production

DDSketch's own paper states plainly that the sketch "is extremely fast and accurate, and is currently being used by Datadog at a wide-scale," citing it as the first fully-mergeable, relative-error quantile sketch with formal guarantees — exactly the property this topic's merge check demonstrates directly (an exact match between a merged-halves sketch and a whole-stream sketch).

</section>

<section data-section="frontier">

## At the frontier

The 2024 Princeton restatement of Greenwald & Khanna cites Cormode and Veselý (2020) as having proven GK's deterministic bound is in fact optimal among deterministic comparison-based quantile algorithms — named here as the provenance for a claim this topic repeats but does not re-derive from the 2020 paper directly. A separate line of work on "relative error streaming quantiles" extends KLL-style randomized compactors to give relative, rather than absolute, error guarantees — the natural next step bridging this topic's rank-error and relative-value-error sides.

</section>

<section data-section="next">

## Where this goes next

Every sketch this chapter has built summarizes *one* stream's own values — a count, a cardinality, a rank. The chapter's last topic asks a different kind of question about *pairs*: not what does this stream look like, but how similar are these two sets or vectors, without ever materializing either one in full to compare them. MinHash, SimHash and LSH, next.

</section>
