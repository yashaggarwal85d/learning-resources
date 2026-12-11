## Cormode — Count-Min Sketch (Encyclopedia of Algorithms entry)

URL: https://www.cs.ox.ac.uk/people/graham.cormode/pubs/papers/cmencyc.pdf
Version: Encyclopedia of Algorithms (2nd ed.), 2016 entry, by the sketch's own co-inventor; summarizes and cites the original 2003/2005 Cormode–Muthukrishnan paper ("An Improved Data Stream Summary: The Count-Min Sketch and its Applications," Journal of Algorithms 55(1), 2005) throughout, which could not be fetched directly (its DIMACS host returns HTTP 404 at research time).

> The CM sketch is simply an array of counters of width w and depth d, CM [1, 1] . . . CM [d, w]. Each entry of the array is
> initially zero. Additionally, d hash functions

> are chosen uniformly at random from a pairwise-independent family.

> When an update (it , ct ) arrives, ct is added to one count in each row of the Count-Min sketch; the counter is determined by
> hj . Formally, given (it , ct ), the following modifications are performed:
> ∀1 ≤ j ≤ d : CM [j, hj (it )] ← CM [j, hj (it )] + ct

> A point query is to estimate the value of an entry in the vector ai . The point query procedure is similar
> to updates: given a query point i, an estimate is found as âi = min1≤j≤d CM [j, hj (i)].

> Theorem 1 (Theorem 1 from [5]). If w = d eε e and d = dln 1δ e, the estimate âi has the following guarantees: ai ≤ âi ; and,
> with probability at least 1 − δ,
> âi ≤ ai + εkak1 .

> Because of this linearity, CM sketches can be scaled, added and subtracted, to produce
> summaries of the corresponding scaled and combined vectors.

> If only positive updates arrive, then an alternate update methodology may be applied, known
> as conservative update (due to Estan and Varghese [8]). For an update (i, c), âi is computed, and the counts are modified

> Note however that deletions or negative updates can no longer be
> processed, and the additional processing that must be performed for each update could effectively halve the throughput.

Contents (item by item, for the coverage map):
- The array-of-counters structure (width w, depth d) and the d pairwise-independent hash functions, one per row.
- The update rule: on (item, count), add the count to one cell per row, chosen by that row's hash function.
- The point-query rule: the minimum of the d cells an item hashes to, giving one-sided error (never an under-estimate).
- Theorem 1: with w = ⌈e/ε⌉ and d = ⌈ln(1/δ)⌉, the estimate never under-shoots the truth, and over-shoots by at most ε‖a‖₁ with probability at least 1−δ.
- Linearity: because each cell is a linear projection of the input vector, sketches of separate streams can be added, subtracted and scaled — the property that lets Count-Min handle the turnstile model (negative updates) that Misra-Gries and SpaceSaving cannot.
- Conservative update (crediting Estan and Varghese): an alternate, insertion-only update rule that only raises a cell as much as the point-query estimate requires, improving accuracy at the cost of losing the ability to handle deletions.

## Charikar, Chen and Farach-Colton — Finding Frequent Items in Data Streams (the Count Sketch paper)

URL: https://odin.cse.buffalo.edu/teaching/cse-350/2024sp/papers/frequent.pdf
Version: ICALP 2002 / Theoretical Computer Science 312(1), 2004, pp. 3–15

> Ai [q] be the set of elements that hash onto the same bucket in the ith row as
> q does

> Lemma 1. The variance of hi [q]si [q] is bounded by vi [q].

> Estimate(C, q): return mediani {hi [q] · si [q]}.

> Why do we take the median instead of the mean? The answer is that even

> mean is very sensitive to outliers, while the median is suﬃciently robust, as we

Contents (item by item, for the coverage map):
- The Count Sketch structure: each row has both a hash function (which bucket) and an independent random sign function si (whether to add or subtract the count), unlike Count-Min's add-only rows.
- The point-query estimator: the median, not the minimum, across the d rows' signed estimates.
- Lemma 1 / Lemma 2: the variance of a single row's estimate for item q is bounded by the sum of squares of the true counts of every other item colliding into q's bucket — an ℓ₂ (sum-of-squares), not ℓ₁ (sum-of-absolute-values), quantity, which is why Count Sketch's guarantee is stated in terms of the tail's ℓ₂ norm rather than Count-Min's ℓ₁ norm.
- The reason for the median over the mean: a single bad row (one large colliding item) can throw off the mean arbitrarily, but can only out-vote the median if more than half the rows are bad, which the row count is chosen to make unlikely.

## Estan and Varghese — New Directions in Traffic Measurement and Accounting

URL: https://people.eecs.berkeley.edu/~sylvia/cs268-2014/papers/varghese-newdirs.pdf
Version: SIGCOMM 2002 (expanded as ACM TOCS 21(3), 2003, "Focusing on the Elephants, Ignoring the Mice")

> Conservative update reduces the number of false positives
> of multistage filters by two subtle changes to the rules for
> updating counters. In essence, we endeavour to increment
> counters as little as possible (thereby reducing false positives
> by preventing small flows from passing the filter) while still
> avoiding false negatives

> We update the smallest of the counters normally (by adding
> the size of the packet). However, the other counters are
> set to the maximum of their old value and the new value of
> the smallest counter. Since the amount of traffic sent by the
> current flow is at most the new value of the smallest counter,
> this change cannot introduce a false negative for the flow the
> packet belongs to. Since we never decrement counters, other
> large flows that might hash to the same counters are not
> prevented from passing the filter.

Contents (item by item, for the coverage map):
- The original conservative-update rule, in a multistage-filter (not yet Count-Min) setting: update the row that currently gives the smallest count normally, and raise every other row's counter only up to the new estimate, never higher — never lower, so no false negative is introduced.
- The reasoning for why this cannot under-count the true answer: the new estimate is itself a valid upper bound on the flow's traffic, so capping other rows at that value cannot hide a flow that truly exceeds it.

## Redis — Count-min sketch (RedisBloom / Redis Stack docs)

URL: https://redis.io/docs/latest/develop/data-types/probabilistic/count-min-sketch/
Version: docs page, fetched 2026-12-11

> It is very important to know that the results coming from a Count-Min sketch lower than a certain threshold (determined by the error_rate) should be ignored and often even approximated to zero. So Count-Min sketch is indeed a data-structure for counting frequencies of elements in a stream, but it's only useful for higher counts.

> Assume you select an error rate of 0.1% (0.001) with a certainty of 99.8% (0.998). This means you have an error probability of 0.2% (0.002). Your sketch strives to keep the error within 0.1% of the total count of all elements you've added.

Contents (item by item, for the coverage map):
- Confirms a real, production, Redis-shipped structure (CMS, part of RedisBloom / Redis Stack) is explicitly a Count-Min sketch, parameterized the same way this topic's theorem is: an error rate (ε) and a certainty/probability (1−δ).
- States the same practical caveat the structure's theorem implies: a low-count estimate near the error floor is not trustworthy and should be treated as noise, not a precise frequency.
