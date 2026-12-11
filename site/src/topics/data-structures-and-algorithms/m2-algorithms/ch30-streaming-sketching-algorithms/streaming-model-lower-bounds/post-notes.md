<section data-section="outcomes">

## Outcomes

By the end of this reel you can classify a streaming problem as cash-register or turnstile, reproduce the communication-complexity reduction that turns a streaming algorithm into a one-way protocol for Disjointness, and state — and derive by the same technique — why exact distinct counting and exact heavy-hitter detection both need Ω(n) memory bits.

</section>

<section data-section="internals">

## Into the internals

The reduction rests on a formal framework from communication complexity, introduced by Yao: the ε-error probabilistic communication complexity Cε(f) of a Boolean function f(x, y), where two unbounded-computation parties each hold half the input and exchange messages, allowed to err on a worst-case input with probability at most ε. Yao, and later Babai, Frankl and Simon, showed Cε(f) can be lower-bounded by the related *distributional* complexity Dε(f | µ) under a fixed input distribution µ, via Cε(f) ≥ ½Dε²(f | µ) — the AMS paper cites this chain explicitly rather than re-deriving it, and so does this topic. The Ω(n) bound on the Disjointness function DISn itself traces to Kalyanasundaram and Schnitger (1987/1992); Razborov later gave an explicit distribution achieving the same bound via the distributional route. This topic cites the result rather than re-proving it — it is an imported building block, exactly as the AMS paper treats it.

Every sketch later in this chapter hashes items, and every one of their error proofs needs the hash function to behave like a genuinely random function over the range that proof uses — not just *a* function (Chapter 3's `hash-function` promises only that). This chapter calls that assumption **pairwise-independent hashing**: a family of hash functions where, for any two distinct items, the pair of hash values behaves as if drawn independently and uniformly at random. It is stated here, once, because it is the one assumption every later topic in this chapter leans on without re-teaching it, and because no earlier live topic in the course covers hash-family independence as a subject of its own.

</section>

<section data-section="lab">

## In the lab

This topic has no running system to fail-inject — its "lab" is the two worked reductions themselves, both executed exactly in `examples.py`: the 2²⁰ = 1,048,576-subset pigeonhole count with its 20-bit floor, and a brute-force check, over every pair of subsets of a 6-item universe, that the disjoint-vs-one-overlap exact distinct-count gap is always exactly 1 (1,266 pairs checked, all consistent). Try it yourself: change the universe size in `all_pairs_decide_disjointness` and confirm the gap stays exactly 1 regardless of universe size — it is a property of the two cases being compared, not of how big the universe is.

</section>

<section data-section="production">

## In production

No production database or search engine ships an *exact* distinct-count or exact heavy-hitter structure at scale — this lower bound is the reason, not an engineering oversight. Real systems expose approximate variants instead: for example, SQL databases commonly offer an approximate `COUNT(DISTINCT ...)` mode (built on a cardinality sketch, Chapter 30's own topic 101) precisely because an exact one-pass answer at this scale is provably impossible in sublinear memory. The chapter's next five topics are, collectively, what a production system actually ships instead of the impossible exact answer.

</section>

<section data-section="frontier">

## At the frontier

Communication complexity keeps producing new streaming lower bounds outside this chapter's scope: graph-streaming problems (connectivity, matching) have their own communication-complexity lower bounds, as do streaming algorithms for linear algebra (matrix sketching) and for distributed and multi-pass models more general than the one this topic covers. None of this is built here; it is named so a reader knows the technique in this reel is a doorway, not a dead end.

</section>

<section data-section="questions">

## Questions worth sitting with

- The reduction in this reel only ever needs *one-way* communication. Why does that make the resulting lower bound *stronger*, not weaker, than one that needed back-and-forth communication?
- Step 8's derivation reused step 5's machinery for a different target function (exact F0 instead of approximate F∞). What made that reuse valid, and what would have to be checked before reusing it for a third function?
- The chapter's later sketches all accept some error ε in exchange for sublinear space. Does this topic's lower bound say anything about *how small* ε can be made for a given space budget, or only that ε = 0 is impossible?

</section>

<section data-section="next">

## Where this goes next

Every topic from here forward in this chapter makes the same trade this topic just proved is unavoidable: give up exactness for a stated, bounded error, in exchange for staying far below the Ω(n) wall. Heavy hitters: Misra–Gries and SpaceSaving is the simplest version of that trade — no hashing, no randomness, just a small fixed table of counters with a provable deterministic error bound.

</section>
