"""dsa.diff-algorithms-myers-patience — Myers' O(ND) edit graph and patience diff.

Every number the reel shows is computed here and cross-checked against an
independent reference (brute-force LCS reconstruction, cross-checked by hand).
"""

A, B = "abcabba", "cbabac"  # Myers 1986's own Figure 1 example


def match_points(a, b):
    """(x,y) 1-indexed points where a[x-1] == b[y-1] — the paper's diagonal edges."""
    return {(x + 1, y + 1) for x, ca in enumerate(a) for y, cb in enumerate(b) if ca == cb}


def lcs_length(a, b):
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[n][m]


def myers_d_and_frontier(a, b):
    """Direct D-path / furthest-reaching-diagonal algorithm (Myers 1986, section 2-3).

    Returns (D, frontier_history) where frontier_history[d] maps diagonal k -> furthest x
    reached by a furthest-reaching d-path, for d = 0..D.
    """
    n, m = len(a), len(b)
    max_d = n + m
    v = {1: 0}  # bootstrap: diagonal k=1 "reaches" x=0 before any d-path is built
    history = []
    for d in range(max_d + 1):
        round_v = {}
        for k in range(-d, d + 1, 2):
            if k == -d:
                x = v[k + 1]
            elif k == d:
                x = v[k - 1] + 1
            elif v[k - 1] < v[k + 1]:
                x = v[k + 1]
            else:
                x = v[k - 1] + 1
            y = x - k
            while x < n and y < m and a[x] == b[y]:
                x, y = x + 1, y + 1
            round_v[k] = x
            if x >= n and y >= m:
                history.append(dict(round_v))
                return d, history
        history.append(dict(round_v))
        v = round_v
    raise AssertionError("no path found")  # pragma: no cover


def myers_d_simple(a, b):
    d, _ = myers_d_and_frontier(a, b)
    return d


def myers_path(a, b):
    """A full vertex path (0,0) -> (N,M) through the edit graph with exactly D non-diagonal
    edges, built from a maximum LCS alignment (any maximum alignment gives a valid D-path,
    since D = N + M - 2*LCS for the insert/delete-only model)."""
    pairs = lcs_alignment(a, b)
    n, m = len(a), len(b)
    path = [(0, 0)]
    x, y = 0, 0
    for ia, ib in pairs:
        while x < ia:
            x += 1
            path.append((x, y))
        while y < ib:
            y += 1
            path.append((x, y))
        x, y = x + 1, y + 1
        path.append((x, y))
    while x < n:
        x += 1
        path.append((x, y))
    while y < m:
        y += 1
        path.append((x, y))
    return path


def brute_insert_delete_distance(a, b):
    """Edit distance using only insert/delete (no substitution) — matches Myers' D exactly."""
    n, m = len(a), len(b)
    return n + m - 2 * lcs_length(a, b)


def wagner_fischer_distance_with_substitution(a, b):
    """The ordinary Wagner-Fischer edit distance (substitution allowed, cost 1) —
    a DIFFERENT number from Myers' D, since Myers' edit graph has no substitution edge."""
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = i
    for j in range(m + 1):
        dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[n][m]


def ond_work_estimate(a, b):
    """Total (diagonal, round) dot-updates the frontier algorithm touches before stopping."""
    d, history = myers_d_and_frontier(a, b)
    return d, sum(len(round_v) for round_v in history)


# --- Patience diff's once-only-line anchor step ---

def once_only_lines(lines_a, lines_b):
    """Lines occurring exactly once in lines_a AND exactly once in lines_b."""
    from collections import Counter
    ca, cb = Counter(lines_a), Counter(lines_b)
    return {line for line in ca if ca[line] == 1 and cb.get(line) == 1}


def patience_anchor_pairs(lines_a, lines_b):
    """Positions (ia, ib) of once-only shared lines, in lines_a's order, restricted to an
    increasing subsequence of lines_b's positions (the LIS step patience diff relies on)."""
    once = once_only_lines(lines_a, lines_b)
    pos_b = {line: i for i, line in enumerate(lines_b) if line in once}
    candidates = [(ia, pos_b[line]) for ia, line in enumerate(lines_a) if line in once]
    candidates.sort()
    # longest increasing subsequence on the ib coordinate, via simple O(n^2) (n is tiny here)
    best = [[] for _ in candidates]
    for i, (ia, ib) in enumerate(candidates):
        best[i] = [(ia, ib)]
        for j in range(i):
            if candidates[j][1] < ib and len(best[j]) + 1 > len(best[i]):
                best[i] = best[j] + [(ia, ib)]
    return max(best, key=len, default=[])


SNIPPET_A = [
    "def foo(x):",
    "    return x + 1",
    "}",
    "def bar(y):",
    "    return y + 2",
    "}",
]
SNIPPET_B = [
    "def extra(w):",
    "    return w",
    "}",
    "def bar(y):",
    "    return y + 2",
    "}",
    "def foo(x):",
    "    return x + 1",
    "}",
]


def lcs_alignment(a, b):
    """One maximum-length common-subsequence alignment, reconstructed by the textbook
    diagonal-first backtrack — the same kind of single optimal path Myers' edit-graph search
    (or any plain LCS-based diff) can return when several equally long alignments exist."""
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    i, j, pairs = n, m, []
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1] and dp[i][j] == dp[i - 1][j - 1] + 1:
            pairs.append((i - 1, j - 1))
            i, j = i - 1, j - 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    pairs.reverse()
    return pairs


def naive_lcs_crosses_braces(a, b):
    """True if the plain LCS alignment matches a's closing brace (line 2, which closes foo())
    to a closing brace in b that belongs to a DIFFERENT function — the exact failure patience
    diff's own post names (matching curly brackets instead of the functions they close)."""
    mapped = dict(lcs_alignment(a, b))
    # In SNIPPET_B, the correct (non-confused) match for a's foo-closing brace (index 2) is
    # b's foo-closing brace (index 8) — foo's own one occurrence in b.
    return mapped.get(2) != 8


def patience_anchors_never_cross_braces(a, b):
    """Patience's anchor set can never reproduce the brace-crossing failure, because '}'
    occurs 3 times in each snippet and is excluded by once_only_lines — the anchors are
    always the unique def/return lines, by construction, whichever LIS subset is chosen."""
    pairs = patience_anchor_pairs(a, b)
    return len(pairs) >= 2 and all(a[ia] != "}" for ia, _ in pairs)


if __name__ == "__main__":
    # --- Edit graph / match points (Figure 1) ---
    mp = match_points(A, B)
    assert len(mp) == 14, mp
    assert lcs_length(A, B) == 4  # matches the paper's own trace length

    # --- Myers' D for the paper's own example ---
    d, history = myers_d_and_frontier(A, B)
    assert d == 5, d
    assert brute_insert_delete_distance(A, B) == 5
    path = myers_path(A, B)
    assert path[0] == (0, 0) and path[-1] == (len(A), len(B))
    non_diag = sum(1 for (x0, y0), (x1, y1) in zip(path, path[1:]) if not (x1 == x0 + 1 and y1 == y0 + 1))
    assert non_diag == 5, (non_diag, path)
    # Distinct from ordinary (substitution-allowed) edit distance, which is smaller:
    assert wagner_fischer_distance_with_substitution(A, B) == 4

    # Cross-check against several random pairs: Myers' D always equals N+M-2*LCS
    import random
    random.seed(0)
    alphabet = "abc"
    for _ in range(50):
        ra = "".join(random.choice(alphabet) for _ in range(random.randint(1, 10)))
        rb = "".join(random.choice(alphabet) for _ in range(random.randint(1, 10)))
        assert myers_d_simple(ra, rb) == brute_insert_delete_distance(ra, rb), (ra, rb)

    # --- O(ND) advantage, numerically, on a bigger synthetic pair ---
    base = "ACGTACGTAC" * 60  # length 600
    changed = list(base)
    import random as rnd
    rnd.seed(1)
    positions = rnd.sample(range(len(changed)), 6)
    for p in positions:
        changed[p] = "X"
    big_a, big_b = base, "".join(changed)
    big_d, big_work = ond_work_estimate(big_a, big_b)
    assert big_d == 12, big_d  # 6 substitutions = 6 deletes + 6 inserts in Myers' model
    full_table_cells = len(big_a) * len(big_b)
    assert big_work < full_table_cells // 50, (big_work, full_table_cells)

    # --- Patience diff anchors correctly where a plain minimal diff crosses braces ---
    assert naive_lcs_crosses_braces(SNIPPET_A, SNIPPET_B)
    assert patience_anchors_never_cross_braces(SNIPPET_A, SNIPPET_B)

    print("All assertions passed.")
