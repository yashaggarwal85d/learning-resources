# Outline: dsa.minhash-simhash-lsh (MinHash, SimHash and LSH)

Chapter 30, §30.3, topic 103 of 103 (chapter's last). ~16 minutes, full topic. Folder: `minhash-simhash-lsh`.

## Learning outcomes

1. Estimate Jaccard similarity of two sets from k independent min-hash values and explain why the estimator is unbiased (the min-wise sampling argument).
2. Explain the b-bit MinHash trade: a bounded, provable increase in variance for a large, provable reduction in storage.
3. Estimate cosine similarity of two vectors from the Hamming distance between their SimHash signatures, and say why MinHash and SimHash are not interchangeable (Jaccard of sets vs. cosine of vectors).
4. Choose a banding scheme (b bands, r rows) for an LSH candidate-generation pass and explain the resulting S-curve.

## Changes from the chapter plan

`CHAPTER.md`'s "Sources to start from" names "Li and Owen (and Li, Owen and Zhang)" for the b-bit MinHash papers. The actual b-bit MinHash paper is Li & König, "b-Bit Minwise Hashing" (WWW 2010 / arXiv:0910.3349) — confirmed by fetching it directly; "Li, Owen and Zhang" is a different, related paper (one-permutation hashing, not used here). Using Li & König as the primary source for this clause; noting the chapter plan's author names here rather than editing `CHAPTER.md`.

## Engagement arc

- **Hook (step 1):** comparing every pair of N documents for near-duplicates costs O(n²) comparisons — at a million documents that is 500 billion pairs. Predict: is there any way to find the similar pairs without comparing (almost) every pair? (Early predict, step 1.)
- **Predict 2 (step 4):** averaging k independent min-hashes — predict how the estimate's error shrinks as k grows (not "stays the same", not "halves every time" — it shrinks as O(1/√k), the standard-error-of-a-mean rate).
- **Predict 3 (step 7):** does SimHash, run on the same two documents' term vectors, estimate the same similarity number MinHash would report? (Tempting wrong answer: yes, since both are "hashes that estimate similarity" — correct answer: no, they estimate different things, Jaccard vs. cosine, and can disagree.)
- **Surprising number:** 500 billion pairwise comparisons collapses to a near-linear banding pass (step 8's measured candidate count).
- **Takeaways (≥3):** step 3 (min-wise resemblance is exact in expectation), step 6 (the b-bit storage trade is a real, bounded trade not a free lunch), step 9 (recap: banding turns impossible-at-scale into sublinear, by the same "compressed representative, not the real thing" idea as every sketch in this chapter).
- **Recap (step 9):** ties MinHash/SimHash/banding back to the chapter's throughline — every sketch so far summarized one stream; this one compares two without materializing either.

## Steps

### Step 1 — Hook + predict: can you find the similar pairs without comparing them all?
- `fig`: "n² pairs, one pass"
- On screen: a strip of N document icons scrolling past (`Draw`); a counter ticking up, reaching `n(n-1)/2` — for N = 1,000,000, 499,999,500,000 pairs, the real asymptotic-notation "surprising number" callback (DESIGN.md's own good example, 499,500 pattern, here at document scale).
- Moves: the strip scrolls continuously; the pair-count counter ticks up on an exponential curve, landing on the huge number; **predict** question appears before any resolution: "Is there any way to find the similar pairs without comparing (almost) every pair?"
- Final frame: the huge number, held, with the predict choices.
- Caption: near-duplicate detection (same article mirrored, a cloned product listing, a plagiarized session) needs to find similar pairs among millions of items — comparing all of them is the one thing we must avoid.
- Narrator's line of thought: she doesn't give the answer yet — she makes the learner feel the wall (500 billion is bigger than any budget), then poses the chapter's question one more time in this topic's own terms: not a per-stream summary now, but a per-pair comparison, and the same "sublinear" instinct must apply.

### Step 2 — MinHash construction: the minimum of a random permutation is a uniform representative
- `fig`: "min(A), min(B)"
- On screen: two overlapping sets A, B drawn as circles over one shared hashed universe (`Draw`, items scrolling past once, each landing in A-only, B-only, or both regions); a random hash function applied to every item (shown as a scramble); the minimum hashed value in each set lights up (`Reticle`).
- Moves: items enter, get hashed (position shifts to its hashed rank), the running minimum per set updates live, lands on the final minimums; a tie/match check-mark appears if both minimums agree.
- Final frame: both circles, each with its lit minimum, a check or cross for whether they match.
- Caption: hash every item once with the same random function; the smallest hashed value in a set is a uniformly random representative of that set — this is topic 97's reservoir-sampling idea again, now used to compare two sets instead of to sample one stream.
- Narrator's line of thought: explicit callback — "you already proved this kind of claim, about a stream, two chapters ago; now watch it do a completely different job."

### Step 3 — Proof sketch + takeaway: Pr[min(A) = min(B)] = Jaccard(A, B), exactly
- `fig`: "match ⇔ overlap"
- On screen: the shared universe of |A∪B| items, with |A∩B| of them marked `caramel` (in both sets); a single random draw of "which item is the overall minimum" (`Reticle` landing on one item uniformly at random among the union).
- Moves: the reticle sweeps across the union's items, then locks onto one, landing inside the intersection region with probability equal to the intersection's share of the union.
- Final frame: the locked item, with the fraction |A∩B|/|A∪B| spelled out beside it.
- Caption: the overall minimum of the union is a uniformly random element of the union (same minimum-as-representative argument as step 2); it lands in both A and B's kept sets exactly when it lands in the intersection — so the match probability is exactly the Jaccard similarity, no approximation in the claim itself.
- Takeaway: "A single min-hash match is a fair coin whose bias is exactly the two sets' true Jaccard similarity."

### Step 4 — Predict + measured example: averaging k independent hashes
- `fig`: "k hashes → one estimate"
- On screen: a row of k independent hash functions, each producing its own match/no-match coin flip (`Draw`, a row of small check/cross marks filling in one at a time); a running estimate (fraction of matches) plotted against the true Jaccard value (`Plot`).
- Moves: **predict** appears first — "as k grows, does the estimate's typical error (i) stay the same, (ii) halve every time k doubles, (iii) shrink proportional to 1/√k?" — then the k coin flips fill in one by one, the running estimate converging, answer revealed as the curve visibly narrows around the true value at the standard 1/√k rate (measured, from `examples.py`).
- Final frame: the converged estimate beside the true value, with the measured standard error labeled.
- Caption: one min-hash match is a single coin flip; k independent ones average like any other sample mean — the error shrinks as 1/√k, the generic rate from Chapter 29's own averaging arguments, not a new law.

### Step 5 — b-bit MinHash: keep only the low b bits, pay a bounded variance cost
- `fig`: "64 bits → 1 bit"
- On screen: a full 64-bit min-hash value (`Draw`, a long bit string) collapsing down to its lowest b bits (b = 1 highlighted) as the rest fade to `taupe`; beside it a bar comparing storage at b = 64 vs. b = 1.
- Moves: the 64-bit string's upper bits fade out one by one, leaving only the lowest b; the storage-comparison bars animate in, the b=1 bar landing at roughly 1/21.3 the height of the b=64 bar (the paper's own measured worst-case factor).
- Final frame: the two bars, storage saved labeled; a second small label for the variance increase (at most 3x at b=1, resemblance ≥ 0.5).
- Caption: storing only the lowest bit of each min-hash instead of the full value is a real trade, not a free one — the paper proves a bound on both sides, and neither bound is hand-waved.
- Takeaway: "Keeping 1 bit instead of 64 saves about 21.3x the space and costs at most 3x the variance — a stated trade, not a guess."

### Step 6 — SimHash: a random hyperplane turns an angle into a bit
- `fig`: "sign(r·u)"
- On screen: a 2-D scatter of two vectors u, v from the origin, with a random line (hyperplane in 2-D) through the origin (`Draw`); each vector's side of the line becomes its bit (`Reticle` marking which side each vector falls on).
- Moves: the random line sweeps in and settles at a random angle; both vectors' sides light up (`caramel` for same side, `cherry` for opposite); repeated for several random lines, building a short bit signature per vector.
- Final frame: both vectors' full bit signatures side by side, with the fraction of matching bits labeled next to the true angle θ between them.
- Caption: hash each vector to the sign of its dot product with a random vector; the probability two vectors' bits match is exactly 1 − θ/π — the Hamming distance between two such signatures estimates the angle, and therefore the cosine similarity, between the original vectors.
- Takeaway: "SimHash turns an angle into a coin flip whose bias is exactly 1 − θ/π — Hamming distance on the bits estimates cosine similarity."

### Step 7 — Predict: does SimHash estimate the same number MinHash would, on the same documents?
- `fig`: "Jaccard ≠ cosine"
- On screen: the same two documents modeled two ways — as shingle sets (for MinHash) and as weighted term vectors (for SimHash) — side by side, each producing its own similarity estimate.
- Moves: **predict** appears with the question; then both estimates are computed and shown side by side, visibly different numbers (measured, from `examples.py`, on vectors/sets constructed to actually disagree at a real resemblance/cosine point).
- Final frame: the two estimates, visibly different, with their respective similarity notions labeled (Jaccard of shingle sets vs. cosine of weighted vectors).
- Caption: MinHash estimates Jaccard similarity of sets; SimHash estimates cosine similarity of vectors — different inputs, different questions, and the two numbers are not generally equal, even on the same underlying documents.

### Step 8 — Banding: the chapter's payoff, O(n²) collapses to sparse candidates
- `fig`: "grid → candidates"
- On screen: a full n×n grid of "compare everything" cells (`cinnamon`, the alternative being rejected) fading out; a sparse set of `caramel` cells lighting up instead, each one a pair that shared at least one band of its signature.
- Moves: the dense grid fades; signatures split into b bands of r rows (`Draw`, a signature splitting into labeled chunks); pairs sharing any band light up one at a time, landing on a sparse final set; the LSH S-curve (probability of becoming a candidate vs. true similarity) draws in (`Plot`) and is checked against the measured banding probability at the example's (b, r).
- Final frame: the sparse candidate set plus the S-curve, with the computed probability 1 − (1 − sʳ)ᵇ at the example's similarity labeled against the measured value.
- Caption: splitting a signature into bands and accepting any single band match as a "candidate" turns comparing every pair into comparing only the pairs that share a band — a tunable, provable trade between missed pairs and false candidates, derived from the banding formula and checked against a real measured count.

### Step 9 — Recap + handoff
- `fig`: "compare without comparing"
- On screen: a compact recap strip — min-hash match (step 3), the b-bit trade (step 5), SimHash's hyperplane bit (step 6), banding's sparse grid (step 8) — each a small icon, in order.
- Moves: the four icons arrive in sequence, each locking into a short "compressed representative, not the real thing" label; the whole chapter's running theme (every topic traded exactness for a stated, bounded error) appears as a final line.
- Final frame: all four icons, the chapter's throughline sentence underneath.
- Caption/takeaway: "Every sketch in this chapter compresses something real into something small enough to carry, and proves exactly how much is lost."
- Narrator's line of thought: closes with the handoff, in her own words, to Chapter 31's exact (not approximate) joins on disk.

## Post-notes headings (layers 5–8 + "Where this goes next")

- **internals**: the min-wise independence definition in full (any element of a fixed set equally likely to be the permutation's minimum); why a real hash function (not a true random permutation) suffices in practice, and what independence it needs (ties to topic 98's `pairwise-independent-hashing`).
- **lab**: a worked k-vs-error table (k = 16, 64, 128, 512) showing the measured standard error tracking 1/√k; a worked (b, r) table for the LSH S-curve at a few similarity thresholds.
- **production**: real deployments — AltaVista's original MinHash dedup use (from the min-wise independence paper itself), and a brief, sourced mention of MinHash's continued use in search-engine near-duplicate detection and in genomic k-mer similarity (sourcing checked at fact-check time; drop if not independently verifiable).
- **frontier**: one-permutation hashing (Li, Owen & Zhang) as the named next step beyond this topic's k-independent-hashes approach — computing all k min-hashes from a single pass instead of k, named as a pointer, not built.
- **next** ("Where this goes next"): Chapter 31's partitioned hash joins, per the handoff above.

## Examples to execute (`examples.py`)

- `jaccard_true(a, b)`: exact Jaccard of two Python sets, as ground truth.
- `minhash_signature(s, k, seed)`: k independent min-hash values for a set (deterministic hashing, not Python's randomized `hash()`).
- `minhash_jaccard_estimate(sig_a, sig_b)`: fraction of matching positions.
- A k-sweep (k = 16, 64, 128, 512) on two real near-duplicate-sized sets (~500 elements, ~400 shared, true Jaccard ≈ 0.667 per the chapter's own planning table) reporting measured estimate and standard error at each k, confirming the 1/√k rate.
- `bbit_minhash(sig, b)` and a measured variance-vs-storage comparison at b = 1 vs. b = 64 on the same sets, reproducing the paper's ≈21.3x storage / ≤3x variance figures as measured (not just quoted).
- `simhash_signature(vec, num_bits, seed)` (random Gaussian hyperplanes) and `simhash_cosine_estimate(sig_a, sig_b)` on two vectors at a known cosine similarity (0.8 per the chapter's planning table).
- A deliberately constructed set/vector pair demonstrating MinHash's Jaccard estimate and SimHash's cosine estimate diverge (step 7).
- `lsh_banding_candidates(signatures, b, r)` and the measured candidate-pair count vs. a brute-force n² baseline on a synthetic batch of documents (step 1's "surprising number" and step 8's payoff), plus the S-curve formula `1 - (1 - s**r)**b` checked against the measured banding probability at the example's (b, r).
- Every number shown on screen (the 500-billion-pair count, the k/error table, the 21.3x/3x b-bit figures, the SimHash cosine estimate, the banding S-curve probability and candidate count) pinned as a literal assert.

## Claims list (source for each)

1. Pr[min(A) = min(B)] = Jaccard(A, B) exactly — Broder 1997, Theorem 1 (and its proof).
2. Min-wise independence: every element of a fixed set equally likely to become the permutation's minimum — Broder/Charikar/Frieze/Mitzenmacher.
3. AltaVista used min-wise independent permutations in production to detect near-duplicate documents — Broder/Charikar/Frieze/Mitzenmacher.
4. b-bit MinHash: ≤3x variance increase at b=1, R≥0.5; ≈21.3x storage reduction vs. 64-bit baseline — Li & König, WWW 2010.
5. b-bit MinHash estimator unbiased for any b — Li & König, WWW 2010.
6. SimHash: Pr[hr(u) = hr(v)] = 1 − θ(u,v)/π for the random-hyperplane hash family — Charikar, STOC 2002.
7. SimHash's bit output lets t hash functions concatenate into a t-bit signature, compared by Hamming distance — Charikar, STOC 2002.
8. SimHash's random-hyperplane technique descends from Goemans–Williamson's MAX-CUT rounding — Charikar, STOC 2002.
9. LSH banding S-curve 1 − (1 − sʳ)ᵇ — standard derivation (checked against a secondary source, e.g. Leskovec/Rajaraman/Ullman, and verified arithmetically in `examples.py`, not asserted from memory alone).
10. The minimum of i.i.d. uniform keys is a uniformly random representative of the set — already established by this chapter's own topic 98/Chapter 29 reservoir-sampling material; reused here, not re-derived from a new source.

## Bridge / handoff / concept ledger

- **Bridge** (word for word, topic 102's handoff): "Every sketch so far has summarized *one* stream's own values — a count, a cardinality, a rank. The chapter's last topic asks a different kind of question about *pairs*: not what does this stream look like, but how similar are these two sets or vectors, without ever materializing either one in full to compare them. MinHash, SimHash and LSH, next."
- **Handoff** (per `CHAPTER.md`, word for word): "Banding turned a hopeless O(n²) comparison into a near-linear one by accepting a stated, tunable chance of a false candidate or a missed one — the same trade this whole chapter has made six times, each time over a different question: how many, how often, which rank, how similar. What every one of these sketches shares is that none of them is itself the final answer a system gives; each is a component another structure places into a bigger pipeline, built and shipped on real hardware, with real failure modes. That is exactly where Chapter 37 (`dsa.sketches-inside-approximate-aggregation`) already left off waiting: it names this chapter's sketches by id and plugs them into a partitioned aggregation system. The next structures turn from in-memory summaries to the external-memory algorithms that handle data too large for memory at all, starting with the join that could not fit in one pass. Partitioned hash joins: Grace and hybrid, next."
- **Introduces:** `minhash-lsh`, `min-wise-hashing`, `b-bit-minhash`, `simhash-cosine`, `banding-lsh`, `lsh-s-curve`.
- **Uses:** `reservoir-sampling`, `uniform-sample-invariant`, `pairwise-independent-hashing`, `streaming-model`, `mergeable-summary`, `hash-function`.
- **Declared:** none.
- **Registry:** `chapter: { number: 30, title: 'Streaming and Sketching Algorithms', section: '30.3' }`, `minutes: 16`, `status: 'held'` (chapter 31 not yet planned/ahead of the live cursor; shipping held like 101 and 102).

## Final step titles (locked by coverage.json; reel.tsx must use these exactly)

1. "Comparing every pair of a million documents costs 500 billion comparisons. Is there a way to find the similar ones without comparing (almost) every pair?"
2. "Hash every item with the same random function; the smallest hashed value in a set is a uniformly random representative of it."
3. "The union's own minimum lands in the intersection exactly as often as the intersection's share of the union — Pr[min(A)=min(B)] is exactly the Jaccard similarity."
4. "Averaging k independent min-hash matches is an ordinary sample mean: does its error shrink at a fixed rate, halve every time k doubles, or shrink as 1/√k?"
5. "Keeping only the lowest bit of each min-hash value saves about 21.3x the space and costs at most 3x the variance, at resemblance 0.5 — a stated trade, not a guess."
6. "A random hyperplane turns an angle into a coin flip whose bias is exactly 1 − θ/π; Hamming distance on the bits estimates cosine similarity."
7. "MinHash estimates Jaccard similarity of sets; SimHash estimates cosine similarity of vectors. On the same two documents, do they report the same number?"
8. "Splitting a signature into bands and accepting any single band match turns comparing every pair into comparing only the pairs that share a band."
9. "Every sketch in this chapter compresses something real into something small enough to carry, and proves exactly how much is lost."

## Progress

- [x] Research (SOURCES.md, expert list in coverage.json) — committed `2f993be9`.
- [x] Content plan / storyboard (this file).
- [ ] Fact-check / red team (FACT-CHECK.md).
- [ ] Coverage map (full coverage.json).
- [ ] Build every file (examples.py, reel.tsx/scenes.tsx, notes, registry).
- [ ] Content + looks review (REVIEW.md).
- [ ] Checks (check-all.mjs).
- [ ] Ship held.
