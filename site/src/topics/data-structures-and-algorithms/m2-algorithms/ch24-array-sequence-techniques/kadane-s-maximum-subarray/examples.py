"""Every number this reel shows, independently executed and cross-checked against brute force.

Sources: GeeksforGeeks "Maximum Subarray Sum - Kadane's Algorithm" (the DP recurrence and the
worked instance), cp-algorithms "Search the subsegment with the maximum/minimum sum" (the
1984 attribution, the reset-to-zero formulation, the 2D row-collapsing generalization),
GeeksforGeeks "Maximum Circular Subarray Sum" (the total-minus-minimum reduction and the
all-negative edge case), GeeksforGeeks "Maximum sum rectangle in a 2D matrix" (the worked 2D
instance). See SOURCES.md for the exact quotes and FACT-CHECK.md for the verification record.
"""

import random


def max_subarray(arr):
    """Kadane's algorithm: the best contiguous sum, extend-or-restart at each element."""
    best = arr[0]
    running = arr[0]
    for x in arr[1:]:
        running = max(x, running + x)
        best = max(best, running)
    return best


def max_subarray_brute(arr):
    n = len(arr)
    best = arr[0]
    for l in range(n):
        total = 0
        for r in range(l, n):
            total += arr[r]
            best = max(best, total)
    return best


def max_subarray_with_bounds(arr):
    """Same recurrence, additionally tracking the winning subarray's [l, r] bounds."""
    best = arr[0]
    best_l = best_r = 0
    running = arr[0]
    run_start = 0
    for i in range(1, len(arr)):
        x = arr[i]
        if running + x >= x:
            running = running + x
        else:
            running = x
            run_start = i
        if running > best:
            best = running
            best_l, best_r = run_start, i
    return best, best_l, best_r


def min_subarray(arr):
    """The same recurrence with min in place of max, used by the circular reduction."""
    best = arr[0]
    running = arr[0]
    for x in arr[1:]:
        running = min(x, running + x)
        best = min(best, running)
    return best


def max_circular_subarray(arr):
    """Circular max = total sum - minimum subarray sum, with the all-negative fallback."""
    total = sum(arr)
    ordinary_max = max_subarray(arr)
    minimum = min_subarray(arr)
    if minimum == total:
        # every element is negative: the "minimum subarray" is the whole array, so the
        # reduction would collapse to zero, which is never a valid non-empty subarray sum.
        return ordinary_max
    return max(ordinary_max, total - minimum)


def max_circular_subarray_brute(arr):
    """O(n^2) check of every subarray, including every wrapped (circular) one."""
    n = len(arr)
    best = arr[0]
    for l in range(n):
        total = 0
        length = 0
        i = l
        while length < n:
            total += arr[i % n]
            best = max(best, total)
            i += 1
            length += 1
    return best


def max_submatrix(mat):
    """The 2D reduction: collapse each row range to column sums, run max_subarray on that."""
    n = len(mat)
    m = len(mat[0])
    best = None
    for top in range(n):
        col_sums = [0] * m
        for bottom in range(top, n):
            for j in range(m):
                col_sums[j] += mat[bottom][j]
            candidate = max_subarray(col_sums)
            best = candidate if best is None else max(best, candidate)
    return best


def max_submatrix_brute(mat):
    n = len(mat)
    m = len(mat[0])
    best = None
    for top in range(n):
        for bottom in range(top, n):
            for left in range(m):
                for right in range(left, m):
                    total = sum(mat[i][j] for i in range(top, bottom + 1) for j in range(left, right + 1))
                    best = total if best is None else max(best, total)
    return best


if __name__ == "__main__":
    # 1. Kadane's algorithm, GfG's own worked instance.
    ARR_1D = [2, 3, -8, 7, -1, 2, 3]
    assert max_subarray(ARR_1D) == 11
    assert max_subarray_brute(ARR_1D) == 11
    s, l, r = max_subarray_with_bounds(ARR_1D)
    assert s == 11
    assert sum(ARR_1D[l : r + 1]) == 11
    assert ARR_1D[l : r + 1] == [7, -1, 2, 3]

    # 2. Circular reduction, GfG's own worked instance.
    ARR_CIRC = [8, -8, 9, -9, 10, -11, 12]
    assert sum(ARR_CIRC) == 11
    assert max_subarray(ARR_CIRC) == 12
    assert min_subarray(ARR_CIRC) == -11
    assert max_circular_subarray(ARR_CIRC) == 22
    assert max_circular_subarray_brute(ARR_CIRC) == 22

    # All-negative edge case: the reduction falls back to the ordinary (negative) answer.
    ALL_NEG = [-3, -1, -5, -2]
    assert max_subarray(ALL_NEG) == -1
    assert max_circular_subarray(ALL_NEG) == -1
    assert max_circular_subarray_brute(ALL_NEG) == -1

    # 3. 2D reduction, GfG's own worked instance.
    MAT_2D = [
        [1, 2, -1, -4, -20],
        [-8, -3, 4, 2, 1],
        [3, 8, 10, 1, 3],
        [-4, -1, 1, 7, -6],
    ]
    assert max_submatrix(MAT_2D) == 29

    # Red-team / robustness checks (not shown on screen, verifying the construction itself).
    random.seed(85)
    for _ in range(200):
        n = random.randint(1, 10)
        arr = [random.randint(-10, 10) for _ in range(n)]
        assert max_subarray(arr) == max_subarray_brute(arr)
        s, l, r = max_subarray_with_bounds(arr)
        assert s == max_subarray(arr)
        assert sum(arr[l : r + 1]) == s

    for _ in range(200):
        n = random.randint(1, 8)
        arr = [random.randint(-10, 10) for _ in range(n)]
        assert max_circular_subarray(arr) == max_circular_subarray_brute(arr)

    for _ in range(30):
        n, m = random.randint(1, 4), random.randint(1, 4)
        mat = [[random.randint(-10, 10) for _ in range(m)] for _ in range(n)]
        assert max_submatrix(mat) == max_submatrix_brute(mat)

    # Tie-breaking sanity: an all-zero array, where extend and restart agree at every step.
    assert max_subarray([0, 0, 0]) == 0
    assert max_subarray_brute([0, 0, 0]) == 0

    print("all assertions passed")
