# Outline: From Flajolet–Martin to HyperLogLog (`dsa.from-flajolet-martin-hyperloglog`)

## Outcomes
1. Explain why the position of a hashed value's first 1-bit (equivalently, its run of leading zeros) reveals a rough estimate of distinct count.
2. State what LogLog's bucketing buys (variance cut by splitting the work across m registers) and what HyperLogLog's harmonic mean buys on top of that (resistance to any one bucket's outlier).
3. Name HLL++'s two practical fixes (empirical bias correction, sparse mode) and ExaLogLog as the current frontier, without building either past the plan.

## Engagement arc
- Hook: step 1, predict (can one hashed bit pattern reveal roughly how many distinct items there were?).
- Predicts: step 1, step 4 (why harmonic mean, not arithmetic, across the buckets), step 6 (is the harmonic-mean estimator unbiased at small cardinalities too?).
- Surprising number: step 5's measured gap (the 1.04/√m bound vs. the measured error on the running stream).
- Takeaways: steps 2, 3, 7, 8, 9 (five).
- Recap: step 9 (handoff to quantile sketches).

## Steps

### 1. Could a single hashed bit pattern reveal roughly how many distinct items there were? (hook, predict)
- **fig:** `DistinctHook`
- **Visual:** a stream of distinct items hashing to bit strings; one string's leading zeros counted and highlighted.
- **Predict:** "Does the length of a hashed value's run of leading zeros tell you anything about how many distinct items have been seen?" Options: no, it's pure noise; yes, longer runs become more likely as more distinct items are hashed; only if the items are sorted first. **Answer:** yes — the longer the run of leading zeros you've seen anywhere, the more distinct hash values you must have tried, in expectation, because a long run is exponentially rare for any one hash.
- **Narrator's line of thought:** sets up the probability argument (a k-zero run has probability 2^-(k+1)) before naming Flajolet and Martin.

### 2. Flajolet–Martin's bitmap: the position of the leftmost zero estimates log₂(n)
- **fig:** `BitmapEstimate`
- **Visual:** a growing bitmap, bits flipping on as hashed values arrive, the leftmost-still-zero position tracked.
- **Takeaway:** "A single bitmap's leftmost-zero position estimates log₂ of the distinct count, but is typically off by a full binary order of magnitude." (19 words)
- **Sources:** Flajolet–Martin 1985, the BITMAP construction and its own named weakness.

### 3. LogLog: split into many small buckets, cut the variance by averaging
- **fig:** `LogLogBucketing`
- **Visual:** the stream split by its first bits into m buckets, each keeping its own leading-zero-run maximum; the m estimates averaged.
- **Takeaway:** "Splitting the work across m buckets and averaging their estimates cuts the error, roughly, by a factor of root m." (19 words)
- **Sources:** HyperLogLog (2007) paper's own description of the stochastic-averaging technique it inherits and improves on.
- **Narrator's line of thought (fact-check correction):** names the convention change directly — BITMAP (step 2) tracked the leftmost *zero* in a bitmap of independently-set bits; from here on each bucket instead counts the run of leading zeros (equivalently, one plus the position of the leftmost 1) of the hash itself, ρ(s). Same idea — "how rare is this hash" — in a different, more hashing-friendly form; the reel says so instead of letting the two conventions silently swap.

### 4. Why harmonic, not arithmetic, mean? (predict)
- **fig:** `HarmonicVsArithmetic`
- **Visual:** m bucket estimates, one of them an outlier (a very large maximum); an arithmetic-mean marker dragged far by it, a harmonic-mean marker barely moved.
- **Predict:** "If you averaged the m buckets' maximums arithmetically instead of harmonically, what would one unusually large bucket do to the final estimate?" Options: nothing, averages are robust either way; it could drag the arithmetic mean far off, while the harmonic mean resists it; it would only affect the bucket it's in. **Answer:** one outlier bucket can drag an arithmetic mean of 2^max values arbitrarily far (because 2^max grows exponentially in the outlier), while the harmonic mean of those same values is dominated by the small values and barely moves — exactly the property HyperLogLog's own paper credits for the switch.
- **Narrator's line of thought:** connects the exponential blow-up (2^max, not max itself) to why an arithmetic mean is the wrong tool here, specifically.

### 5. The bound, measured
- **fig:** `HLLBoundMeasured`
- **Visual:** a standard-error bound bar beside a shorter measured-error bar on the chapter's running stream.
- **Narrator's line of thought:** the surprising number — the bound is a real, derived guarantee, but a real run's error is often smaller, exactly like topics 99 and 100's own worst-case-vs-measured steps.
- **Fact-check correction:** 1.04/√m is Theorem 1's limiting constant as m → ∞, not an exact value at every m (the paper's own table gives larger constants at small m — e.g. β₁₆ ≈ 1.106). The bar shown must use the bound's actual constant at the m used in `examples.py`, computed from the paper's formula, never a hard-coded 1.04.

### 6. Does the harmonic-mean estimator stay unbiased at small cardinalities too? (predict)
- **fig:** `SmallCardinalityBias`
- **Visual:** the estimate-vs-true-cardinality curve, flat and unbiased at large n, visibly sagging below the diagonal at small n.
- **Predict:** "HyperLogLog's theorem says the estimator is asymptotically almost unbiased. Does that guarantee hold just as well when the true count is small, say a few times m?" Options: yes, the guarantee doesn't depend on cardinality; no, the raw estimator is measurably biased low at small cardinalities, which the asymptotic theorem doesn't rule out; no, it's biased high instead. **Answer:** no — the raw estimator is measurably biased low below roughly 5m, which an *asymptotic* unbiasedness theorem (true as n → ∞) says nothing about for small, finite n; this is exactly the gap Google's engineers found and fixed empirically, not a contradiction of the 2007 paper's proof.

### 7. HLL++'s fix: measure the bias, then look it up
- **fig:** `EmpiricalBiasCorrection`
- **Visual:** a scatter of raw estimates at each small cardinality, their average bias plotted as a curve; a new raw estimate's nearest neighbors on that curve used to correct it.
- **Takeaway:** "HLL++ doesn't re-derive the bias analytically — it measures it by simulation and corrects a new estimate by looking up its nearest neighbors." (19 words)
- **Sources:** Heule, Nunkesser and Hall (HLL++), the empirical bias correction and k-nearest-neighbor interpolation.

### 8. Sparse mode: don't allocate what you don't need yet
- **fig:** `SparseMode`
- **Visual:** the full m-register array, mostly empty, beside a short list of just the (index, value) pairs that are actually non-zero.
- **Takeaway:** "While most registers are still zero, HLL++ stores only the few that aren't, switching to the full array once that's cheaper." (19 words)
- **Sources:** HLL++, the sparse representation and its switch-to-dense threshold.

### 9. A frontier, and a different kind of question next (recap)
- **fig:** `ExaLogLogFrontierNext`
- **Visual:** HyperLogLog's register array beside a named pointer "ExaLogLog: 43% less space," and a question mark over "which value is at this rank?"
- **Takeaway:** "HyperLogLog answers how many distinct items there are; the chapter's last question is not a count but a position in sorted order." (19 words)
- **Narrator's line of thought:** closes on the real handoff — the next topic's question (quantiles) is not a harder counting problem, it is a different kind of question entirely.

## Post-notes headings
- **Outcomes:** the three outcomes above.
- **Internals:** the register-count tradeoff (6-bit vs 4-bit registers, HLL++'s own discussion) and why m must be a power of two.
- **Lab:** `examples.py`'s own measurements — the 1.04/√m bound vs. measured error (step 5), and a direct demonstration of small-cardinality bias before and after empirical correction.
- **Production:** a real, current system that ships HyperLogLog (Redis's `PFCOUNT`/`PFADD` or a SQL database's approximate `COUNT(DISTINCT ...)`, verified at build time).
- **Frontier:** ExaLogLog's 43%-less-space claim, named and cited, not built.
- **Where this goes next:** quantile sketches — a different kind of question (which value, not how many).

## Examples to execute
- `examples.py`: implement the FM bitmap estimator (showing its named weakness directly), LogLog's bucketed-arithmetic-mean estimator, and HyperLogLog's bucketed-harmonic-mean estimator on the same seeded stream of distinct items; assert HyperLogLog's measured error sits inside its 1.04/√m bound; demonstrate harmonic mean's resistance to one outlier bucket versus arithmetic mean's sensitivity to it, on a small hand-built example; demonstrate the small-cardinality bias (raw estimate vs. true count, for n well below m) and a simple empirical correction that measurably reduces it.

## Bridge
Word for word, topic 100's handoff (already in `registry.ts` for `dsa.count-min-countsketch`): "Count-Min and CountSketch answer 'how often' for any item, with and without decrements, by hashing into counters. The next question is different in kind, not degree: not how often does an item occur, but how many distinct items occurred at all — and the trick that answers it does not count anything, it watches how unlikely a hash value's pattern of bits is. From Flajolet–Martin to HyperLogLog, next."

## Handoff
"HyperLogLog answers 'how many distinct' from a bit pattern, in a few kilobytes, for any cardinality from ten to ten billion. The chapter's last counting-style question is not a count at all but a position: not how many, and not how often, but which value sits at a given rank — the median, the p99 — in a stream whose size you cannot hold, where an approximate count sketch's εN-style bound turns out to be exactly the wrong promise at the tail. Quantile sketches: GK, KLL, t-digest, DDSketch, next."

## Concept ledger
- **Introduces:** `hyperloglog-distinct-counting`, `flajolet-martin-counting`, `loglog-bucketing`, `harmonic-mean-estimator`, `hll-bias-correction`, `hll-sparse-mode`.
- **Uses:** `pairwise-independent-hashing`, `streaming-model`, `streaming-lower-bound`.
- **Declared:** none.

## Claims list
1. The bit-pattern probability: pattern 0^k1 occurs with probability 2^-(k+1) for a uniform hash. (Flajolet-Martin 1985)
2. FM's BITMAP estimator: leftmost-zero position estimates log2(n); typically off by one binary order of magnitude. (Flajolet-Martin 1985)
3. LogLog's bucketing: split by first b bits into m=2^b buckets, each tracking its own leading-zero-run max. (HyperLogLog 2007, describing the predecessor)
4. HyperLogLog's harmonic-mean combination rule and bias-correction constant alpha_m. (HyperLogLog 2007, Equations 2-3)
5. Why harmonic mean resists an outlier bucket better than arithmetic mean of the same 2^max values. (Builder's own worked explanation, consistent with the paper's stated reasoning)
6. HyperLogLog's Theorem 1: asymptotically almost unbiased, standard error about 1.04/sqrt(m). (HyperLogLog 2007)
7. The real-world small-cardinality bias problem, below roughly 5m. (HLL++, Google 2013)
8. HLL++'s empirical bias correction via k-nearest-neighbor interpolation (k=6) on measured interpolation points. (HLL++)
9. HLL++'s sparse representation and its switch-to-dense rule. (HLL++)
10. ExaLogLog's 43%-less-space-at-equal-error claim, both theoretical and experimental. (Ertl 2025)

## Final step titles (locked by coverage.json; reel.tsx must use these exactly)

1. "Could the position of a hashed value's first 1-bit reveal how many distinct items a stream has seen?"
2. "A single bitmap's leftmost-zero position estimates log₂ of the distinct count, but is typically off by a full binary order of magnitude."
3. "Splitting the work across m buckets and averaging their estimates cuts the error, roughly, by a factor of root m."
4. "If you averaged the m buckets' maximums arithmetically instead of harmonically, what would one unusually large bucket do to the final estimate?"
5. "HyperLogLog's standard-error bound is a real, derived guarantee — and a real run's measured error is smaller than its own worst case."
6. "Does HyperLogLog's asymptotic unbiasedness guarantee hold at small cardinalities too?"
7. "HLL++ measures the raw estimator's bias by simulation once, then corrects any future estimate by k-nearest-neighbor interpolation on those measurements."
8. "While almost all registers are still zero, HLL++ stores only the few that aren't — switching to the full dense array only once that stops being cheaper."
9. "HyperLogLog counts how many distinct items a stream has seen, in kilobytes, for any count from ten to ten billion. Next: not how many, but which value sits at a given rank."
