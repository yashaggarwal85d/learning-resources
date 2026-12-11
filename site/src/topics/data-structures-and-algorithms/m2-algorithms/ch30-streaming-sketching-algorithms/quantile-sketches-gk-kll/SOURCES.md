# Sources: dsa.quantile-sketches-gk-kll

## Greenwald & Khanna — Space-Efficient Online Computation of Quantile Summaries (quoted via Khanna's own course-chapter restatement)

URL: https://www.cis.upenn.edu/~sanjeev/papers/quantiles-chapter.pdf
Author: Sanjeev Khanna (GK's own co-author), a chapter-length treatment including the original SIGMOD 2001 algorithm.

> We next describe an algorithm due to Greenwald and Khanna [10] that
> overcomes some of these drawbacks by not using combine and prune.

> At any point in time n, GK maintains a summary data structure QGK (n) that
> consists of an ordered sequence of tuples which correspond to a subset of the
> observations seen thus far.

> define the capacity of a tuple ti at any time n′ , denoted by cap(ti , n′ ), to be
> ⌊2ǫn′ ⌋ − ∆i . Thus the capacity of a tuple increases over time. An individual
> tuple is said to be full at time n′ if gi + ∆i = ⌊2ǫn′ ⌋.

> this framework and reduces the space needed to O(log(ǫn)/ǫ). This is the current best known bound on the space needed for computing an ǫ-approximate

Contents (item by item, for the coverage map):
- GK's tuple-based summary: each kept tuple `t_i` carries `(v_i, g_i, Δ_i)` where `g_i + Δ_i` bounds the tuple's admissible rank range, proven to answer any rank query within εn.
- The capacity/band-based compression rule that merges tuples periodically to bound total space.
- The resulting worst-case space bound: O(log(εn)/ε) — the bound this topic's own `CHAPTER.md` entry names, confirmed exactly here.

## Karnin, Lang & Liberty — Optimal Quantile Approximation in Streams (FOCS 2016)

URL: https://arxiv.org/pdf/1603.05346
Version: arXiv:1603.05346v2, 5 Apr 2016

> This paper resolves one of the longest standing basic problems in the streaming computational model. Namely, optimal construction of quantile sketches. An ε approximate quantile
> sketch receives a stream of items x1 , . . . , xn and allows one to approximate the rank of any query
> up to additive error εn with probability at least 1 − δ.

> Felber and Ostrovsky obtain a O((1/ε) log(1/ε)) space sketch for a fixed δ. To date, no
> better upper or lower bounds were known even for randomly permuted streams or for approximating a specific quantile, e.g., the median. This paper obtains an O((1/ε) log log(1/δ)) space
> sketch and a matching lower bound. This resolves the open problem

> By analyzing the worst case error of the top log log(1/δ) compactors
> separately from the bottom H −log log(1/δ) we improve our analysis to O((1/ε) log2 log(1/δ)). This
> sketch is fully mergeable.

> If one replaces the top
> log log(1/δ) compactors with a GK sketch, the space complexity can be shown to reduce to
> O((1/ε) log log(1/δ)). However, this prevents the sketch from being mergeable because the GK
> sketch is not known to have this property.

Contents (item by item, for the coverage map):
- The compactor-hierarchy construction: a cascade of buffers, each compacted by randomly keeping every other element once full, chained so each level handles exponentially more weight.
- The paper's headline, truly-optimal bound — O((1/ε) log log(1/δ)) — matching its own proven lower bound, for the single-quantile problem; this specific optimum requires splicing in a GK sketch at the top levels, which sacrifices full mergeability.
- The fully-mergeable "KLL sketch" variant (the one actually implemented and called "KLL" in practice, e.g. Apache DataSketches) achieves the slightly larger O((1/ε) log²log(1/δ)) bound while remaining fully mergeable — a real, important nuance this topic must not blur: "optimal" and "the mergeable structure people actually use" are not quite the same bound.

## Masson, Rim & Lee — DDSketch: A Fast and Fully-Mergeable Quantile Sketch with Relative-Error Guarantees (VLDB 2019)

URL: https://arxiv.org/pdf/1908.10693
Version: arXiv:1908.10693 (VLDB 2019, PVLDB 12(12):2195-2205)

> Unfortunately, for data sets with heavy tails, rank-error guarantees can return values with large relative errors.

> Let γ := (1+α)/(1−α). The sketch works by dividing R>0 into
> fixed buckets. We index our buckets by i ∈ Z, and each bucket Bi
> counts the number of values x that fall between: γ i−1 < x ≤ γ i .

> Since the bucket boundaries are independent of the data, any two sketches using the same value for γ can
> be merged by simply summing up the buckets that share an index.

> Lemma 2. For a given q-quantile item xq ∈ S and bucket index
> i = dlogγ (xq )e, let x̃q = 2γ i /(γ + 1). Then x̃q is an α-accurate
> q-quantile.

Contents (item by item, for the coverage map):
- The log-bucketing construction: fixed buckets at a constant relative-growth factor γ, so every value in a bucket is within α = (γ-1)/(γ+1) relative error of its true value.
- The merge rule: because bucket boundaries never depend on the data, two DDSketches with the same γ merge by summing same-index bucket counts directly — the easiest merge of the four structures.
- The motivating claim (quoted above): rank-error (absolute εN) guarantees can have unbounded relative error on heavy-tailed data, which DDSketch's relative-error guarantee fixes by construction.

## Dunning & Ertl — Computing Extremely Accurate Quantiles Using t-Digests

URL: https://arxiv.org/pdf/1902.04023
Version: arXiv:1902.04023, 11 Feb 2019

> the space required is bounded proportional to a compression factor k

> summarized by a centroid value and an accumulated weight representing the number of

> To limit cluster size in this way, we define the scale function as a non-decreasing function
> from quantile q to a notional index k with compression parameter δ.

> there is no guarantee that a candidate scale function will

> The core ideas
> of the algorithm are simple and empirically demonstrate high accuracy.

Contents (item by item, for the coverage map):
- The centroid-merging idea: each centroid is a (mean, weight) pair standing in for a cluster of nearby values.
- The scale function: a non-decreasing map from quantile q to a notional size index k, chosen so clusters near q=0 and q=1 (the tails) are forced smaller — denser, more accurate — while clusters near the median are allowed to grow larger.
- The explicit absence of a worst-case proof: the paper itself states there is "no guarantee" a scale function (including its own commonly used one) will always keep every cluster within its size bound, and closes by calling the accuracy demonstration "empirical," not proven — the honest basis for this topic's framing of t-digest as a heuristic, unlike the other three structures.
