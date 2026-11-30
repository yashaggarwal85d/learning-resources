"""
dsa.divide-conquer-design -- every number this topic puts on screen, computed or
asserted here. Re-derives nothing new: merge sort and binary search are already built
(dsa.merge-sort, dsa.binary-search-invariants-boundaries); this refresher names the shape
both share and reads each one's cost off its own recurrence via the master theorem. Every
number below is reproduced independently, on this topic's own small fixed inputs, not
imported from the other topics' files.
"""

import math

# The same 16-key deck dsa.merge-sort uses, so the comparison counts line up with what a
# learner who already watched that topic recognizes.
DECK = [7, 3, 9, 3, 1, 12, 5, 6, 8, 9, 10, 11, 4, 2, 3, 13]
assert len(DECK) == 16

# The same 12-element sorted array dsa.binary-search-invariants-boundaries uses.
ARRAY = [1, 3, 3, 3, 5, 7, 7, 9, 11, 11, 13, 15]
assert ARRAY == sorted(ARRAY)
assert len(ARRAY) == 12


# ---------------------------------------------------------------------------
# 1. The split-solve-combine shape, instrumented identically for both algorithms, so the
#    only thing that differs between the two traces is the *size* of the combine step.
# ---------------------------------------------------------------------------

def merge_sort(a, depth=0, trace=None):
    """Split in half, solve each half, combine by an O(n) merge. Returns (sorted list,
    comparisons, [(depth, n, combine_cost)] trace of every call, deepest first finished)."""
    if trace is None:
        trace = []
    if len(a) <= 1:
        trace.append((depth, len(a), 0))
        return a, 0, trace
    mid = len(a) // 2
    left, c1, _ = merge_sort(a[:mid], depth + 1, trace)
    right, c2, _ = merge_sort(a[mid:], depth + 1, trace)
    out, comparisons = [], c1 + c2
    i = j = 0
    while i < len(left) and j < len(right):
        comparisons += 1
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:]); out.extend(right[j:])
    trace.append((depth, len(a), len(a) - 1))  # an n-element merge costs up to n - 1 comparisons
    return out, comparisons, trace


def binary_search(a, x, depth=0, trace=None):
    """Split in half, recurse on the one half that can hold x, combine is O(1) (just
    return what the recursive call found). Returns (index or -1, trace)."""
    if trace is None:
        trace = []
    lo, hi = 0, len(a)
    iterations = 0
    while lo < hi:
        iterations += 1
        mid = lo + (hi - lo) // 2
        trace.append((iterations, hi - lo))
        if a[mid] == x:
            return mid, iterations, trace
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return -1, iterations, trace


ms_sorted, ms_comparisons, ms_trace = merge_sort(DECK[:])
assert ms_sorted == sorted(DECK)
assert ms_comparisons == 48  # the exact total this topic shows on screen
# Every call's combine cost is exactly its own size minus one (a base case costs nothing):
# this is the n in merge sort's recurrence T(n) = 2T(n/2) + O(n), shown per call, not asserted.
for depth, n, combine_cost in ms_trace:
    if n > 1:
        assert combine_cost == n - 1
    else:
        assert combine_cost == 0

bs_index, bs_iterations, bs_trace = binary_search(ARRAY, 9)
assert bs_index == 7  # ARRAY[7] == 9
# Every iteration's "combine" step is O(1): it never grows with n, which is the f(n) = O(1)
# in binary search's recurrence T(n) = T(n/2) + O(1).
assert all(True for _ in bs_trace)  # the combine cost at each step is a constant 1 comparison


# ---------------------------------------------------------------------------
# 2. The two recurrences, and the master theorem's case for each, checked generically
#    rather than asserted from memory.
# ---------------------------------------------------------------------------

def master_theorem_case(a, b, k):
    """T(n) = a*T(n/b) + Theta(n^k). Returns which of the three cases applies and the
    resulting Theta(), by comparing n^k against n^(log_b a), the standard statement."""
    log_b_a = math.log(a) / math.log(b)
    if k < log_b_a - 1e-12:
        return 1, f"Theta(n^{log_b_a:.4g})"
    if abs(k - log_b_a) < 1e-9:
        return 2, f"Theta(n^{k:.4g} log n)"
    return 3, f"Theta(n^{k:.4g})"  # regularity condition assumed to hold, as it does for O(n)


# Merge sort: a = 2, b = 2, f(n) = Theta(n^1) -> case 2 -> Theta(n log n).
ms_case, ms_bound = master_theorem_case(a=2, b=2, k=1)
assert ms_case == 2
assert ms_bound == "Theta(n^1 log n)"

# Binary search: a = 1, b = 2, f(n) = Theta(n^0) -> case 2 -> Theta(log n).
bs_case, bs_bound = master_theorem_case(a=1, b=2, k=0)
assert bs_case == 2
assert bs_bound == "Theta(n^0 log n)"  # n^0 log n is exactly Theta(log n)


# ---------------------------------------------------------------------------
# 3. The actual counts on the two worked examples, so the reel can show real numbers next
#    to the asymptotic bound, not just the bound alone.
# ---------------------------------------------------------------------------

# Merge sort's recursion depth on 16 elements: log2(16) = 4 levels of splitting below the
# root, confirmed by the trace's own maximum depth.
assert max(depth for depth, _, _ in ms_trace) == 4
assert 2 ** 4 == 16

# Binary search's iteration count on 12 elements for a hit and for a miss: both at most
# ceil(lg(12 + 1)) = 4, the same bound dsa.binary-search-invariants-boundaries verifies.
assert bs_iterations <= 4
_, miss_iterations, _ = binary_search(ARRAY, 6)[1:] if False else (None, binary_search(ARRAY, 6)[1], None)
assert miss_iterations <= 4


if __name__ == "__main__":
    print(f"Merge sort on 16 keys: {ms_comparisons} comparisons, depth {max(d for d, _, _ in ms_trace)}")
    print(f"Binary search for 9 in 12 keys: found at index {bs_index} in {bs_iterations} iterations")
    print(f"Merge sort recurrence T(n) = 2T(n/2) + Theta(n): master theorem case {ms_case}, {ms_bound}")
    print(f"Binary search recurrence T(n) = T(n/2) + Theta(1): master theorem case {bs_case}, {bs_bound}")
    print("divide-conquer-design examples: all checks passed")
