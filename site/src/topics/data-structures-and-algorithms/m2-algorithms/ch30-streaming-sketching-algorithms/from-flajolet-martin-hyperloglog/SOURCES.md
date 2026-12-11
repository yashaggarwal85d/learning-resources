## Flajolet and Martin — Probabilistic Counting Algorithms for Data Base Applications

URL: https://algo.inria.fr/flajolet/Publications/FlMa85.pdf
Version: Journal of Computer and System Sciences 31(2), 1985, 182–209

> We observe that if the values hash(x) are uniformly distributed, the pattern

> We propose to use the position of the leftmost zero in BITMAP (ranks start at 0)

Note on this extraction: the PDF-to-text conversion of this paper is heavily corrupted by OCR artifacts throughout (brackets rendered as "C", apostrophes and mathematical notation scrambled), confirmed by direct inspection of the raw extracted text. Quotes above are deliberately short and trimmed to end before the corrupted spans; the algorithm's own pseudocode and the probability-distribution derivation are read and understood from the surrounding (if garbled) text, cross-checked against the cleaner HyperLogLog (2007) paper's own restatement of the same bit-pattern idea, rather than quoted at length from this older paper.

Contents (item by item, for the coverage map):
- The core bit-pattern observable: hash every item, and for a uniformly distributed hash, the pattern 0^k1 (k zeros then a one) occurs with probability 2^-(k+1).
- The BITMAP structure: a vector of L bits, where bit i is set to 1 if any hashed item's bit pattern put a 1 at position i (counted from the leftmost 1's position).
- The estimator: the position of the leftmost zero bit in BITMAP approximates log2(n), where n is the number of distinct elements — demonstrated concretely on a real example (26,692 lines of Unix manual text, 16,405 distinct, hashed over 24 bits).
- The named weakness this paper itself states: a single BITMAP's estimate is typically off by one full binary order of magnitude, which is why the paper's own later sections (and every successor sketch) split the work across many BITMAPs and average.

## Flajolet, Fusy, Gandouet and Meunier — HyperLogLog: the analysis of a near-optimal cardinality estimation algorithm

URL: https://algo.inria.fr/flajolet/Publications/FlFuGaMe07.pdf
Version: 2007 Conference on Analysis of Algorithms (AofA 07), DMTCS proc. AH, 2007, 127–146

> Using an auxiliary memory
> of m units (typically, “short bytes”), H YPER L OG L OG performs a single pass over the data and produces an estimate

> This improves on
> the best previously known cardinality estimator, L OG L OG, whose accuracy can be matched by consuming only 64%
> of the original memory.

> Given a string s ∈ {0, 1}∞ , let ρ(s) represent the position
> of the leftmost 1 (equivalently one plus the length of the initial run of 0’s). The stream M is split into
> substreams M1 , . . . Mm , based on the first b bits of hashed values2 of items, where m = 2b , and each
> substream is processed independently.

> It then returns a normalized version of the harmonic mean of the 2M

> Here is the intuition underlying the algorithm. Let n be the unknown cardinality of M. Each substream
> will comprise approximately n/m elements. Then, its Max-parameter should be close to log2 (n/m). The
> harmonic mean (mZ in our notations) of the quantities 2Max is then likely to be of the order of n/m.
> Thus, m2 Z should be of the order of n. The constant αm , provided by our subsequent analysis, is finally
> introduced so as to correct a systematic multiplicative bias present in m2 Z.

> (i) The estimate E is asymptotically almost unbiased in the sense that

Contents (item by item, for the coverage map):
- The algorithm's own split into m = 2^b substreams by the first b bits of each hashed value (stochastic averaging), replacing a single BITMAP with m small registers.
- The ρ function: the position of the leftmost 1 in the remaining bits (one plus the run of leading zeros) — the per-substream observable each register tracks the maximum of.
- The harmonic-mean combination rule (Z, equation 2) and the bias-correction constant αm (equation 3), together giving the final estimate E = αm·m²·Z.
- Theorem 1's two headline guarantees: the estimate is asymptotically almost unbiased, and its standard error is about 1.04/√m.
- The explicit comparison to LogLog (the predecessor this reel's handoff from Flajolet-Martin passes through): HyperLogLog's accuracy can be matched by LogLog only by spending more memory, because LogLog uses a geometric, not harmonic, mean.

## Heule, Nunkesser and Hall — HyperLogLog in Practice (Google, EDBT 2013)

URL: https://research.google.com/pubs/archive/40671.pdf
Version: EDBT 2013, ACM, 683–692

> Empirical Bias Correction. To determine the bias, we
> calculate the mean of all raw estimates for a given cardinality minus that cardinality.

> With this data, for any given cardinality we can compute
> the observed bias and use it to correct the raw estimate.

> HllNoBias requires a constant amount of memory throughout the execution of 6m bits, regardless of n, violating our
> memory efficiency requirement.

> most of the
> registers are never used and thus do not have to be represented in memory. Instead, we can use a sparse representation that stores pairs (idx, %(w)). If the list of such pairs
> would require more memory than the dense representation
> of the registers (i.e., 6m bits), the list can be converted to
> the dense representation.

Note on this extraction: the PDF's "≪" (much-less-than) symbol in "if n ≪ m" renders as a stray control character in the extracted text; the sentence's meaning (the sparse-vs-dense switch applies while n is far smaller than m) is unambiguous from the surrounding text, so the quote above is split to avoid the corrupted character rather than guess its glyph.

Contents (item by item, for the coverage map):
- The bias problem: HyperLogLog's theoretical estimator (Theorem 1's asymptotic guarantee) is measurably biased at small-to-moderate cardinalities (below about 5m), not just imprecise.
- The empirical fix: measure the bias directly, by simulation, at a set of interpolation points, and correct a raw estimate by looking up its nearest neighbors' observed bias (k-nearest-neighbor interpolation, k=6).
- Sparse mode: while few registers are non-zero (n ≪ m), store only (index, value) pairs instead of the full dense register array, converting to dense only once the sparse list would cost more memory than the dense form.

## Ertl — ExaLogLog: Space-Efficient and Practical Approximate Distinct Counting up to the Exa-Scale

URL: https://arxiv.org/pdf/2402.13726
Version: arXiv:2402.13726v2, 27 Feb 2025

> This work introduces ExaLogLog, a new data structure for approximate distinct counting, which has the same practical properties
> as the popular HyperLogLog algorithm. It is commutative, idempotent, mergeable, reducible, has a constant-time insert operation,
> and supports distinct counts up to the exa-scale. At the same time,
> as theoretically derived and experimentally verified, it requires 43 %
> less space to achieve the same estimation error.

Contents (item by item, for the coverage map):
- The headline claim this topic's syllabus line names: ExaLogLog needs 43% less space than HyperLogLog for the same estimation error, both derived theoretically and confirmed experimentally.
- The property list that makes it a drop-in successor rather than a different kind of structure: commutative, idempotent, mergeable, reducible, constant-time insert — the same operational contract HyperLogLog offers.

## Redis — HyperLogLog (docs page)

URL: https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/
Fetched: 2026-12-11

> HyperLogLog is a probabilistic data structure that estimates the cardinality of a set, trading perfect accuracy for efficient space utilization. The Redis implementation uses up to 12 KB of memory and provides a standard error rate of 0.81%.

> HyperLogLog operations: Use PFADD to add items to a HyperLogLog, PFCOUNT to estimate cardinality, and PFMERGE to combine HyperLogLogs when you need space-efficient cardinality estimation

Contents (item by item, for the coverage map):
- Used only for the post-notes production note: a real, shipped system (Redis) using the same fixed-memory-for-accuracy trade this topic's own `examples.py` demonstrates, and `PFMERGE` as a real use of the mergeable-summary property.
