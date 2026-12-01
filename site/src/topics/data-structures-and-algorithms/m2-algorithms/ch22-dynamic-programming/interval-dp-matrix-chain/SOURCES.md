# Sources: dsa.interval-dp-matrix-chain

## Matrix chain multiplication (Wikipedia)
URL: https://en.wikipedia.org/wiki/Matrix_chain_multiplication
Version: current (accessed 2026-12-01)

> Matrix chain multiplication (or the matrix chain ordering problem[1]) is an optimization problem concerning the most efficient way to multiply a given sequence of matrices.

> There are many options because matrix multiplication is associative. In other words, no matter how the product is parenthesized, the result obtained will remain the same.

> If A is a 10 × 30 matrix, B is a 30 × 5 matrix, and C is a 5 × 60 matrix, then computing (AB)C needs (10×30×5) + (10×5×60) = 1,500 + 3,000 = 4,500 operations, while computing A(BC) needs (30×5×60) + (10×30×60) = 9,000 + 18,000 = 27,000 operations.

> The number of possible parenthesizations is given by the (n–1)th Catalan number, which is

> checking each possible parenthesization (brute force) would require a run-time that is exponential in the number of matrices, which is very slow and impractical for large n.

> Take the sequence of matrices and separate it into two subsequences. Find the minimum cost of multiplying out each subsequence. Add these costs together, and add in the cost of multiplying the two result matrices. Do this for each possible position at which the sequence of matrices can be split, and take the minimum over all of them.

> Since there are about n2/2 different subsequences, where n is the number of matrices, the space required to do this is reasonable. It can be shown that this simple trick brings the runtime down to O(n3) from exponential, which is more than efficient enough for real applications.

> The following bottom-up approach[2] computes, for each 2 ≤ k ≤ n, the minimum costs of all subsequences of length k using the costs of smaller subsequences already computed.

> // m[i,j] = Minimum number of scalar multiplications (i.e., cost)
> // needed to compute the matrix A[i]A[i+1]...A[j] = A[i..j]
> // The cost is zero when multiplying one matrix

> for (len = 2; len <= n; len++) { // Subsequence lengths
> for (i = 1; i <= n - len + 1; i++) {
> j = i + len - 1;
> m[i, j] = MAXINT;
> for (k = i; k <= j - 1; k++) {
> cost = m[i, k] + m[k+1, j] + dims[i-1]*dims[k]*dims[j];
> if (cost < m[i, j]) {
> m[i, j] = cost;
> s[i, j] = k; // Index of the subsequence split that achieved minimal cost

Contents (item by item, for the coverage map):
- The problem statement: matrix multiplication is associative, so different parenthesizations of
  the same chain give the same product but different scalar-multiplication counts.
- The worked numeric example (10×30, 30×5, 5×60) showing two parenthesizations differing by a
  factor of six in operation count — reused directly as this topic's hook.
- The naive recursive algorithm (split, solve each half, combine) and why it's exponential without
  memoization: the same subchain is recomputed from multiple splits.
- The bottom-up table-filling algorithm itself: m[i,j] filled in order of increasing subchain
  length (len), with s[i,j] recording the split that achieves the minimum — this topic's interval-DP
  shape in its original, named form.
- The O(n³) headline bound for the DP (O(n²) subproblems, O(n) work each) and the Catalan-number
  brute-force count that makes exhaustive search impractical.

## Optimal binary search tree (Wikipedia)
URL: https://en.wikipedia.org/wiki/Optimal_binary_search_tree
Version: current (accessed 2026-12-01)

> The static optimality problem is the optimization problem of finding the binary search tree that minimizes the expected search time, given the 2n+1 probabilities.

> Knuth's work relied upon the following insight: the static optimality problem exhibits optimal substructure; that is, if a certain tree is statically optimal for a given probability distribution, then its left and right subtrees must also be statically optimal for their appropriate subsets of the distribution (known as monotonicity property of the roots).

> This recurrence leads to a natural dynamic programming solution.

(The recurrence itself, cleaned up from the source's MathML markup: Ei,i−1 = Wi,i−1 = Bi−1 for
1 ≤ i ≤ n+1; Wi,j = Wi,j−1 + Aj + Bj; Ei,j = min over i ≤ r ≤ j of (Ei,r−1 + Er+1,j + Wi,j) for
1 ≤ i ≤ j ≤ n — E is the subtree's weighted path length, W its total probability weight, indexed
by the interval [i,j], exactly this topic's interval-DP shape.)

> The naive implementation of this algorithm actually takes O(n3) time, but Knuth's paper includes some additional observations which can be used to produce a modified algorithm taking only O(n2) time.

> In 1971, Knuth published a relatively straightforward dynamic programming algorithm capable of constructing the statically optimal tree in only O(n2) time.

> Knuth, Donald E. (1971), "Optimum binary search trees", Acta Informatica, 1 (1): 14–25, doi:10.1007/BF00264289, S2CID 62777263

Contents (item by item):
- The optimal-BST problem statement itself: given access frequencies for successful and
  unsuccessful searches, find the BST shape minimizing expected search cost.
- The exact recurrence (E, W, R indexed by interval [i,j]) — the same interval-DP shape as
  matrix-chain, confirming this topic's claim that the two problems share one algorithmic pattern.
- The explicit statement that Knuth's original O(n³) DP is reduced to O(n²) by "additional
  observations" in his 1971 paper — the headline claim this topic makes, with its primary citation.
- The exact bibliographic citation for Knuth's 1971 paper, used since the paper itself isn't
  fetchable here.

## Knuth's Optimization (cp-algorithms.com)
URL: https://cp-algorithms.com/dynamic_programming/knuth-optimization.html
Version: current (accessed 2026-12-01)

> Knuth's optimization, also known as the Knuth-Yao Speedup, is a special case of dynamic programming on ranges, that can optimize the time complexity of solutions by a linear factor, from $O(n^3)$ for standard range DP to $O(n^2)$.

> Similar to divide and conquer DP, let $opt(i, j)$ be the maximum value of $k$ that minimizes the expression in the transition ($opt$ is referred to as the "optimal splitting point" further in this article). The optimization requires that the following holds:

> $$opt(i, j-1) \leq opt(i, j) \leq opt(i+1, j).$$

> We can show that it is true when the cost function $C$ satisfies the following conditions for $a \leq b \leq c \leq d$:

> $C(a, c) + C(b, d) \leq C(a, d) + C(b, c)$ (the quadrangle inequality [QI]).

> Let's process the dp states in such a way that we calculate $dp(i, j-1)$ and $dp(i+1, j)$ before $dp(i, j)$, and in doing so we also calculate $opt(i, j-1)$ and $opt(i+1, j)$. Then for calculating $opt(i, j)$, instead of testing values of $k$ from $i$ to $j-1$, we only need to test from $opt(i, j-1)$ to $opt(i+1, j)$.

> Note that more than the conditions on the dp transition and the cost function, the key to this optimization is the inequality on the optimum splitting point. In some problems, such as the optimal binary search tree problem (which is, incidentally, the original problem for which this optimization was developed), the transitions and cost functions will be less obvious, however, one can still prove that $opt(i, j-1) \leq opt(i, j) \leq opt(i+1, j)$, and thus, use this optimization.

> Setting $q = opt(i, j-1)$, by definition, $dp_{p}(i, j-1) \geq dp_{q}(i, j-1)$. Therefore, applying the inequality to all $i \leq p \leq q$, we can infer that $opt(i, j)$ is at least as much as $opt(i, j-1)$, proving the first half of the inequality.

Contents (item by item):
- The named headline bound: the general range-DP speedup from O(n³) to O(n²), via monotonicity of
  the optimal split point.
- The exact monotonicity statement `opt(i, j-1) <= opt(i, j) <= opt(i+1, j)` and the quadrangle
  inequality that is sufficient (though not necessary) to establish it.
- The evaluation-order trick: computing dp(i,j-1) and dp(i+1,j) before dp(i,j) lets the inner
  search over split points shrink to the range [opt(i,j-1), opt(i+1,j)] instead of [i, j-1].
- The explicit statement that optimal BST is the original problem this speedup was developed for —
  directly naming this topic's second worked problem.
- A sketch of the proof itself (the `dp_p(i,j-1) >= dp_q(i,j-1)` argument), used to verify this
  topic's own correctness claim rather than asserting it from the headline alone.
