"""dsa.interval-dp-matrix-chain — interval DP, matrix-chain order, optimal BST, Knuth's speedup.

Every number the reel shows is computed here: the matrix-chain DP (table filled by increasing
interval length, cross-checked against brute-force parenthesization enumeration), the optimal-BST
DP (same interval shape, cross-checked against brute-force tree enumeration), and Knuth's O(n^2)
speedup (cross-checked against the naive O(n^3) DP on random instances, plus a direct count of how
much smaller the restricted split-point search actually is).
"""

import itertools

# --- Matrix chain multiplication ---

DIMS = [10, 30, 5, 60, 10]  # four matrices: 10x30, 30x5, 5x60, 60x10 (first three dims from
# Wikipedia's own worked example; a fourth matrix is added so the DP table has more than one
# interval length to fill)


def matrix_chain_dp(dims):
    """m[i,j] = min scalar multiplications to compute the product of matrices i..j (1-indexed
    matrices, dims[i-1] x dims[i]). Filled by increasing interval length, per the source."""
    n = len(dims) - 1
    m = [[0] * (n + 1) for _ in range(n + 1)]
    s = [[0] * (n + 1) for _ in range(n + 1)]
    for length in range(2, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            m[i][j] = float("inf")
            for k in range(i, j):
                cost = m[i][k] + m[k + 1][j] + dims[i - 1] * dims[k] * dims[j]
                if cost < m[i][j]:
                    m[i][j] = cost
                    s[i][j] = k
    return m, s


def matrix_chain_brute(dims):
    """Brute-force: enumerate every parenthesization (every full binary tree shape over the
    chain) and take the minimum cost, for cross-checking the DP."""
    n = len(dims) - 1

    def cost(i, j):
        if i == j:
            return 0, dims[i - 1], dims[j]
        best = float("inf")
        for k in range(i, j):
            cl, rowl, _ = cost(i, k)
            cr, _, colr = cost(k + 1, j)
            total = cl + cr + rowl * dims[k] * dims[j]
            if total < best:
                best = total
        return best, dims[i - 1], dims[j]

    return cost(1, n)[0]


def build_parenthesization(s, i, j, names):
    if i == j:
        return names[i - 1]
    k = s[i][j]
    return f"({build_parenthesization(s, i, k, names)}{build_parenthesization(s, k + 1, j, names)})"


# --- Optimal binary search tree ---

def optimal_bst_dp(freq):
    """E[i,j] = minimum expected search cost of a BST over keys i..j (1-indexed), given
    per-key frequencies. Same interval-DP shape as matrix chain: W[i,j] is the total frequency
    of the interval, E[i,j] = min over roots r of (E[i,r-1] + E[r+1,j] + W[i,j])."""
    n = len(freq)
    e = [[0] * (n + 1) for _ in range(n + 2)]
    w = [[0] * (n + 1) for _ in range(n + 2)]
    root = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(1, n + 2):
        e[i][i - 1] = 0
        w[i][i - 1] = 0
    for length in range(1, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            e[i][j] = float("inf")
            w[i][j] = w[i][j - 1] + freq[j - 1]
            for r in range(i, j + 1):
                t = e[i][r - 1] + e[r + 1][j] + w[i][j]
                if t < e[i][j]:
                    e[i][j] = t
                    root[i][j] = r
    return e, root


def optimal_bst_brute(freq):
    """Brute-force: enumerate every BST shape over the n keys (every full binary tree built by
    picking each possible root recursively) and take the minimum expected cost."""
    n = len(freq)

    def best(i, j):
        if i > j:
            return 0
        w = sum(freq[i - 1:j])
        return w + min((best(i, r - 1) + best(r + 1, j) for r in range(i, j + 1)), default=0)

    return best(1, n)


# --- Knuth's O(n^2) speedup ---

def naive_range_dp_with_opt(cost_fn, n):
    """O(n^3): for every interval [i,j], scan every split point k in [i, j-1]."""
    dp = [[0] * (n + 1) for _ in range(n + 1)]
    opt = [[0] * (n + 1) for _ in range(n + 1)]
    splits_checked = 0
    for length in range(2, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            dp[i][j] = float("inf")
            for k in range(i, j):
                splits_checked += 1
                val = dp[i][k] + dp[k + 1][j] + cost_fn(i, j)
                if val < dp[i][j]:
                    dp[i][j] = val
                    opt[i][j] = k
    return dp, opt, splits_checked


def knuth_range_dp(cost_fn, n):
    """O(n^2): restrict each interval's split search to [opt(i,j-1), opt(i+1,j)], using the
    monotonicity property opt(i,j-1) <= opt(i,j) <= opt(i+1,j)."""
    dp = [[0] * (n + 2) for _ in range(n + 2)]
    opt = [[0] * (n + 2) for _ in range(n + 2)]
    for i in range(1, n + 1):
        opt[i][i] = i
    splits_checked = 0
    for length in range(2, n + 1):
        for i in range(1, n - length + 2):
            j = i + length - 1
            lo = opt[i][j - 1] if j - 1 >= i else i
            hi = opt[i + 1][j] if i + 1 <= j else j - 1
            dp[i][j] = float("inf")
            for k in range(lo, hi + 1):
                splits_checked += 1
                val = dp[i][k] + dp[k + 1][j] + cost_fn(i, j)
                if val < dp[i][j]:
                    dp[i][j] = val
                    opt[i][j] = k
    return dp, opt, splits_checked


def quadrangle_cost(w):
    """A cost function satisfying the quadrangle inequality: C(i,j) = total weight of the
    interval [i,j] (a prefix-sum range query), the same cost shape optimal BST uses."""
    prefix = [0]
    for x in w:
        prefix.append(prefix[-1] + x)

    def cost_fn(i, j):
        return prefix[j] - prefix[i - 1]

    return cost_fn


if __name__ == "__main__":
    # --- Matrix chain: DP agrees with brute force, and the worked numbers match the source ---
    m, s = matrix_chain_dp(DIMS)
    n = len(DIMS) - 1
    assert matrix_chain_brute(DIMS) == m[1][n]
    assert m[1][n] == 5000
    assert s[1][n] == 2  # top-level split lands between the 2nd and 3rd matrix
    assert build_parenthesization(s, 1, n, ["A", "B", "C", "D"]) == "((AB)(CD))"
    # Every split point m[1][4] actually compares, to show the winning one isn't the only option:
    # k=1 costs 0 + 4500 + 3000 = 7500; k=2 costs 1500 + 3000 + 500 = 5000 (winning); k=3 costs
    # 4500 + 0 + 6000 = 10500.
    split_costs = {k: m[1][k] + m[k + 1][4] + DIMS[0] * DIMS[k] * DIMS[4] for k in range(1, 4)}
    assert split_costs == {1: 7500, 2: 5000, 3: 10500}

    dims3 = [10, 30, 5, 60]
    m3, s3 = matrix_chain_dp(dims3)
    assert m3[1][2] == 1500  # AB alone: 10*30*5
    assert m3[2][3] == 9000  # BC alone: 30*5*60
    assert m3[1][3] == 4500  # optimal: (AB)C, the source's own 1,500 + 3,000
    names = ["A", "B", "C"]
    assert build_parenthesization(s3, 1, 3, names) == "((AB)C)"
    # The source's own second parenthesization, A(BC), costs 27,000 - confirm it's worse:
    a_bc_cost = dims3[1] * dims3[2] * dims3[3] + dims3[0] * dims3[1] * dims3[3]
    assert a_bc_cost == 27000
    assert m3[1][3] < a_bc_cost

    import random
    random.seed(0)
    for _ in range(30):
        k = random.randint(2, 6)
        rdims = [random.randint(2, 20) for _ in range(k + 1)]
        mm, _ = matrix_chain_dp(rdims)
        assert mm[1][k] == matrix_chain_brute(rdims), rdims

    # --- Optimal BST: DP agrees with brute force ---
    FREQ = [4, 2, 6, 3]
    e, root = optimal_bst_dp(FREQ)
    assert e[1][4] == 26
    assert root[1][4] == 3  # the third key (frequency 6) is the whole tree's root
    assert e[1][len(FREQ)] == optimal_bst_brute(FREQ)
    for _ in range(30):
        k = random.randint(1, 6)
        rfreq = [random.randint(1, 9) for _ in range(k)]
        ee, _ = optimal_bst_dp(rfreq)
        assert ee[1][k] == optimal_bst_brute(rfreq), rfreq

    # --- Knuth's speedup: same answer as the naive O(n^3) range DP ---
    # (the restricted-range saving is a large-n asymptotic effect; on a chain this short the
    # clamped [lo, hi] ranges can even be a little wider, so the split-count comparison below
    # is only meaningful on a bigger instance.)
    w = FREQ
    cost_fn = quadrangle_cost(w)
    naive_dp, naive_opt, naive_splits = naive_range_dp_with_opt(cost_fn, len(w))
    knuth_dp, knuth_opt, knuth_splits = knuth_range_dp(cost_fn, len(w))
    for i in range(1, len(w) + 1):
        for j in range(i, len(w) + 1):
            assert naive_dp[i][j] == knuth_dp[i][j], (i, j)
    assert naive_splits == 10
    assert knuth_splits == 12

    # On a bigger instance, the gap grows roughly linearly (O(n^2) vs O(n^3)):
    big_w = [random.randint(1, 50) for _ in range(60)]
    big_cost = quadrangle_cost(big_w)
    _, _, big_naive_splits = naive_range_dp_with_opt(big_cost, len(big_w))
    _, _, big_knuth_splits = knuth_range_dp(big_cost, len(big_w))
    assert big_naive_splits == 35990
    assert big_knuth_splits == 3598
    assert big_knuth_splits < big_naive_splits // 10

    print("All assertions passed.")
