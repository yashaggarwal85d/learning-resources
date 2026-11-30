"""Exchange arguments and matroids: a generic GREEDYBASIS run on Chapter 19's own
graphic matroid (checked against that chapter's own Kruskal result), the coin-change
counter-example on {1, 3, 4} for 6 cents (checked by brute force, plus two more targets
for the red-team pass), the 0/1 knapsack counter-example (re-derived, replacing
CHAPTER.md's unchecked numbers after they turned out not to fail greedy), and a direct
witness that the coin-change "stays under budget" family is not a matroid.
"""

import itertools

# ---------------------------------------------------------------------------
# GREEDYBASIS, generic: sort the ground set by weight, keep anything that stays
# independent. Erickson's Theorem 1: optimal on any matroid, any weight function,
# when sorted in DEcreasing weight order (maximum-weight basis).
# ---------------------------------------------------------------------------


def greedy_basis(ground_set, weight, is_independent, descending=True):
    order = sorted(ground_set, key=lambda x: weight(x), reverse=descending)
    chosen = []
    for x in order:
        if is_independent(chosen + [x]):
            chosen.append(x)
    return chosen


# ---------------------------------------------------------------------------
# The graphic matroid of Chapter 19's own 6-vertex, 10-edge graph: edges are the
# ground set, a set of edges is independent iff it has no cycle. Minimum spanning
# tree is GREEDYBASIS run in ASCENDING weight order on this same matroid -- not a
# different (cographic) matroid, just the identical algorithm with weights read
# the other way (equivalent to negating every weight and sorting descending,
# since the independence test never looks at weight).
# ---------------------------------------------------------------------------

VERTICES = ["A", "B", "C", "D", "E", "F"]
EDGES = [  # identical to dsa.cut-property-kruskal-s's own edge list -- reused, not re-derived
    ("A", "B", 4),
    ("A", "C", 2),
    ("A", "B", 7),
    ("B", "C", 3),
    ("B", "D", 5),
    ("C", "D", 1),
    ("C", "E", 6),
    ("D", "E", 2),
    ("D", "F", 8),
    ("E", "F", 3),
]


def is_acyclic(edges):
    parent = {v: v for v in VERTICES}

    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x

    for u, v, _ in edges:
        ru, rv = find(u), find(v)
        if ru == rv:
            return False
        parent[ru] = rv
    return True


greedy_mst = greedy_basis(EDGES, weight=lambda e: e[2], is_independent=is_acyclic, descending=False)
greedy_mst_weight = sum(w for _, _, w in greedy_mst)
assert len(greedy_mst) == 5  # a spanning tree on 6 vertices has exactly 5 edges
assert greedy_mst_weight == 11  # the exact weight dsa.cut-property-kruskal-s's own Kruskal run reaches
assert is_acyclic(greedy_mst)

# ---------------------------------------------------------------------------
# Coin-change on {1, 3, 4}: the exact counter-example at target 6 (CHAPTER.md's
# planned instance, confirmed against the Klappenecker slides), plus the red-team
# check at two more targets to show 6 isn't a fluke but also isn't "always worse".
# ---------------------------------------------------------------------------

COINS = [4, 3, 1]


def greedy_change(coins, target):
    remaining = target
    used = []
    for c in sorted(coins, reverse=True):
        while remaining >= c:
            used.append(c)
            remaining -= c
    assert remaining == 0
    return used


def min_coins_brute_force(coins, target):
    best = None
    # bounded search: no more coins than the target (using only 1s)
    for k in range(1, target + 1):
        for combo in itertools.combinations_with_replacement(coins, k):
            if sum(combo) == target:
                if best is None or k < len(best):
                    best = list(combo)
                break
        if best is not None and len(best) == k:
            break
    return best


greedy_6 = greedy_change(COINS, 6)
optimal_6 = min_coins_brute_force(COINS, 6)
assert greedy_6 == [4, 1, 1]
assert len(greedy_6) == 3  # greedy's own count: three coins
assert sorted(optimal_6, reverse=True) == [3, 3]
assert len(optimal_6) == 2  # the true optimum: two coins
assert len(greedy_6) > len(optimal_6)  # the counter-example: greedy is strictly worse

# Red team: is target 6 a fluke, or does greedy fail "in general" as the source claims?
greedy_9, optimal_9 = greedy_change(COINS, 9), min_coins_brute_force(COINS, 9)
assert len(greedy_9) == 3 and len(optimal_9) == 3  # 4+4+1 vs 3+3+3: a tie here, not a counter-example
greedy_7, optimal_7 = greedy_change(COINS, 7), min_coins_brute_force(COINS, 7)
assert len(greedy_7) == 2 and len(optimal_7) == 2  # 4+3: greedy is already optimal at 7
# Conclusion checked, not assumed: greedy is not ALWAYS worse, but 6 is a genuine, minimal
# counter-example where it strictly is -- that is the only claim the reel makes.

# ---------------------------------------------------------------------------
# 0/1 knapsack: CHAPTER.md's planned instance, re-checked against the REAL
# greedy-by-ratio algorithm (take each item, in ratio order, that still fits --
# not just the single best-ratio item alone).
# ---------------------------------------------------------------------------


def greedy_by_ratio(items, capacity):
    """items: list of (name, weight, value). Takes each item in ratio order that still fits."""
    order = sorted(items, key=lambda it: it[2] / it[1], reverse=True)
    taken, remaining = [], capacity
    for name, w, v in order:
        if w <= remaining:
            taken.append(name)
            remaining -= w
    return taken, remaining


def knapsack_optimum(items, capacity):
    best = None
    for r in range(len(items) + 1):
        for combo in itertools.combinations(items, r):
            w = sum(it[1] for it in combo)
            v = sum(it[2] for it in combo)
            if w <= capacity and (best is None or v > best[0]):
                best = (v, w, [it[0] for it in combo])
    return best


PLANNED_ITEMS = [("P1", 6, 30), ("P2", 5, 24), ("P3", 4, 18)]
planned_taken, planned_remaining = greedy_by_ratio(PLANNED_ITEMS, 10)
planned_value = sum(v for n, w, v in PLANNED_ITEMS if n in planned_taken)
planned_optimum = knapsack_optimum(PLANNED_ITEMS, 10)
# CHAPTER.md's own plan assumed greedy picks only P1 for 30. The real algorithm doesn't stop
# there: with 4 units left after P1, P3 (weight 4) still fits, so greedy actually reaches the
# true optimum here. This is the fact-check finding recorded in FACT-CHECK.md: no counter-example.
assert sorted(planned_taken) == ["P1", "P3"]
assert planned_value == 48
assert planned_optimum == (48, 10, ["P1", "P3"])
assert planned_value == planned_optimum[0]  # confirms: the planned instance does NOT fail greedy

# Corrected instance, actually verified to defeat greedy-by-ratio:
ITEMS = [("A", 6, 30), ("B", 5, 21), ("C", 5, 21)]
CAPACITY = 10
greedy_taken, greedy_remaining = greedy_by_ratio(ITEMS, CAPACITY)
greedy_value = sum(v for n, w, v in ITEMS if n in greedy_taken)
true_optimum = knapsack_optimum(ITEMS, CAPACITY)
assert greedy_taken == ["A"]  # greedy stops after A: neither B (5) nor C (5) fits in the 4 left
assert greedy_value == 30
assert greedy_remaining == 4
assert true_optimum == (42, 10, ["B", "C"])
assert greedy_value < true_optimum[0]  # the real counter-example: 30 against 42
assert true_optimum[0] - greedy_value == 12  # the exact gap the reel's takeaway states

# ---------------------------------------------------------------------------
# A direct witness that coin-change's "stays under budget" family is not a matroid:
# two maximal independent sets (no more coins fit under the budget) of different
# sizes, which the exchange property forbids (every basis has equal size).
# ---------------------------------------------------------------------------

BUDGET = 6


def is_under_budget(multiset):
    return sum(multiset) <= BUDGET


def is_maximal_under_budget(multiset, coins=(4, 3, 1)):
    if not is_under_budget(multiset):
        return False
    return all(not is_under_budget(list(multiset) + [c]) for c in coins)


six_ones = [1, 1, 1, 1, 1, 1]
two_threes = [3, 3]
assert is_maximal_under_budget(six_ones)
assert is_maximal_under_budget(two_threes)
assert len(six_ones) != len(two_threes)  # two maximal independent sets, sizes 6 and 2:
# a matroid's exchange property forces every basis to the same size, so this family
# (unlimited coin supply, "total at most 6") cannot be a matroid.

if __name__ == "__main__":
    print(f"Graphic matroid GREEDYBASIS (ascending order) reaches weight {greedy_mst_weight} with {len(greedy_mst)} edges, matching Kruskal's own result.")
    print(f"Coins {{1,3,4}} for 6: greedy uses {len(greedy_6)} coins {greedy_6}; optimal uses {len(optimal_6)} coins {optimal_6}.")
    print(f"Knapsack (A,B,C)=({ITEMS}), capacity {CAPACITY}: greedy reaches {greedy_value}; true optimum is {true_optimum[0]} via {true_optimum[2]}.")
    print(f"Maximal under-budget sets of sizes {len(six_ones)} and {len(two_threes)} witness the coin family is not a matroid.")
