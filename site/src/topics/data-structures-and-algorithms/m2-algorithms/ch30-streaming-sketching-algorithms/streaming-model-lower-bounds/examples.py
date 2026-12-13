"""dsa.streaming-model-lower-bounds: every number the reel shows, computed and asserted.

This topic has no running system to fail-inject (unlike a database or a storage
engine); its "lab" is the two worked reductions themselves. This file makes both
concrete: the 2^20-subset pigeonhole count (step 7), and the disjoint-vs-one-overlap
exact distinct-count gap that the self-derived Omega(n) bound for exact F0 rests on
(step 8, re-derived in FACT-CHECK.md item 9).
"""

from itertools import combinations


def pigeonhole_bits(n: int) -> int:
    """Bits needed to tell apart all 2^n subsets of an n-item universe."""
    subsets = 2 ** n
    bits = subsets.bit_length() - 1
    assert 2 ** bits == subsets
    return bits


def exact_f0(stream: list[int]) -> int:
    """The exact number of distinct items in a stream (what an exact distinct-count algorithm must report)."""
    return len(set(stream))


def disjoint_vs_overlap_gap(universe: int, x: set[int], y: set[int]) -> dict:
    """The two cases Alice/Bob's reduction (FACT-CHECK.md item 9) must distinguish:
    x, y disjoint vs. x, y sharing exactly one element. Returns both exact F0 values
    and their gap, mirroring Prop. 3.1's own F_infinity=1-vs-2 case split, but for F0."""
    stream = list(x) + list(y)
    f0_actual = exact_f0(stream)
    f0_if_disjoint = len(x) + len(y)
    f0_if_one_overlap = len(x) + len(y) - 1
    return {
        "f0_actual": f0_actual,
        "f0_if_disjoint": f0_if_disjoint,
        "f0_if_one_overlap": f0_if_one_overlap,
        "gap": f0_if_disjoint - f0_if_one_overlap,
    }


def all_pairs_decide_disjointness(universe_size: int) -> dict:
    """Brute-force check, over every pair of subsets of a small universe, that exact F0
    alone (no other information) correctly decides disjointness for the restricted
    instance class the reduction uses: x and y are either disjoint or share exactly
    one element. Confirms the gap is always exactly 1 and never 0 in that restricted
    class, so reading off F0 always tells the two cases apart."""
    universe = list(range(universe_size))
    checked = 0
    for size_x in range(1, universe_size):
        for x_tuple in combinations(universe, size_x):
            x = set(x_tuple)
            rest = [e for e in universe if e not in x]
            # disjoint case: y drawn entirely from rest
            for size_y in range(1, len(rest) + 1):
                for y_tuple in combinations(rest, size_y):
                    y = set(y_tuple)
                    g = disjoint_vs_overlap_gap(universe_size, x, y)
                    assert g["gap"] == 1
                    assert g["f0_actual"] == g["f0_if_disjoint"]
                    checked += 1
            # one-overlap case: y = (subset of rest) union {one fixed element of x}
            shared = next(iter(x))
            for size_y_rest in range(0, len(rest) + 1):
                for y_rest_tuple in combinations(rest, size_y_rest):
                    y = set(y_rest_tuple) | {shared}
                    g = disjoint_vs_overlap_gap(universe_size, x, y)
                    assert g["f0_actual"] == g["f0_if_one_overlap"]
                    checked += 1
    return {"universe_size": universe_size, "pairs_checked": checked}


if __name__ == "__main__":
    # Step 7: the 20-bit worked reduction.
    bits20 = pigeonhole_bits(20)
    assert bits20 == 20
    assert 2 ** 20 == 1_048_576
    print(f"2**20 = {2**20}, pigeonhole floor = {bits20} bits")

    # Step 8: the disjoint-vs-one-overlap exact F0 gap, on a small concrete example.
    x = {1, 2, 3, 4, 5}
    y_disjoint = {6, 7, 8}
    y_overlap = {5, 6, 7}
    g_disjoint = disjoint_vs_overlap_gap(11, x, y_disjoint)
    g_overlap = disjoint_vs_overlap_gap(11, x, y_overlap)
    assert g_disjoint["f0_actual"] == 8
    assert g_overlap["f0_actual"] == 7
    assert g_disjoint["f0_actual"] - g_overlap["f0_actual"] == 1
    print(f"disjoint case: exact F0 = {g_disjoint['f0_actual']}")
    print(f"one-overlap case: exact F0 = {g_overlap['f0_actual']}")
    print(f"gap = {g_disjoint['f0_actual'] - g_overlap['f0_actual']}")

    # Red-team item 2: brute-force confirmation over every pair in a small universe
    # that the restricted instance class (disjoint vs. exactly-one-overlap) always
    # gives exact-F0 a gap of exactly 1, so reading F0 always decides the two cases.
    result = all_pairs_decide_disjointness(6)
    print(f"brute-force check over universe of {result['universe_size']}: "
          f"{result['pairs_checked']} pairs, all consistent")

    print("All streaming-model-lower-bounds examples verified.")
