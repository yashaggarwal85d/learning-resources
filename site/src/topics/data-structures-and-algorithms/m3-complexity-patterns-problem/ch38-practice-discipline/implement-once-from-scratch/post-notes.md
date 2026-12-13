<section data-section="outcomes">

## Outcomes

By the end of this reel you can build a hash map with resizing from a stated contract and invariant, with no debugging cut shown, and explain the amortised cost of its resize step; benchmark a from-scratch structure against its closest standard-library counterpart on a stated input scale and read the ratio honestly, as the minimum of repeated runs; and name, for at least three of the six structures built this topic, the specific engineering reason — cited to the library's own source or documentation — that the library is faster, or, in one case, slower.

</section>

<section data-section="internals">

## Into the internals

CPython's `dict` resolves collisions by a pseudo-random probe sequence seeded from the full hash value (the "perturb" recurrence in `dictobject.c`), not a fixed linear or quadratic step, because a fixed step clusters badly under certain key-arrival patterns the source itself calls out; the recurrence's own comment admits that for a very long probe chain the perturb term eventually settles to zero and the probe degenerates toward its base recurrence, a case the source calls "very rarely reached." `functools.lru_cache`'s C implementation (`Modules/_functoolsmodule.c`) is confirmed, at the source level, to be a dict paired with doubly-linked list entries — the one structure in this topic's six where the standard library's internal design and the from-scratch build are provably the same shape, not merely similar in behaviour. The amortised-cost bound on total resizing work — O(n) total rehashing across n inserts, even though any single resize costs O(current size) — is Chapter 1 and Chapter 3's own established result for this exact structure, restated here as the reason a benchmark must run over many operations rather than one.

</section>

<section data-section="lab">

## In the lab

`examples.py` builds and correctness-checks all six structures (each against a reference implementation, the standard library, or a brute-force oracle) before timing anything, then benchmarks each with a minimum-of-5-repeated-runs harness (`timeit`'s own documented reasoning: report the minimum, not the mean, since higher values are usually interference). Measured on Python 3.13.18, and pinned as a bounds-checked reference since wall-clock timing varies run to run: the hash map is 17.0x slower than `dict` (10 resizes, 5,461 of 20,000 inserted keys rehashed in a correctness run); the heap is 6.0x slower than `heapq`; the LRU cache is 1.6x slower than `functools.lru_cache`, the narrowest gap among the genuine stdlib-wins comparisons, exactly matching the structural prediction that the one like-for-like comparison should be the closest; quickselect is 1.7x slower than `sorted(...)[k]`; Dijkstra's full relaxation loop is 2.5x the time of an equivalent count of raw `heapq` operations, isolating the loop's own overhead; and the from-scratch B-tree is **0.6x the time** of `bisect`'s sorted list on a combined insert-and-range-query workload — faster, not slower — because `bisect.insort`'s fast, C-level O(n) shift still costs O(n) on every single insert, compounding to O(n²) across thousands of inserts, while the B-tree's O(log n) insert compounds to O(n log n).

</section>

<section data-section="production">

## In production

A language's decision not to ship a given structure in its standard library is itself an engineering choice with real consequences: Python ships no ordered-map or B-tree structure, which is why production Python code that needs one reaches for a third-party package (`sortedcontainers` is the commonly cited example) or a database. This topic measures the gap a missing structure leaves rather than asserting any specific production system's choice, since no claim about a named system's internal structure selection could be verified from a primary source within this topic's own scope.

</section>

<section data-section="frontier">

## At the frontier

SIMD-accelerated hashing and vectorized probing push the "library engineering margin" this topic measures even further for production hash tables (several modern hash-table designs, such as Google's Swiss tables, process multiple probe slots per instruction using SIMD comparisons) — named here as the next layer of the same gap this topic measured, not built, since it needs hardware intrinsics outside this course's Python examples. Rust and C++'s own standard-library structures are a different comparison point entirely, named once: Rust Systems Engineering builds several of these same structures again from scratch, in a systems language with no garbage collector to hide behind.

</section>

<section data-section="next">

## Where this goes next

Six structures, built once and benchmarked, all pass their own asserts. That is not the same as being right. An implementation can pass every test its author thought to write and still fail on the one input nobody tried, and the cheapest way to find that input before a user does is to argue correctness on paper, before running anything: a loop invariant, a reason the loop ends, and a list of the edge cases that would break it if the argument is wrong. Correctness arguments and edge cases, next.

</section>
