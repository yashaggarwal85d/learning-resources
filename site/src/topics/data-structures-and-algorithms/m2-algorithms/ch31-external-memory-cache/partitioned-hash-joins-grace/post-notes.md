<section data-section="outcomes">

## Outcomes

By the end of this reel you can derive Grace hash join's worst-case I/O bound from the same block-transfer counting argument Chapter 1 used for external sorting, and compute it for a stated relation size, block size and memory budget; explain hybrid hash join's saving over plain Grace in measured block transfers; and recognize when recursive re-partitioning handles skew and when it provably cannot — and name the real fallback, subset-replicate.

</section>

<section data-section="internals">

## Into the internals

"GRACE" is itself a machine name: the Japanese fifth-generation computing project's database machine (Kitsuregawa, Tanaka & Moto-oka, 1983), whose original design joined partitioned relations with a hardware sort-merge unit. The algorithm taught today as "Grace hash join" is Shapiro's own 1986 re-description of that machine's partitioning strategy using ordinary hashing in place of the hardware sorter — the version in this topic, and in most textbooks, is already one step removed from the original hardware-specific design. A second distinction worth keeping precise: Shapiro's term "partition overflow" names a single-machine problem (one partition's hash table doesn't fit in the memory available on that one machine) fixed by recursive re-partitioning; DeWitt, Naughton, Schneider and Seshadri's 1992 paper studies a different, though related, problem — skew across a parallel join split over many machines, where range- or hash-partitioning sends a disproportionate share of rows to one machine regardless of how finely the data is split. The two problems share the same underlying cause (a dominant key value cannot be subdivided by any partitioning scheme) but are not the same algorithm; this topic borrows DeWitt et al.'s named fix, subset-replicate, because the same underlying limit applies at the single-machine level too.

</section>

<section data-section="lab">

## In the lab

`examples.py` runs the actual counting and simulation: at a 1,000,000,000-block relation, a memory budget of 1,000 blocks needs 2 partitioning passes, and merely doubling that budget to 2,000 blocks still needs 2 passes — only a much larger jump, to 1,000,000 blocks, drops the pass count to 1, confirming the bound is logarithmic in the data-to-memory ratio, not linear in memory size. At build and probe relations of 10,000 and 40,000 blocks with a 1,000-block resident partition, plain Grace costs 100,000 block transfers and hybrid costs 90,000 — exactly 10,000 saved, twice the resident partition's 10% share of each relation (one saved write, one saved read, for that share of both sides). A synthetic 1,200-row overflowing partition, re-partitioned once against a 700-row capacity, splits into two pieces of 581 and 619 rows that both fit. A synthetic partition with one dominant key holding 900 of 1,200 rows, re-partitioned six times with a fresh hash function at each level, never drops its largest sub-partition below 902 rows — the dominant key's own rows, confirmed by direct computation, not asserted. Subset-replicate on a small synthetic join (12 build rows and 5 probe rows sharing a dominant key, plus 3 and 2 non-dominant rows) produces exactly 62 result rows, matching a brute-force join on the same data row for row.

</section>

<section data-section="production">

## In production

Data Engineering's `de.memory-budgets-spilling-grace` topic is this topic's systems-level companion: it covers how a real query engine budgets memory for a hash join and decides when to spill a partition to disk, using the same Grace partitioning this topic derives the I/O bound for (cited, not duplicated here).

</section>

<section data-section="frontier">

## At the frontier

Radix-partitioned in-memory joins (Boncz, Manegold & Kersten, VLDB 1999) refine the same partitioning idea for the case where the whole join actually fits in memory but not in cache: multiple passes of radix clustering, sized to the cache and TLB rather than to RAM, turn a join that fits in memory but thrashes the cache into one that doesn't. Named here as the natural next refinement; not built, per this chapter's syllabus marking every other Chapter 31 clause `*(skipped)*`.

</section>

<section data-section="next">

## Where this goes next

A join can be cut into partitions that are independent of each other, so that each one is small enough to fit in memory. That independence is exactly what you would need to give the pieces to different cores, and it raises the question this chapter asks first: when pieces are independent, how much faster can p cores actually go, and what in the algorithm decides it? The work–span model, and the scheduler that meets it, next.

</section>
