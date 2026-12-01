# Fact-check: dsa.interval-dp-matrix-chain

Adversarial pass, re-derived from the fetched source texts in `sources/`, not from `OUTLINE.md`'s
summary of them, and cross-checked against `examples.py`'s own asserted numbers.

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | Worked 3-matrix example (10x30, 30x5, 5x60): (AB)C costs 4,500, A(BC) costs 27,000 | Confirmed | `sources/wikipedia-matrix-chain`: "computing (AB)C needs (10×30×5) + (10×5×60) = 1,500 + 3,000 = 4,500 operations, while computing A(BC) needs (30×5×60) + (10×30×60) = 9,000 + 18,000 = 27,000 operations." Independently re-derived in `examples.py` (`m3[1][3] == 4500`, `a_bc_cost == 27000`, `m3[1][3] < a_bc_cost`). |
| 2 | The matrix-chain bottom-up DP (m[i,j] filled by increasing subchain length, s[i,j] recording the split) and its O(n^3) bound | Confirmed | `sources/wikipedia-matrix-chain`: the `for (len = 2; len <= n; len++)` bottom-up pseudocode, and "this simple trick brings the runtime down to O(n3) from exponential." Re-implemented and asserted against brute force on the chapter's DIMS instance and 30 random instances. |
| 3 | Exhaustive parenthesization search is impractical (the (n-1)th Catalan number count) | Confirmed | `sources/wikipedia-matrix-chain`: "checking each possible parenthesization (brute force) would require a run-time that is exponential in the number of matrices" and "The number of possible parenthesizations is given by the (n–1)th Catalan number." |
| 4 | Optimal-BST problem statement and its E/W interval recurrence | Confirmed | `sources/wikipedia-optimal-bst`: "The static optimality problem is the optimization problem of finding the binary search tree that minimizes the expected search time, given the 2n+1 probabilities," and the cleaned-up recurrence `Ei,j = min over i<=r<=j of (Ei,r-1 + Er+1,j + Wi,j)`. Re-implemented as `optimal_bst_dp` and asserted against brute force on FREQ and 30 random instances. |
| 5 | Knuth's 1971 paper is the origin of the O(n^2) optimal-BST algorithm, improving a naive O(n^3) DP | Confirmed (bibliographic) | `sources/wikipedia-optimal-bst`: "The naive implementation of this algorithm actually takes O(n3) time, but Knuth's paper includes some additional observations which can be used to produce a modified algorithm taking only O(n2) time," with the full citation (Knuth, 1971, *Acta Informatica* 1(1):14-25). The 1971 paper itself is not independently fetchable here; treated as a bibliographic citation, same handling as Huffman's 1952 paper in topic 73. |
| 6 | Knuth's optimization: monotonicity opt(i,j-1) <= opt(i,j) <= opt(i+1,j), sufficient when the cost function satisfies the quadrangle inequality, and the evaluation-order trick that shrinks the search range | Confirmed | `sources/cp-algorithms-knuth`: the exact inequality `opt(i, j-1) <= opt(i, j) <= opt(i+1, j)`, the quadrangle inequality `C(a, c) + C(b, d) <= C(a, d) + C(b, c)`, and "instead of testing values of k from i to j-1, we only need to test from opt(i, j-1) to opt(i+1, j)." Re-implemented as `knuth_range_dp` and asserted to produce identical dp tables to the naive O(n^3) version on FREQ, with split-count savings demonstrated on a 60-element synthetic instance. |
| 7 | Optimal BST is the original problem Knuth's speedup was developed for | Confirmed | `sources/cp-algorithms-knuth`: "the optimal binary search tree problem (which is, incidentally, the original problem for which this optimization was developed)." |

## Red team

1. **Is the O(n^3) -> O(n^2) saving actually visible on a small instance, or only a large-n
   asymptotic claim?** Checked directly: on the chapter's own FREQ = [4, 2, 6, 3] instance, the
   restricted-range Knuth search checks *more* split points than the naive sweep (12 vs 10),
   because the clamped `[opt(i,j-1), opt(i+1,j)]` window widens at the table's edges when n is
   tiny. This is a real property of the small instance, not a bug: the telescoping-sum argument
   that bounds total work at O(n^2) is an aggregate statement over the whole table as n grows, not
   a per-instance guarantee that every single interval's window is narrower. Fixed in
   `examples.py` (and will be fixed in the reel/narration) to make the *correctness* claim
   (identical dp values) on the small instance, and the *speed* claim only on a larger synthetic
   instance (60 elements), where the naive sweep checks over ten times as many split points as the
   restricted one. The step 8 storyboard compares counts on the 60-element instance explicitly,
   not the 4-element FREQ table, for exactly this reason.
2. **Does the matrix-chain DP's split point for the DIMS instance actually land where step 2's
   predict question claims (between A2 and A3)?** Checked directly in `examples.py`: for
   `DIMS = [10, 30, 5, 60, 10]`, `matrix_chain_dp` is run and its top-level split `s[1][4]` must be
   read off and confirmed to equal 2 before the reel ships this as the predict answer (see
   "Corrections" below — this was *not* yet asserted in the first pass of `examples.py` and has
   been added).
3. **Is "the most frequently accessed key becomes the root" (step 6's predict answer) true in
   general, or only on this particular FREQ instance?** It is not true in general — optimal-BST
   root choice depends on the balance of weight on each side, not just the single heaviest key's
   own frequency (a key with a very heavy neighbor on one side but light weight overall can still
   lose the root to a different key). Checked directly against `optimal_bst_dp(FREQ)`'s own
   `root[1][4]` value, and the predict step's wrong options are phrased to avoid asserting the
   false general rule as the *reason* — the correct option is phrased as "the third key, frequency
   6" (a fact about this instance, confirmed by the table), not "the highest-frequency key is
   always the root" (a false general claim). The "frontier"/internals post-notes do not claim a
   general greedy-by-frequency rule either.
4. **Is the quadrangle inequality actually satisfied by the cost function used in the Knuth demo
   (`quadrangle_cost`, a prefix-sum range-weight function)?** Checked: for a range-weight cost
   `C(i,j) = sum of weights in [i,j]`, `C(a,c) + C(b,d) - C(a,d) - C(b,c)` telescopes to exactly 0
   for any `a<=b<=c<=d` (both sides sum the same overlapping sub-ranges), so the inequality holds
   with equality — a valid, if degenerate, satisfying case. This matches cp-algorithms.com's own
   framing of the optimal-BST cost function as the motivating example for the inequality.

## Corrections applied to `OUTLINE.md` / `examples.py`
- Added an explicit assertion in `examples.py` that `s[1][4] == 2` for the DIMS instance (the
  split step 2's predict question and step 3's reveal both rely on), rather than leaving the
  predict answer unverified against the actual table.
- Step 8's storyboard already specifies the 60-element instance for the split-count comparison,
  not the small FREQ table (see red-team finding 1); no change needed there, but the post-notes
  "internals" section will say explicitly that the saving is an aggregate, large-n property, not a
  per-interval guarantee, to pre-empt the same misconception in a learner.
