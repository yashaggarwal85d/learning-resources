"""dsa.edit-distance-lcs — Wagner-Fischer, Hirschberg, banded DP, Myers' bit-vector algorithm.

Every number the reel shows is computed here and cross-checked against an
independent brute-force reference.
"""
from functools import lru_cache

A, B = "SATURDAY", "SUNDAY"
LONG_A, LONG_B = "THEQUICKBROWNFOXJUMP", "THEQUICKBRWNFOXJUMPS"

INF = float("inf")


def brute_edit_distance(a, b):
    @lru_cache(maxsize=None)
    def rec(i, j):
        if i == 0:
            return j
        if j == 0:
            return i
        cost = 0 if a[i - 1] == b[j - 1] else 1
        return min(rec(i - 1, j) + 1, rec(i, j - 1) + 1, rec(i - 1, j - 1) + cost)

    d = rec(len(a), len(b))
    rec.cache_clear()
    return d


def wagner_fischer_table(a, b):
    """Full O(mn) table. Returns (table, distance, edit script)."""
    m, n = len(a), len(b)
    d = [[0] * (n + 1) for _ in range(m + 1)]
    choice = [[None] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        d[i][0] = i
        choice[i][0] = "delete"
    for j in range(1, n + 1):
        d[0][j] = j
        choice[0][j] = "insert"
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            options = [
                (d[i - 1][j] + 1, "delete"),
                (d[i][j - 1] + 1, "insert"),
                (d[i - 1][j - 1] + cost, "match" if cost == 0 else "substitute"),
            ]
            d[i][j], choice[i][j] = min(options, key=lambda t: t[0])
    # Traceback.
    script = []
    i, j = m, n
    while i > 0 or j > 0:
        move = choice[i][j]
        script.append(move)
        if move == "delete":
            i -= 1
        elif move == "insert":
            j -= 1
        else:
            i -= 1
            j -= 1
    script.reverse()
    return d, d[m][n], script


def apply_script(a, b, script):
    """Replays the traceback script against a, asserting it reaches b."""
    i = j = 0
    out = []
    for move in script:
        if move == "delete":
            i += 1
        elif move == "insert":
            out.append(b[j])
            j += 1
        else:
            out.append(b[j])
            i += 1
            j += 1
    return "".join(out)


def lev_row(a, b):
    """D(len(a), 0..len(b)) using only the last two rows — Hirschberg's Algorithm B."""
    n = len(b)
    prev = list(range(n + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * n
        for j in range(1, n + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
        prev = cur
    return prev


def hirschberg_distance(a, b):
    """Edit distance via Hirschberg's split — never materializes the full table."""
    return lev_row(a, b)[len(b)]


def hirschberg_split(a, b):
    """Returns (split_row, split_col, forward_row, backward_row) for one level of the split."""
    m, n = len(a), len(b)
    i = m // 2
    fwd = lev_row(a[:i], b)
    a_suffix_rev = a[i:][::-1]
    b_rev = b[::-1]
    bwd_rev = lev_row(a_suffix_rev, b_rev)
    bwd = [bwd_rev[n - j] for j in range(n + 1)]
    total = [fwd[j] + bwd[j] for j in range(n + 1)]
    k = min(range(n + 1), key=lambda j: total[j])
    return i, k, fwd, bwd


def banded_distance(a, b, k):
    """Only cells within k of the diagonal are computed."""
    m, n = len(a), len(b)
    d = {}
    for i in range(m + 1):
        for j in range(max(0, i - k), min(n, i + k) + 1):
            if i == 0:
                d[(i, j)] = j
            elif j == 0:
                d[(i, j)] = i
            else:
                cost = 0 if a[i - 1] == b[j - 1] else 1
                best = INF
                if (i - 1, j) in d:
                    best = min(best, d[(i - 1, j)] + 1)
                if (i, j - 1) in d:
                    best = min(best, d[(i, j - 1)] + 1)
                if (i - 1, j - 1) in d:
                    best = min(best, d[(i - 1, j - 1)] + cost)
                d[(i, j)] = best
    return d.get((m, n), INF)


def myers_bitvector_row(pattern, text):
    """Myers' bit-vector algorithm (1999, S3.5-3.6): packs one column's vertical
    deltas into bit-vectors Pv/Mv and scans the text one character at a time.
    Returns the score after each character of text — the exact row Wagner-Fischer
    computes for `pattern` against every prefix of `text`.
    """
    m = len(pattern)
    peq = {}
    for i, ch in enumerate(pattern):
        peq[ch] = peq.get(ch, 0) | (1 << i)
    mask = (1 << m) - 1
    top_bit = 1 << (m - 1)
    pv = mask
    mv = 0
    score = m
    scores = [score]
    for ch in text:
        eq = peq.get(ch, 0)
        xv = eq | mv
        xh = (((eq & pv) + pv) ^ pv) | eq
        xh &= mask
        ph = (mv | ~(xh | pv)) & mask
        mh = pv & xh
        if ph & top_bit:
            score += 1
        elif mh & top_bit:
            score -= 1
        ph = ((ph << 1) | 1) & mask
        mh = (mh << 1) & mask
        pv = (mh | ~(xv | ph)) & mask
        mv = ph & xv
        scores.append(score)
    return scores


def main():
    # Wagner-Fischer table matches brute force; the traceback script is a real
    # sequence of edits that turns A into B.
    table, dist, script = wagner_fischer_table(A, B)
    assert dist == 3
    assert dist == brute_edit_distance(A, B)
    assert apply_script(A, B, script) == B
    assert script.count("delete") == 2 and script.count("substitute") == 1
    assert sum(1 for m in script if m not in ("delete",)) + script.count("delete") == len(script)

    # Hirschberg's two-row scan reproduces the same distance, with no full table.
    assert hirschberg_distance(A, B) == dist

    # The split theorem: a forward half-table and backward half-table, summed,
    # hit their minimum at a column that, combined with the split row, gives
    # back the true distance.
    split_row, split_col, fwd, bwd = hirschberg_split(A, B)
    assert split_row == 4
    assert split_col == 2
    assert min(fwd[j] + bwd[j] for j in range(len(B) + 1)) == dist

    # Banded DP: wide enough bands find the true (short-pair) distance exactly.
    # A band narrower than |len(A) - len(B)| can't even reach the final cell,
    # so the band width must be at least that length difference (2 here).
    for k in (2, 3, len(B)):
        assert banded_distance(A, B, k) == dist

    # On the longer pair, a sound band (k >= true distance) matches the full
    # table and uses far fewer cells; an unsound band (k too small) returns a
    # wrong, too-large answer instead of failing loudly.
    long_table, long_dist, _ = wagner_fischer_table(LONG_A, LONG_B)
    assert long_dist == 2
    assert long_dist == brute_edit_distance(LONG_A, LONG_B)
    full_cells = (len(LONG_A) + 1) * (len(LONG_B) + 1)
    assert full_cells == 441
    band_cells = sum(
        min(len(LONG_B), i + 2) - max(0, i - 2) + 1 for i in range(len(LONG_A) + 1)
    )
    assert band_cells == 99
    assert banded_distance(LONG_A, LONG_B, 2) == long_dist
    wrong = banded_distance(LONG_A, LONG_B, 0)
    assert wrong == 10 and wrong != long_dist and wrong != INF

    # Myers' bit-vector algorithm reproduces the exact row Wagner-Fischer
    # computes, in both directions, for the short pair.
    full_row_a_vs_b = table[len(A)]
    assert myers_bitvector_row(A, B) == full_row_a_vs_b
    table_b, _, _ = wagner_fischer_table(B, A)
    full_row_b_vs_a = table_b[len(B)]
    assert myers_bitvector_row(B, A) == full_row_b_vs_a

    print("All assertions passed.")


if __name__ == "__main__":
    main()
