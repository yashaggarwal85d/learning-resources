"""
dsa.dp-state-design — running example: maximum sum of non-adjacent array elements
("house robber"), chosen over the chapter plan's rod-cutting/climbing-stairs suggestion
because it gives a clean argmax reconstruction (which houses) and a clean rolling-array
story (only the last two totals ever matter), matching MIT 6.006 Lecture 19's own
Fibonacci space-reduction point. Recorded in OUTLINE.md under "Changes from the chapter
plan".

Every number this topic's reel shows is asserted here first.
"""

import itertools
import time

VALUES = [6, 2, 9, 4, 5, 8, 3, 7]
N = len(VALUES)

# ---------------------------------------------------------------------------
# Naive exponential recursion: at each house, either skip it or take it (and
# skip the next one). Counts calls to show the blow-up is real, not asserted.
# ---------------------------------------------------------------------------

call_count = 0


def naive(i):
    global call_count
    call_count += 1
    if i < 0:
        return 0
    if i == 0:
        return VALUES[0]
    return max(naive(i - 1), VALUES[i] + naive(i - 2))


call_count = 0
naive_answer = naive(N - 1)
naive_calls = call_count
assert naive_answer == 30
# The same subproblem index recurs: naive(i) is called roughly fib(n-i) times,
# so total calls grow like fib(n) -- exponential, not linear in n.
assert naive_calls > 2 ** (N // 2)

# ---------------------------------------------------------------------------
# Brute force over every valid selection (no two adjacent indices), to cross-
# check the DP answer independently of the recursion above.
# ---------------------------------------------------------------------------


def brute_force(values):
    n = len(values)
    best = 0
    best_set = ()
    for mask in range(1 << n):
        chosen = [i for i in range(n) if mask & (1 << i)]
        if any(b - a == 1 for a, b in zip(chosen, chosen[1:])):
            continue
        total = sum(values[i] for i in chosen)
        if total > best:
            best = total
            best_set = tuple(chosen)
    return best, best_set


brute_answer, brute_set = brute_force(VALUES)
assert brute_answer == 30
assert brute_set == (0, 2, 5, 7)

# ---------------------------------------------------------------------------
# Memoization: top-down recursion plus an explicit cache. Same recurrence as
# naive(), but each state computed once.
# ---------------------------------------------------------------------------

memo_hits = 0


def memoized(i, cache):
    global memo_hits
    if i < 0:
        return 0
    if i in cache:
        memo_hits += 1
        return cache[i]
    if i == 0:
        cache[0] = VALUES[0]
        return cache[0]
    cache[i] = max(memoized(i - 1, cache), VALUES[i] + memoized(i - 2, cache))
    return cache[i]


memo_hits = 0
memo_cache = {}
memo_answer = memoized(N - 1, memo_cache)
assert memo_answer == 30
assert len(memo_cache) == N  # exactly one entry per state: every subproblem solved once

# ---------------------------------------------------------------------------
# Tabulation: bottom-up, filling the table in evaluation order (increasing i).
# Full table kept (needed for reconstruction below).
# ---------------------------------------------------------------------------


def tabulate(values):
    n = len(values)
    table = [0] * n
    table[0] = values[0]
    for i in range(1, n):
        skip = table[i - 1]
        take = values[i] + (table[i - 2] if i >= 2 else 0)
        table[i] = max(skip, take)
    return table


TABLE = tabulate(VALUES)
assert TABLE == [6, 6, 15, 15, 20, 23, 23, 30]
assert TABLE[-1] == 30
assert TABLE[-1] == memo_answer == naive_answer == brute_answer

# ---------------------------------------------------------------------------
# Reconstruction: walk the table backward, re-deriving at each step which of
# "skip i" / "take i" achieved the stored value -- the generic strategy MIT
# 6.006 Lecture 19 and Erickson's Lecture 8 notes both describe (keep the
# decision, then replay it from the end).
# ---------------------------------------------------------------------------


def reconstruct(values, table):
    chosen = []
    i = len(values) - 1
    while i >= 0:
        prev = table[i - 1] if i >= 1 else 0
        take_value = values[i] + (table[i - 2] if i >= 2 else 0)
        if i == 0 or take_value > prev:
            chosen.append(i)
            i -= 2
        else:
            i -= 1
    return tuple(sorted(chosen))


RECONSTRUCTED = reconstruct(VALUES, TABLE)
assert RECONSTRUCTED == (0, 2, 5, 7)
assert sum(VALUES[i] for i in RECONSTRUCTED) == 30
assert RECONSTRUCTED == brute_set

# ---------------------------------------------------------------------------
# Rolling array: the transition for state i only ever looks at i-1 and i-2, so
# keeping the full table is unnecessary for the VALUE alone -- two running
# variables suffice, exactly MIT 6.006 Lecture 19's Fibonacci space point.
# ---------------------------------------------------------------------------


def rolling(values):
    prev2, prev1 = 0, 0
    for i, v in enumerate(values):
        cur = max(prev1, v + prev2) if i > 0 else v
        prev2, prev1 = prev1, cur
    return prev1


ROLLED_ANSWER = rolling(VALUES)
assert ROLLED_ANSWER == 30
assert ROLLED_ANSWER == TABLE[-1]
# But the rolled version has thrown away every row before the last two, so it
# alone cannot run reconstruct() -- confirmed by the fact that reconstruct()
# above needed the FULL table, not just its final two entries.

# ---------------------------------------------------------------------------
# Evaluation order matters: a dependency cycle breaks memoization. Shown on a
# tiny 3-node graph with a negative cycle, mirroring MIT 6.006 Lecture 19's
# own shortest-path warning ("takes infinite time if cycles").
# ---------------------------------------------------------------------------


def has_negative_cycle(edges, n):
    dist = [0] * n
    for _ in range(n):
        updated = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                updated = True
        if not updated:
            return False
    return True


CYCLE_EDGES = [(0, 1, 1), (1, 2, -3), (2, 0, 1)]  # total weight around the cycle: -1
assert has_negative_cycle(CYCLE_EDGES, 3)
assert sum(w for _, _, w in CYCLE_EDGES) == -1

if __name__ == "__main__":
    print(f"naive recursion: {naive_calls} calls for n={N} houses (answer {naive_answer})")
    print(f"memoized: {len(memo_cache)} states computed, {memo_hits} cache hits (answer {memo_answer})")
    print(f"tabulated: {TABLE}")
    print(f"reconstructed houses: {RECONSTRUCTED}, total {sum(VALUES[i] for i in RECONSTRUCTED)}")
    print(f"rolled (O(1) space) answer: {ROLLED_ANSWER}")
    print(f"brute force: {brute_answer} via houses {brute_set}")
    print("All assertions passed.")
