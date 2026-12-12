<section data-section="outcomes">

## Outcomes

By the end of this reel you can estimate Jaccard similarity of two sets from k independent min-hash values and explain why the estimator is unbiased; explain the b-bit MinHash trade between estimator variance and storage; estimate cosine similarity of two vectors from the Hamming distance between their SimHash signatures and say why MinHash and SimHash answer different questions; and choose a banding scheme to turn an all-pairs comparison into a sublinear candidate-generation pass.

</section>

<section data-section="internals">

## Into the internals

A permutation family `F` is exactly min-wise independent when, for any fixed set `X` and any element `x` of it, a permutation drawn uniformly from `F` makes `x` the minimum of `X` with probability exactly `1/|X|` — every element equally likely, not just plausible. A real hash function stands in for a true random permutation in practice; what the analysis actually needs is that the hash behaves like a uniformly random function over the range the min-hash values are drawn from, the same pairwise-independent-hashing assumption this chapter states once (in the streaming-model topic) and reuses throughout. SimHash's exact collision probability, `Pr[h(u)=h(v)] = 1 − θ/π`, is not the same claim as `Pr[h(u)=h(v)] = cos θ`: the paper itself notes the two functions are only within a factor of 0.878 of each other, close enough to be a useful proxy for cosine similarity but not an identity — a distinction worth keeping precise, since the two are often conflated in casual descriptions of SimHash. Worth stating explicitly: "mergeable" means something different here than it did earlier in this chapter. A count-style sketch merges two summaries into one with the same guarantee as if it had seen the whole stream; a MinHash or SimHash signature instead composes by taking the per-position minimum (or bit) of the two signatures, computing the signature of the *union* of the two underlying sets or vectors — a related idea, but a different operation, not the same "mergeable summary" this chapter's earlier topics built.

</section>

<section data-section="lab">

## In the lab

`examples.py` runs real MinHash, b-bit MinHash, SimHash and LSH banding on seeded data. Averaging k independent min-hash matches behaves exactly like averaging any other sample of coin flips: the measured standard error drops from about 0.13 at k=16 to about 0.02 at k=512, a reduction consistent with the generic 1/√k rate for a 32-fold increase in samples — no special-cased formula needed. The b-bit trade is real, not just quoted: taking only the lowest bit of each min-hash value inflates the raw match fraction well above the true Jaccard (chance collisions pull it toward 1/2), and Li and König's correction formula removes exactly that inflation, landing back within a few percentage points of the true value. On a small 40-document corpus built from 20 near-duplicate pairs, brute-force comparison needs 780 pairwise checks; banding the same documents' signatures into 20 bands of 5 rows each needs only 19 candidate pairs to recover 95% of the true duplicates — the chapter's sublinear-comparison payoff, measured, not asserted.

</section>

<section data-section="production">

## In production

The min-wise independent permutations paper names a real, large-scale production use directly: the AltaVista web index used this family of permutations to detect and filter near-duplicate documents, the original motivating application for the whole technique.

</section>

<section data-section="frontier">

## At the frontier

One-permutation hashing (Li, Owen and Zhang) computes an entire k-value min-hash signature from a single pass over a set, instead of k separate passes — the natural next step beyond this topic's k-independent-hashes construction, named here as a pointer and not built in full.

</section>

<section data-section="next">

## Where this goes next

Banding turned a hopeless O(n²) comparison into a near-linear one by accepting a stated, tunable chance of a false candidate or a missed one — the same trade this whole chapter has made six times, each time over a different question: how many, how often, which rank, how similar. What every one of these sketches shares is that none of them is itself the final answer a system gives; each is a component another structure places into a bigger pipeline, built and shipped on real hardware, with real failure modes. That is exactly where Chapter 37 (`dsa.sketches-inside-approximate-aggregation`) already left off waiting: it names this chapter's sketches by id and plugs them into a partitioned aggregation system. The next structures turn from in-memory summaries to the external-memory algorithms that handle data too large for memory at all, starting with the join that could not fit in one pass. Partitioned hash joins: Grace and hybrid, next.

</section>
