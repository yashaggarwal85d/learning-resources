# Content plan: dsa.quantile-sketches-gk-kll

## Learning outcomes
1. State the rank-error (absolute, εn) vs relative-value-error distinction and say which a given use case needs.
2. Explain why KLL's bound is provably optimal where GK's deterministic bound was not (closing the question topic 98 opened for counting).
3. Name t-digest's bound as empirical, not proven, and say why that is a real limitation, not a technicality — and why it still ships in production anyway.
4. Compare the four structures' mergeability honestly, structure by structure.

## Reel steps

### 1. Hook: a provable bound on the median — what about the tail? (predict)
- **fig:** `LatencyHook`
- **Visual:** a sorted strip of a million request latencies; a `Reticle` sweeping to the p50 mark, then sweeping further right toward p99.9, the strip visibly thinning (fewer points) as it goes.
- **Predict:** "An absolute εn-rank error bound protects the median within εn positions. Does that same bound protect the p99.9 the same way?" Options: yes, an absolute bound is an absolute bound; no — the same εn positions of rank error can mean a huge value error at a thin tail, correct; only if the distribution is symmetric. **Answer:** No. At the median, where the distribution is dense, εn positions of rank error corresponds to a small range of *values*. At the far tail, where the distribution is sparse, the same εn positions of rank error can span a huge range of values — the identical rank guarantee says nothing about how far off the reported value is.
- **Takeaway:** none (predict step).

### 2. GK: a deterministic tuple summary with a provable, optimal-for-its-class bound
- **fig:** `GKTuples`
- **Visual:** a row of kept representatives, each drawn as a labelled tuple (g, Δ); a new item's insertion shown narrowing a gap; an occasional merge of two adjacent tuples shown compacting the row.
- **Body:** Each kept value e_i carries (g_i, Δ_i): g_i counts the elements folded into it since the previous kept value, Δ_i bounds how much more uncertain its rank could be. As long as g_i + Δ_i ≤ εt for every kept tuple, any query's rank is off by at most εt — a real, derived guarantee, not a heuristic.
- **Takeaway:** "GK's invariant g+Δ≤εt at every kept tuple is what makes any rank query's error provably bounded by εn." (18 words)
- **Sources:** the 2024 Princeton paper's own invariant (A2) and Claim 5, restating Greenwald & Khanna 2001.

### 3. GK's space cost, computed
- **fig:** `GKSpaceCost`
- **Visual:** a bar for GK's O(ε⁻¹ log(εn)) space, with the actual number of kept tuples from a real run plotted beside it.
- **Body:** For a concrete ε and a concrete stream length, GK's bound is a real number of tuples, not an abstract O(). The reel computes it both ways — the formula's bound and the sketch's own measured tuple count on the chapter's stream — and shows the measured count sitting under the bound.
- **Takeaway:** none (continues into step 4's predict).

### 4. Does randomization buy a smaller sketch than any deterministic algorithm can? (predict)
- **fig:** `KLLCompactorCascade`
- **Visual:** a cascade of shrinking buffers stacked vertically; a compaction event (buffer full) halving its count and passing survivors up, animated level by level.
- **Predict:** "GK is deterministic and optimal among deterministic comparison-based algorithms. Can a randomized sketch use asymptotically *less* space for the same guarantee?" Options: no, GK's bound is already optimal, full stop; yes — allowing a small failure probability δ lets KLL use less space than any deterministic algorithm can, correct; only for very large streams. **Answer:** Yes. KLL's O((1/ε)·log log(1/δ)) space is provably smaller than GK's O(ε⁻¹ log(εn)) once n is large enough — the δ failure probability is the price paid for the smaller sketch, and KLL's own paper proves a matching lower bound, closing the question the same way topic 98 closed it for counting.
- **Takeaway:** none (predict step).

### 5. KLL's compactor, and why its bound is provably the best possible
- **fig:** `KLLOptimal`
- **Visual:** the compactor cascade from step 4, now with the top log log(1/δ) levels highlighted in a different weight, next to a bar comparing GK's bound and KLL's bound at the same ε, δ, n.
- **Body:** A compactor, once full, randomly drops every other element (coin-flip odd/even), halving its count and handing the survivors to the next compactor up the chain. Most of the cascade uses a shrinking capacity; only the top log log(1/δ) compactors need full capacity — the specific mechanism, not a vague "randomization helps," that gets KLL down to the optimal bound.
- **Takeaway:** "KLL's compactor cascade — mostly shrinking capacity, full capacity only at the top log log(1/δ) levels — provably hits the optimal bound." (20 words)
- **Sources:** Karnin, Lang & Liberty 2016's own compactor description and headline result.

### 6. DDSketch: a relative, not absolute, promise — the tail's actual question
- **fig:** `DDSketchBuckets`
- **Visual:** the step-1 latency strip redrawn with DDSketch's geometrically widening buckets overlaid (narrow near the median, wide near the tail, but each a fixed *relative* width); one bucket's midpoint estimate shown against its true value.
- **Body:** DDSketch indexes a value x into bucket i = ⌈log_γ(x)⌉ for γ = (1+α)/(1−α); every value in a bucket is within a fixed relative factor α of its neighbours, so the p99.9 estimate is off by the same *relative* amount as the median's — the right promise for a latency tail, where GK/KLL's εn absolute bound (from step 1's predict) is the wrong one.
- **Takeaway:** "DDSketch buckets by a fixed relative factor, so its tail error stays the same relative size as at the median." (19 words)
- **Sources:** Masson, Rim & Lee 2019's bucket formula and Lemma 2.

### 7. Can an unproven heuristic beat three proven-bound structures in practice? (predict)
- **fig:** `TDigestCentroids`
- **Visual:** a strip of centroids, denser near the middle, visibly sparser toward both ends; two centroids merging when their combined size still fits the scale function's size limit at that quantile.
- **Predict:** "t-digest has no proven worst-case error bound — GK, KLL and DDSketch all do. Does that mean t-digest shouldn't be used in production?" Options: yes, an unproven structure is too risky to ship; no — empirically it performs very well and is simple to implement, which is why real systems use it anyway, correct; it depends only on the data being sorted first. **Answer:** No. t-digest's own paper states directly that merging digests "makes it difficult to compute rigorous error bounds" — it is a heuristic, not a proof. But its empirical accuracy is strong enough, and its implementation simple enough, that Netflix, Microsoft, Apache Lucene and Elasticsearch all use it anyway. Unproven and useful are not contradictions; the reel says so plainly rather than hiding the gap.
- **Takeaway:** none (predict step).

### 8. Mergeability, compared honestly across all four
- **fig:** `MergeabilityCompared`
- **Visual:** four small panels, one per structure, each showing its own merge operation: GK's tuple combination, KLL's level-by-level compactor merge, DDSketch's same-index bucket sum, t-digest's centroid combination with a visible "weakly ordered" wobble.
- **Body:** GK merges by its own tuple-combination rule but is only "one-way" mergeable (DDSketch's own characterization of it — the merge operation itself can't be distributed); KLL's compactors merge level-by-level and are, by contrast, fully mergeable (DDSketch's own characterization of this class of randomized sketch); DDSketch's merge is the simplest of the four — summing same-index buckets, since the boundaries never depend on the data; t-digest's centroid merge only weakly preserves the ordering a single-pass digest has, which is exactly why it has no proven bound.
- **Takeaway:** "DDSketch and KLL merge cleanly; GK is only one-way mergeable, and t-digest's merge only weakly preserves ordering." (17 words)

### 9. Recap and handoff
- **fig:** `QuantileRecapNext`
- **Visual:** the four structures' names stacked with one icon each (tuple, cascade, widening buckets, centroids), then a fade to two overlapping sets with a question mark between them.
- **Body:** Every sketch this chapter has built answers a question about *one* stream's own values. The last topic in the chapter asks about *pairs* of streams or sets instead.
- **Takeaway:** "Rank-error and relative-value-error are different promises for different tails; the chapter's last question compares two streams, not one." (19 words)

## Engagement arc
- Hook: step 1 (predict).
- Second predict within the first four steps: step 4 (satisfies the "two predicts in the first four steps" rule for a full topic).
- Third predict: step 7.
- Surprising number: step 3's GK space-cost bar (the formula's bound vs. the sketch's own real tuple count).
- Takeaways: steps 2, 5, 6, 8, 9 (five).
- Recap: step 9, handing off to topic 103 using the chapter's own exact handoff text.

## Post-notes headings plan
- Outcomes
- Into the internals (GK's merge/compress rule in detail; KLL's exact compactor capacities k_h)
- In the lab (examples.py's measured numbers: GK tuple count vs bound, KLL space vs GK space at the same ε/δ/n, DDSketch's relative error measured on the tail, t-digest's measured accuracy despite no proof)
- In production (a real system using one of these — Presto/Trino's or ClickHouse's or Datadog's quantile sketch; to research and verify at build time)
- At the frontier (named only: Cormode & Veselý 2020's optimality proof for GK; relative-error variants of KLL-style sketches, e.g. the "Relative Error Streaming Quantiles" line of work found during research)
- Where this goes next (topic 103's handoff, quoted verbatim)

## Examples to execute (examples.py)
1. A real GK sketch implementation: insert a seeded stream, compute the tuple count, compare to the O(ε⁻¹ log(εn)) formula's bound.
2. A real KLL sketch implementation (or a faithful simulation of the compactor cascade): compute its space usage on the same stream/ε, compare to GK's.
3. DDSketch: insert the chapter's latency-style stream (log-normal or Pareto-tailed, to have a real heavy tail), query p50 and p99.9, measure the *relative* error at each against the true values.
4. t-digest: a simple centroid-merging implementation with a scale function (k1), measure its accuracy at p50 and p99.9 on the same stream, compare honestly to DDSketch's.
5. A merge demonstration: build two sketches of each kind from two halves of the stream, merge them, and compare the merged result's accuracy to a single sketch over the whole stream (showing DDSketch's merge is exact where t-digest's loses a little ordering).

## Bridge
Word for word, topic 101's handoff (already in `registry.ts`): "HyperLogLog answers 'how many distinct' from a bit pattern, in a few kilobytes, for any cardinality from ten to ten billion. The chapter's last counting-style question is not a count at all but a position: not how many, and not how often, but which value sits at a given rank — the median, the p99 — in a stream whose size you cannot hold, where an approximate count sketch's εN-style bound turns out to be exactly the wrong promise at the tail. Quantile sketches: GK, KLL, t-digest, DDSketch, next."

## Handoff
Word for word, from `CHAPTER.md`: "Every sketch so far has summarized *one* stream's own values — a count, a cardinality, a rank. The chapter's last topic asks a different kind of question about *pairs*: not what does this stream look like, but how similar are these two sets or vectors, without ever materializing either one in full to compare them. MinHash, SimHash and LSH, next."

## Concept ledger
- **Introduces:** `quantile-sketches`, `rank-error-guarantee`, `relative-value-error-guarantee`, `gk-summary`, `kll-compactor`, `t-digest-centroid`, `ddsketch-log-bucket`.
- **Uses:** `streaming-model`, `streaming-lower-bound`, `pairwise-independent-hashing` (98, KLL's randomized compaction step only); `mergeable-summary` (99).
- **Declared:** none.

## Claims list (for fact-check)
1. GK's tuple invariant g_i + Δ_i ≤ εt gives the ε-approximate rank guarantee (2024 Princeton paper's Claim 5, restating GK01).
2. GK's space bound O(ε⁻¹ log(εn)), shown optimal for deterministic comparison-based algorithms by Cormode & Veselý 2020.
3. KLL's compactor: halves its buffer by randomly dropping every other element, cascading through ≤⌈log(n/k)⌉ levels.
4. KLL's headline bound O((1/ε)·log log(1/δ)) space with a matching lower bound (provably optimal).
5. The top log log(1/δ) compactors need full capacity; the rest can shrink — the specific mechanism behind KLL's optimal bound.
6. DDSketch's motivation: an absolute εn bound is a useless promise at a sparse tail quantile.
7. DDSketch's bucket formula γ=(1+α)/(1−α), index i=⌈log_γ(x)⌉, and Lemma 2's α-accuracy guarantee.
8. DDSketch's merge rule: sum same-index buckets across sketches built with the same γ.
9. t-digest's centroid representation and scale-function size limit, denser near the median.
10. t-digest's own paper states merging digests only weakly preserves ordering, making rigorous error bounds difficult — no proven worst-case bound, unlike the other three.
11. t-digest's real production adoption (Netflix, Microsoft, Apache Mahout, Lucene, Elasticsearch) despite the lack of a proof.
12. Mergeability compared: GK "one-way" mergeable (per DDSketch's characterization); KLL merges level-by-level; DDSketch's bucket-sum merge is exact and simplest; t-digest's merge only weakly preserves ordering.

## Final step titles (locked by coverage.json; reel.tsx must use these exactly)

1. "An absolute εn-rank error bound protects the median within εn positions. Does that same bound protect the p99.9 the same way?"
2. "GK's invariant g+Δ≤εt at every kept tuple is what makes any rank query's error provably bounded by εn."
3. "GK's O(ε⁻¹ log(εn)) space bound is a real number of tuples — and the sketch's own measured count sits comfortably under it."
4. "GK is deterministic and optimal among deterministic comparison-based algorithms. Can a randomized sketch use asymptotically less space for the same guarantee?"
5. "KLL's compactor cascade — mostly shrinking capacity, full capacity only at the top log log(1/δ) levels — provably hits the optimal bound."
6. "DDSketch buckets by a fixed relative factor, so its tail error stays the same relative size as at the median."
7. "t-digest has no proven worst-case error bound — GK, KLL and DDSketch all do. Does that mean t-digest shouldn't be used in production?"
8. "DDSketch and KLL merge cleanly; GK is only one-way mergeable, and t-digest's merge only weakly preserves ordering."
9. "Rank-error and relative-value-error are different promises for different tails; the chapter's last question compares two streams, not one."
