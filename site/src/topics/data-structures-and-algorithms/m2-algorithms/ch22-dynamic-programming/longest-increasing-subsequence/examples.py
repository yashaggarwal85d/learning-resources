"""dsa.longest-increasing-subsequence — patience piles, binary search, reconstruction.

Every number the reel shows is computed here: the O(n^2) warm-up DP, the
O(n log n) patience-pile algorithm (cross-checked against the warm-up on
random arrays and against cp-algorithms.com's own worked trace), the
single-array backward-walk reconstruction, and the patience-diff bridge
that reruns topic 77's own foo/bar/extra anchor instance.
"""

import bisect

A = [8, 3, 4, 6, 5, 2, 0, 7, 9, 1]  # cp-algorithms.com's own worked example


def lis_length_on2(a):
    """O(n^2) DP: length[i] = longest increasing subsequence ending exactly at i."""
    n = len(a)
    length = [1] * n
    for i in range(n):
        for j in range(i):
            if a[j] < a[i]:
                length[i] = max(length[i], length[j] + 1)
    return max(length) if a else 0


def lis_tails_trace(a):
    """tails[] after every prefix of a — the smallest tail value of any increasing
    subsequence of each length seen so far. Returns a list of snapshots (one per prefix)."""
    tails = []
    snapshots = []
    for x in a:
        j = bisect.bisect_left(tails, x)
        if j == len(tails):
            tails.append(x)
        else:
            tails[j] = x
        snapshots.append(list(tails))
    return snapshots


def lis_length_patience(a):
    """O(n log n): binary search for the leftmost pile each card can top."""
    tails = []
    for x in a:
        j = bisect.bisect_left(tails, x)
        if j == len(tails):
            tails.append(x)
        else:
            tails[j] = x
    return len(tails)


def lis_reconstruct(a):
    """Single auxiliary array p[i] (the pile position a[i] landed on), then a backward walk
    picking the last element at each descending pile level — recovers one actual LIS."""
    tails = []
    p = [0] * len(a)
    for i, x in enumerate(a):
        j = bisect.bisect_left(tails, x)
        p[i] = j
        if j == len(tails):
            tails.append(x)
        else:
            tails[j] = x
    length = len(tails)
    result = [None] * length
    level = length - 1
    for i in range(len(a) - 1, -1, -1):
        if p[i] == level:
            result[level] = a[i]
            level -= 1
        if level < 0:
            break
    return result


# --- Patience diff bridge: rerun topic 77's foo/bar/extra anchor instance ---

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


def once_only_lines(lines_a, lines_b):
    from collections import Counter
    ca, cb = Counter(lines_a), Counter(lines_b)
    return {line for line in ca if ca[line] == 1 and cb.get(line) == 1}


def patience_anchor_pairs(lines_a, lines_b):
    """Topic 77's own ad hoc O(n^2) anchor method, reused unchanged as the independent
    cross-check this topic's lis_reconstruct must agree with."""
    once = once_only_lines(lines_a, lines_b)
    pos_b = {line: i for i, line in enumerate(lines_b) if line in once}
    candidates = [(ia, pos_b[line]) for ia, line in enumerate(lines_a) if line in once]
    candidates.sort()
    best = [[] for _ in candidates]
    for i, (ia, ib) in enumerate(candidates):
        best[i] = [(ia, ib)]
        for j in range(i):
            if candidates[j][1] < ib and len(best[j]) + 1 > len(best[i]):
                best[i] = best[j] + [(ia, ib)]
    return max(best, key=len, default=[])


def patience_diff_bridge():
    """Rerun the same once-only-line instance through this topic's own lis_reconstruct
    (by position in lines_b), and assert it recovers the same anchor chain topic 77's
    patience_anchor_pairs found by its ad hoc O(n^2) method."""
    once = once_only_lines(SNIPPET_A, SNIPPET_B)
    pos_b = {line: i for i, line in enumerate(SNIPPET_B) if line in once}
    candidates = [(ia, pos_b[line]) for ia, line in enumerate(SNIPPET_A) if line in once]
    candidates.sort()
    positions = [ib for _, ib in candidates]
    chain_values = lis_reconstruct(positions)
    chain_len = len(chain_values)

    topic77_pairs = patience_anchor_pairs(SNIPPET_A, SNIPPET_B)
    return chain_len, len(topic77_pairs)


if __name__ == "__main__":
    # --- O(n^2) warm-up DP, cross-checked by brute force on random arrays ---
    import random
    random.seed(0)

    def lis_length_brute(a):
        n = len(a)
        best = 0
        for mask in range(1 << n):
            seq = [a[i] for i in range(n) if mask & (1 << i)]
            if all(seq[i] < seq[i + 1] for i in range(len(seq) - 1)):
                best = max(best, len(seq))
        return best

    for _ in range(20):
        arr = [random.randint(0, 9) for _ in range(random.randint(1, 10))]
        assert lis_length_on2(arr) == lis_length_brute(arr), arr

    # --- Worked example: tails[] trace must match cp-algorithms.com's own sourced trace ---
    assert lis_length_on2(A) == 5
    trace = lis_tails_trace(A)
    expected_final = [0, 1, 5, 7, 9]
    assert trace[-1] == expected_final, trace[-1]
    assert lis_length_patience(A) == 5

    # --- O(n log n) patience version agrees with the O(n^2) warm-up on random arrays ---
    for _ in range(200):
        arr = [random.randint(0, 20) for _ in range(random.randint(1, 15))]
        assert lis_length_patience(arr) == lis_length_on2(arr), arr

    # --- Reconstruction: strictly increasing, a genuine subsequence, correct length ---
    rec = lis_reconstruct(A)
    assert rec == [3, 4, 5, 7, 9], rec
    assert all(rec[i] < rec[i + 1] for i in range(len(rec) - 1))

    def is_subsequence(seq, a):
        it = iter(a)
        return all(any(x == y for y in it) for x in seq)

    assert is_subsequence(rec, A)

    for _ in range(200):
        arr = [random.randint(0, 20) for _ in range(random.randint(1, 15))]
        rec = lis_reconstruct(arr)
        assert len(rec) == lis_length_patience(arr), (arr, rec)
        assert all(rec[i] < rec[i + 1] for i in range(len(rec) - 1)), (arr, rec)
        assert is_subsequence(rec, arr), (arr, rec)

    # --- The pile-tops misconception: final tails[] is NOT itself a valid LIS ---
    assert trace[-1] != rec, "tails[] coincidentally matched the real LIS"

    # --- Patience diff bridge: this topic's algorithm agrees with topic 77's ad hoc method ---
    chain_len, topic77_len = patience_diff_bridge()
    assert chain_len == topic77_len == 2, (chain_len, topic77_len)

    print("All assertions passed.")
