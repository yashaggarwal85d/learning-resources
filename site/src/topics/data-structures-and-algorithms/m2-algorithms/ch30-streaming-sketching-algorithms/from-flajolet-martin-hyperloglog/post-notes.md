<section data-section="outcomes">

## Outcomes

By the end of this reel you can explain why the position of a hash's first 1-bit reveals a rough distinct count; state what LogLog's bucketing buys over a single bitmap and what HyperLogLog's harmonic mean buys on top of that; and name HLL++'s two practical fixes (empirical bias correction, sparse mode) and ExaLogLog as the current frontier.

</section>

<section data-section="internals">

## Into the internals

HyperLogLog's combination rule is `E = α_m · m² · Z`, where `Z` is the harmonic mean of `2^(register value)` across all m registers and `α_m` is a bias-correction constant (Flajolet, Fusy, Gandouet and Meunier 2007, Equations 2–3; `α_m ≈ 0.7213/(1 + 1.079/m)` for m ≥ 128). The harmonic mean is the whole reason the estimator survives one register being an outlier: a single register with a very large value contributes `2^(large value)` to an arithmetic mean, dragging it arbitrarily far, but contributes a near-zero *reciprocal* to a harmonic mean, so the harmonic mean stays dominated by the small values instead. Theorem 1's standard-error bound of `β_m/√m` converges to 1.04/√m only as m → ∞; at smaller m the true constant is larger (β₁₆ = 1.106, β₃₂ = 1.070, β₆₄ = 1.054, β₁₂₈ = 1.046) — this topic's examples use m = 256, where 1.04/√m is already a close approximation, but the reel never claims 1.04 is exact at every m.

</section>

<section data-section="lab">

## In the lab

`examples.py` runs a single shared Flajolet-Martin bitmap, LogLog's bucketed arithmetic-mean estimator, and HyperLogLog's bucketed harmonic-mean estimator on the same 50,000-item stream (m = 256 buckets for the latter two). The single bitmap estimates 169,451 — more than 3× the true count; LogLog's bucketed arithmetic mean estimates 84,253; HyperLogLog's bucketed harmonic mean estimates 47,609, a 4.78% relative error, inside its own derived 6.50% standard-error bound on this run. A hand-built outlier demo (eight buckets, one with an unusually large maximum) shows the mechanism directly: the arithmetic mean of the buckets' `2^max` values is 131,085, dragged there almost entirely by the one outlier, while the harmonic mean is 13.47 — barely moved. A separate simulation (300 trials per cardinality, m = 256) measures HyperLogLog's raw small-cardinality bias directly: it is worst at n = 10 (average raw estimate 178.7 above the true count) and still large at n = 30, where one test run's raw estimate of 199.7 is corrected to 92.9 by HLL++'s own k = 6 nearest-neighbor bias-table interpolation — a real, measured reduction in error (from 169.7 to 62.9), not merely an assumed one.

</section>

<section data-section="production">

## In production

Redis ships HyperLogLog natively (`PFADD`, `PFCOUNT`, `PFMERGE`): its own documentation states the implementation "uses up to 12 KB of memory and provides a standard error rate of 0.81%" — the same kind of fixed memory-for-accuracy trade this topic's own m = 256 example makes, just at Redis's own chosen register count. `PFMERGE` is exactly this topic's `mergeable-summary` property put to use: combining two HyperLogLogs' registers register-by-register (a max, not a sum) gives the HyperLogLog of the union, with no access to either original stream.

</section>

<section data-section="frontier">

## At the frontier

ExaLogLog (Ertl, EDBT 2025) keeps HyperLogLog's entire operational contract — commutative, idempotent, mergeable, reducible, constant-time insert — while needing 43% less space for the same estimation error, a figure the paper states as both theoretically derived and experimentally verified. It is named here as the chapter's pointer to current research, not built in full: the mechanism (register compression and a sharper estimator) is a refinement of the same leading-zero idea this topic covers end to end, not a different trick.

</section>

<section data-section="next">

## Where this goes next

HyperLogLog answers "how many distinct" from a bit pattern, in a few kilobytes, for any cardinality from ten to ten billion. The chapter's last counting-style question is not a count at all but a position: not how many, and not how often, but which value sits at a given rank — the median, the p99 — in a stream whose size you cannot hold, where an approximate count sketch's εN-style bound turns out to be exactly the wrong promise at the tail. Quantile sketches: GK, KLL, t-digest, DDSketch, next.

</section>
