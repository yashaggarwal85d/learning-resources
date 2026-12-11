# Sources: dsa.quantile-sketches-gk-kll

## Gribelyuk, Sawettamalya, Wu & Yu — Simple & Optimal Quantile Sketch: Combining Greenwald-Khanna with Khanna-Greenwald

URL: https://www.cs.princeton.edu/~hy2/files/GKfinal.pdf
Fetched: 2026-12-11
(Substitute source: the original Greenwald & Khanna 2001 SIGMOD Record paper has no reachable open-access copy at research time — the DIMACS/Stanford/ResearchGate mirrors returned 404 or connection errors. This 2024 paper restates, confirms and simplifies the exact 2001 result, citing it directly as `[GK01]`, and is used here for the GK sketch's own invariants and bound.)

> In 2001, Greenwald and Khanna gave a deterministic algorithm (GK sketch) that solves the
> ϵ-approximate quantiles estimation problem using O(ϵ−1 log(ϵn)) space [GK01]; recently, this
> algorithm was shown to be optimal by Cormode and Vesleý in 2020 [CV20].

> gi + ∆i ≤ ϵt, ∀ei ∈ Mt (A2)

> Claim 5. As long as the invariant (A2) holds, GK sketch can answer any ϵ/2-approximate ϕ-quantile
> query correctly.

Contents (item by item, for the coverage map):
- GK's tuple-based summary: each kept representative e_i carries (g_i, Δ_i), where g_i is the number of elements since the previous representative and Δ_i bounds the uncertainty in e_i's rank.
- The main invariant (A2): g_i + Δ_i ≤ εt for every representative at every time t — the condition that makes any adjacent pair of representatives at most εt rank apart, giving the ε-approximate rank guarantee directly (Claim 5's proof).
- The confirmed space bound: O(ε⁻¹ log(εn)), word for word the original 2001 result, later shown optimal (Cormode & Veselý 2020, cited here as [CV20]).

## Karnin, Lang & Liberty — Optimal Quantile Approximation in Streams (FOCS 2016)

URL: https://arxiv.org/pdf/1603.05346
Fetched: 2026-12-11

> better upper or lower bounds were known even for randomly permuted streams or for approximating a specific quantile, e.g., the median. This paper obtains an O((1/ε) log log(1/δ)) space

> This already gives a deterministic algorithm. Assume we use such a compactor. When it outputs
> items, we feed them into another compactor and so on. Since each compactor halves the number
> of items in the sequence, there could be at most H ≤ dlog(n/k)e compactors chained together.

> One conceptual contribution of Agarwal et al. [7] is to have each compactor delete the odd or

> The next improvement comes from special handling of the top log log(1/δ) compactors.

Contents (item by item, for the coverage map):
- The compactor primitive: a buffer that, once full, keeps every other element (randomly odd or even), halving its count and passing the survivors up to the next compactor in the cascade.
- The cascade of H ≤ ⌈log(n/k)⌉ compactors, chained so each level's output feeds the next.
- The paper's own headline result: O((1/ε)·log log(1/δ)) space — the optimal bound this topic's syllabus line names, with a matching lower bound in the same paper.
- Special handling of the top log log(1/δ) compactors (full capacity there, shrinking capacity below) as the specific mechanism that achieves the optimal bound rather than a larger one.

## Dunning & Ertl — Computing Extremely Accurate Quantiles Using t-Digests

URL: https://arxiv.org/pdf/1902.04023
Fetched: 2026-12-11

> summarized by a centroid value and an accumulated weight representing the number of

> The size bound for t-digests is imposed using a scale function that forces clusters near the

> It is much more useful, however, if we choose the
> scale factor so that it guarantees that the ordered union of two t-digests will still be a valid
> t-digest. The scale factors k0 and k1 both have this property

> This loss of strictly ordering
> makes it difficult to compute rigorous error bounds.

> In practice, t-digests formed by merging other digests still do produce accurate quantile
> estimates, even with highly structured data sets such as ordered data or data with large
> numbers of repeated values, but we do not yet have a good understanding how weak the
> ordering is in merged digests.

> The core ideas
> of the algorithm are simple and empirically demonstrate high accuracy.

> It has already been adopted by large
> companies such as Netflix and Microsoft for internal monitoring and has been included in
> open source libraries such as Apache Mahout and stream-lib and has been incorporated
> into prominent open-source projects such as Apache Lucene and Elasticsearch.

Contents (item by item, for the coverage map):
- The centroid representation: a single (mean, weight) pair standing in for a cluster of nearby samples.
- The scale function (k-function) that shrinks the permitted cluster size near q=0 and q=1 and grows it near the median, giving the tail-accurate heuristic.
- The honest limitation, in the paper's own words: merging t-digests can only weakly preserve ordering, which "makes it difficult to compute rigorous error bounds" — no proven worst-case bound, unlike GK, KLL or DDSketch.
- The paper's own empirical framing ("empirically demonstrate high accuracy", not a proof) and its real production adoption (Netflix, Microsoft, Apache Mahout, Lucene, Elasticsearch).

## Masson, Rim & Lee — DDSketch: A Fast and Fully-Mergeable Quantile Sketch with Relative-Error Guarantees (VLDB 2019)

URL: https://arxiv.org/pdf/1908.10693
Fetched: 2026-12-11

> Unfortunately, for data sets with heavy tails, rank-error guarantees can return values with large relative errors.

> Equi-depth histograms [6] are a good example of non-mergeable
> data set synopses as there is no way to accurately combine overlapping buckets. GK is only known to be “one-way” mergeable, that is
> the merging operation itself can not be distributed.

> There is a line of work using randomness culminating in a rankerror quantile sketch that uses only O((1/

(Note on this extraction: the PDF's ε (epsilon) glyph in "O((1/ε) log log(1/δ))" renders as a stray "^O"-like control sequence in the extracted text; the formula's meaning — the same KLL-style O((1/ε) log log(1/δ)) space bound — is unambiguous from context, so the quote is split here rather than guessing the corrupted glyph.)

> log log(1/δ)) space
> (where δ is the probability of failure) [25] with full mergeability.
> However, all of the above solutions, deterministic or randomized,
> have high relative error for the larger quantiles on heavy-tailed data
> (in practice we have found it to be worse for the randomized algorithms).

> Let γ := (1+α)/(1−α). The sketch works by dividing R>0 into
> fixed buckets. We index our buckets by i ∈ Z, and each bucket Bi
> counts the number of values x that fall between: γ i−1 < x ≤ γ i .

> Deletion works similarly. Since the bucket boundaries are independent of the data, any two sketches using the same value for γ can
> be merged by simply summing up the buckets that share an index.

> Lemma 2. For a given q-quantile item xq ∈ S and bucket index
> i = dlogγ (xq )e, let x̃q = 2γ i /(γ + 1). Then x̃q is an α-accurate
> q-quantile.

Contents (item by item, for the coverage map):
- The named weakness of rank-error (εn-style) guarantees on heavy-tailed data: a bound useless at the tail even though it is correct everywhere; the paper's own finding that this is, in practice, worse for randomized algorithms (such as KLL) than for deterministic ones (such as GK).
- GK's own characterization, in DDSketch's words, as only "one-way" mergeable (the merge operation itself cannot be distributed), contrasted with a randomized rank-error sketch (KLL, cited as [25]) that achieves full mergeability.
- The bucket formula: γ = (1+α)/(1−α), bucket index i = ⌈log_γ(x)⌉, giving every bucket a fixed *relative* width.
- The merge rule: summing same-index buckets across two sketches built with the same γ — the easiest merge of the four structures, since the bucket boundaries never depend on the data.
- Lemma 2's own α-accuracy guarantee for the bucket-midpoint estimate of any q-quantile.
