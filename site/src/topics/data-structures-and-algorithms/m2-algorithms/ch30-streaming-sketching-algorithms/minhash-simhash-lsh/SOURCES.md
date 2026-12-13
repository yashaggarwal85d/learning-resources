# Sources: dsa.minhash-simhash-lsh

## Broder — On the Resemblance and Containment of Documents (1997)

URL: https://www.cs.princeton.edu/courses/archive/spring13/cos598C/broder97resemblance.pdf
Fetched: 2026-12-11

> Theorem 1 Let g : Ω → N be an arbitrary injection, let π : Ω → Ω be a permutation
> of Ω chosen uniformly at random and let M(A) = MINs (π(S(A, w))) and L(A) =
> MODm (g(π(S(A, w)))). Define M(B) and L(B) analogously.
> • The value

> Let α be the smallest element in π(S(A, w) ∪ S(B, w)). Then

(Note on this extraction: Theorem 1's own fraction displays — `|MINs(M(A)∪M(B))∩M(A)∩M(B)| / |MINs(M(A)∪M(B))|` in its statement, and `|S(A,w)∩S(B,w)| / |S(A,w)∪S(B,w)| = rw(A,B)` at the end of its proof — extract with their numerator/denominator lines out of top-to-bottom order; the quotes above keep only the surrounding prose, which extracts cleanly. The meaning is unambiguous from context: Theorem 1's first bullet claims the fraction "|intersection of the two sets' s-smallest-elements| / |union of the two sets' s-smallest-elements|" is an unbiased estimate of resemblance, and the proof shows the probability that the overall minimum lands in both documents' kept sets reduces exactly to `rw(A,B)`, the resemblance of A and B.)

Contents (item by item, for the coverage map):
- The resemblance (Jaccard-style) estimator: apply a random permutation to the shingle universe, keep each document's minimum element, and the probability the two documents' minimums agree equals exactly their resemblance — the original min-wise proof.
- The sketch idea: keeping only the set of s smallest elements per document (not the single minimum) gives a fixed-size summary sufficient to estimate resemblance or containment without the original documents.

## Broder, Charikar, Frieze & Mitzenmacher — Min-Wise Independent Permutations (JCSS 2000, STOC 1998)

URL: https://www.eecs.harvard.edu/~michaelm/NEWWORK/postscripts/minwise-jver-submit.pdf
Fetched: 2026-12-11

> In a similar vein, in this paper, we say that F ⊆ Sn is exactly min-wise independent (or just min-wise independent where the meaning is clear) if for any set
> X ⊆ [n] and any x ∈ X, when π is chosen at random in F we have
> Pr(min{π(X)} = π(x)) =

(Note on this extraction: the fraction `1/|X|` that closes this definition extracts with its numerator and denominator on separate lines, out of order; the quote above ends right before it. The meaning is unambiguous: every element of X is equally likely — probability exactly 1/|X| — to become the minimum of the set under a randomly chosen permutation from a min-wise independent family.)

Contents (item by item, for the coverage map):
- The formal definition of (exact) min-wise independence: every element of a fixed set is equally likely, under a randomly chosen permutation from the family, to become the minimum — the same "uniform random representative" claim topic 98's chapter ties to reservoir sampling (the minimum of i.i.d. uniform keys is a uniformly random representative of the set).
- The motivation named directly in the paper: the AltaVista web index used this family in practice to detect and filter near-duplicate documents.

## Li & König — b-Bit Minwise Hashing (WWW 2010 / arXiv:0910.3349)

URL: https://arxiv.org/pdf/0910.3349
Fetched: 2026-12-11

> By only storing the lowest b bits of each (minwise) hashed value (e.g., b = 1 or 2), one can gain substantial advantages in terms of computational efficiency and storage space. We prove the basic theoretical results and provide an unbiased estimator of the resemblance for any b. We demonstrate that, even in the least favorable scenario, using b = 1 may reduce the storage space at least by a factor of 21.3 (or 10.7) compared to using b = 64 (or b = 32), if one is interested in resemblance ≥ 0.5.

> For example, when b = 1 and R = 0.5, the estimation variance will increase at most by a factor of 3 (even in the least favorable scenario). This means, in order not to lose accuracy, we have to increase the sample size by a factor of 3. If we originally stored each hashed value using 64 bits [10], the improvement by using b = 1 will be 64/3 = 21.3.

Contents (item by item, for the coverage map):
- The b-bit trade: keeping only the lowest b bits of each min-hash value trades a bounded increase in estimator variance (at most 3× at b=1, R≥0.5) for a much larger reduction in per-value storage (64/3 ≈ 21.3× at b=1 vs. a 64-bit baseline) — the paper's own worked arithmetic, not an estimate.
- The estimator remains unbiased for any b, with a variance formula the paper proves directly (not merely claims).

## Charikar — Similarity Estimation Techniques from Rounding Algorithms (STOC 2002)

URL: https://www.cs.princeton.edu/courses/archive/spr05/cos598E/bib/p380-charikar.pdf
Fetched: 2026-12-11

> In seminal work, Goemans and Williamson [24] introduced semideﬁnite programming relaxations as a tool for
> approximation algorithms. They used the random hyperplane rounding technique to round vector solutions for the
> MAX-CUT problem. We will see in Section 3 that the random hyperplane technique naturally gives a family of hash
> functions F for vectors such that

> Here θ(u, v) refers to the angle between vectors u and v.
> Note that the function 1 − πθ is closely related to the function cos(θ). (In fact it is always within a factor 0.878 from it.

> An attractive feature of the hash functions obtained from
> the random hyperplane method is that the output is a single
> bit; thus the output of t hash functions can be concatenated
> very easily to produce a t-bit vector.2 Estimating similarity
> between vectors amounts to measuring the Hamming distance between the corresponding t-bit hash vectors.

(Note on this extraction: the fraction `Pr_h∈F[h(u)=h(v)] = 1 − θ(u,v)/π` extracts with its numerator `θ(u, v)` on the line above the equation and its denominator `π` on its own line after, out of reading order, due to the PDF's math rendering; the quotes above keep the surrounding prose instead, which extracts cleanly. The meaning is unambiguous from context: the random-hyperplane hash family's collision probability for two vectors is exactly `1 − θ/π`, close to but not identical to `cos θ`, within a factor the paper states as 0.878.)

Contents (item by item, for the coverage map):
- SimHash's random hyperplane hash: pick a random Gaussian vector r, hash a vector u to the sign of r·u; the probability two vectors hash to the same bit is exactly 1 − θ/π, where θ is the angle between them — this topic's Hamming-distance-estimates-cosine-similarity claim, proven directly rather than asserted.
- The paper's own framing of locality-sensitive hashing as a rounding algorithm (connecting to the Goemans–Williamson MAX-CUT rounding scheme), the origin of the random-hyperplane technique this topic uses.

Last verified: 2026-12-11. Expert sign-off: pending.
