# Sources: dsa.partitioned-hash-joins-grace

## Shapiro — Join Processing in Database Systems with Large Main Memories (ACM TODS, 1986)

URL: https://web.stanford.edu/class/cs345d-01/rl/shapiro.pdf
Fetched: 2026-12-11

> As outlined in [14], the GRACE hash-join algorithm executes as two phases. The first phase begins by partitioning R and S into corresponding subsets, such that R is partitioned into sets of approximately equal size. During the second phase of the GRACE algorithm the join is performed using a hardware sorter to execute a sort-merge algorithm on each pair of sets in the partition.

> Hybrid hash combines the features of the two preceding algorithms, doing both partitioning and hashing on the first pass over both relations.

> This algorithm works very well when there is little memory available, because it avoids repeatedly scanning R and S, as is done in simple hash.

> In [14] this problem is called "bucket overflow." We use the term "partition overflow" because we want to distinguish between the subsets of the partitions of R and S, produced in the first phase of processing, and the buckets of the hash table of R tuples, produced in the second phase, even though both are really hash buckets.

> If one R partition on disk overflows, that partition can be reprocessed. It can be scanned and partitioned again, into two pieces, so that a hash table for each will fit in memory.

(Note on this extraction: this is a heavily OCR-corrupted scan — formula fragments such as cost terms and the step count "B" are garbled throughout (e.g. "F 1R 1" for a memory-fraction formula, "tits" for "fits" elsewhere in the text) and are not quoted here; the five passages above were checked individually against the raw extracted text and are clean, unbroken prose. [14] in the quotes above is Shapiro's own citation of Kitsuregawa, Tanaka & Moto-oka 1983 (below), confirming GRACE's origin and its "bucket overflow" terminology, which this topic calls "partition overflow" following Shapiro's own usage.)

Contents (item by item, for the coverage map):
- GRACE hash join's two-phase structure: partition both relations into roughly-equal-sized subsets, then join each corresponding pair of subsets (originally by hardware sort-merge; Shapiro's own version joins by hashing instead).
- Hybrid hash join: partitions on the same first pass that also builds an in-memory hash table for the first (resident) partition, avoiding one full write-and-read cycle for however much of the build relation fits in memory.
- Partition overflow (what this topic calls "skew handling" at the single-machine level): when one partition's hash table doesn't fit in memory after partitioning, it is scanned and partitioned again into two pieces that each fit — recursive re-partitioning, applied to whichever partition overflows, not the whole relation.

## Kitsuregawa, Tanaka & Moto-oka — Application of Hash to Data Base Machine and Its Architecture (New Generation Computing, 1983)

URL: https://doi.org/10.1007/BF03037022
Fetched: 2026-12-11 (paywalled — this is the publisher's record page, not a source of quotes; no open-access mirror located)

No freely reachable copy found at research time. Cited via Shapiro 1986 above (reference [14] in the quotes), which describes GRACE's two-phase design and terminology directly and explicitly attributes both to this paper — the standard way this paper is cited in topics built from a source that itself could not be fetched (confirmed as a real, correctly-attributed secondary route, not a substitute for having checked the original's claims independently). This topic does not attribute to Kitsuregawa et al. any claim beyond what Shapiro 1986 itself states and attributes to them.

## DeWitt, Naughton, Schneider & Seshadri — Practical Skew Handling in Parallel Joins (VLDB, 1992)

URL: https://www.vldb.org/conf/1992/P027.PDF
Fetched: 2026-12-11

> One complication arises with join processing via range partitioning in the presence of highly skewed data: for equal sized partitions, it might be necessary to map a single data value to multiple partitions.

> It is sufficient to send all tuples with the repeated attribute value from one relation to all sites to which that value is mapped, and to send each tuple with the repeated attribute value in the other relation to exactly one of the sites with repeated values. We call this technique subset-replicate.

> Since there little or no empirical evidence that extreme degrees of skew occur commonly in practice, it is suboptimal to penalize the normal case in order to benefit an extreme case.

Contents (item by item, for the coverage map):
- The exact limit of recursive/range re-partitioning for skew: a single join-key value repeated enough times cannot be split smaller by partitioning alone (every copy hashes or ranges to the same place), named here at the parallel (multi-processor) level but the identical argument applies to a single machine's recursive partitioning: a partition dominated by one key's rows doesn't get smaller no matter how many more times it is re-partitioned.
- Subset-replicate: the named real technique for this case — replicate the smaller (probe) side's matching tuples instead of trying to shrink the oversized partition.
- The paper's own stated design principle: a skew-handling mechanism must not degrade the common, non-skewed case — directly relevant to this topic's claim that recursive partitioning is the first-line answer (cheap, no-op when there's no skew) and subset-replicate/fallback is reserved for the case it provably cannot fix.

Last verified: 2026-12-11. Expert sign-off: pending.
