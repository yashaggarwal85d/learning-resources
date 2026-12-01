"""dsa.prefix-sums-difference-arrays — 1D and 2D prefix sums, prefix XOR (the identical
construction with XOR's self-inverse property in place of addition's subtraction), subarray-sum-
equals-k via a hash map of prefix-sum frequencies, and difference arrays (1D and 2D) for batched
range updates.

Every number the reel shows is computed here: the 1D and 2D prefix-sum, prefix-XOR, and difference-
array algorithms are each cross-checked against a brute-force baseline on both the sources' own
worked instances and randomly generated instances.
"""

import random
from collections import defaultdict


# --- 1D prefix sum ---


def build_prefix_sum(arr):
    pre = [0] * len(arr)
    pre[0] = arr[0]
    for i in range(1, len(arr)):
        pre[i] = pre[i - 1] + arr[i]
    return pre


def range_sum_query(pre, left, right):
    """Sum of arr[left..right] inclusive, in O(1)."""
    if left == 0:
        return pre[right]
    return pre[right] - pre[left - 1]


def range_sum_brute(arr, left, right):
    return sum(arr[left:right + 1])


# --- 2D prefix sum ---


def build_prefix_sum_2d(mat):
    n, m = len(mat), len(mat[0])
    pre = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            top = pre[i - 1][j] if i > 0 else 0
            left = pre[i][j - 1] if j > 0 else 0
            top_left = pre[i - 1][j - 1] if i > 0 and j > 0 else 0
            pre[i][j] = mat[i][j] + top + left - top_left
    return pre


def submatrix_sum_query(pre, r1, c1, r2, c2):
    def p(i, j):
        if i < 0 or j < 0:
            return 0
        return pre[i][j]

    return p(r2, c2) - p(r1 - 1, c2) - p(r2, c1 - 1) + p(r1 - 1, c1 - 1)


def submatrix_sum_brute(mat, r1, c1, r2, c2):
    return sum(mat[i][j] for i in range(r1, r2 + 1) for j in range(c1, c2 + 1))


# --- Prefix XOR ---


def build_prefix_xor(arr):
    px = [0] * len(arr)
    px[0] = arr[0]
    for i in range(1, len(arr)):
        px[i] = px[i - 1] ^ arr[i]
    return px


def range_xor_query(px, left, right):
    if left == 0:
        return px[right]
    return px[right] ^ px[left - 1]


def range_xor_brute(arr, left, right):
    result = 0
    for v in arr[left:right + 1]:
        result ^= v
    return result


# --- Subarray sum equals k (hash map of prefix-sum frequencies) ---


def count_subarrays_sum_k(arr, k):
    freq = defaultdict(int)
    freq[0] = 1
    cur = 0
    count = 0
    for x in arr:
        cur += x
        count += freq[cur - k]
        freq[cur] += 1
    return count


def count_subarrays_sum_k_brute(arr, k):
    n = len(arr)
    count = 0
    for i in range(n):
        s = 0
        for j in range(i, n):
            s += arr[j]
            if s == k:
                count += 1
    return count


# --- 1D difference array ---


def apply_range_updates_1d(arr, ops):
    """ops: list of (l, r, v) meaning add v to arr[l..r] inclusive."""
    n = len(arr)
    diff = [0] * (n + 1)
    for l, r, v in ops:
        diff[l] += v
        diff[r + 1] -= v
    for i in range(1, n):
        diff[i] += diff[i - 1]
    return [arr[i] + diff[i] for i in range(n)]


def apply_range_updates_1d_brute(arr, ops):
    result = list(arr)
    for l, r, v in ops:
        for i in range(l, r + 1):
            result[i] += v
    return result


# --- 2D difference array ---


def apply_rect_updates_2d(mat, ops):
    """ops: list of (v, r1, c1, r2, c2) meaning add v to mat[r1..r2][c1..c2]."""
    n, m = len(mat), len(mat[0])
    diff = [[0] * (m + 1) for _ in range(n + 1)]
    for v, r1, c1, r2, c2 in ops:
        diff[r1][c1] += v
        diff[r2 + 1][c1] -= v
        diff[r1][c2 + 1] -= v
        diff[r2 + 1][c2 + 1] += v
    for i in range(n + 1):
        for j in range(1, m + 1):
            diff[i][j] += diff[i][j - 1]
    for j in range(m + 1):
        for i in range(1, n + 1):
            diff[i][j] += diff[i - 1][j]
    return [[mat[i][j] + diff[i][j] for j in range(m)] for i in range(n)]


def apply_rect_updates_2d_brute(mat, ops):
    n, m = len(mat), len(mat[0])
    result = [row[:] for row in mat]
    for v, r1, c1, r2, c2 in ops:
        for i in range(r1, r2 + 1):
            for j in range(c1, c2 + 1):
                result[i][j] += v
    return result


if __name__ == "__main__":
    # --- 1D prefix sum: GfG's own instance ---
    arr = [4, 2, 1, -1, 3]
    pre = build_prefix_sum(arr)
    assert pre == [4, 6, 7, 6, 9], pre
    assert range_sum_query(pre, 1, 3) == 2, range_sum_query(pre, 1, 3)
    assert range_sum_query(pre, 1, 3) == range_sum_brute(arr, 1, 3)

    rng = random.Random(84)
    for _ in range(20):
        n = rng.randint(1, 30)
        a = [rng.randint(-20, 20) for _ in range(n)]
        p = build_prefix_sum(a)
        left = rng.randint(0, n - 1)
        right = rng.randint(left, n - 1)
        assert range_sum_query(p, left, right) == range_sum_brute(a, left, right)

    # --- 2D prefix sum: GfG's own 4x4 instance ---
    mat = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]
    pre2d = build_prefix_sum_2d(mat)
    assert pre2d == [[1, 3, 6, 10], [6, 14, 24, 36], [15, 33, 54, 78], [28, 60, 96, 136]], pre2d
    assert pre2d[1][1] == 14, pre2d[1][1]  # corrects the source's own broken worked line (see FACT-CHECK.md)
    assert submatrix_sum_query(pre2d, 1, 1, 2, 2) == 34
    assert submatrix_sum_query(pre2d, 1, 1, 2, 2) == submatrix_sum_brute(mat, 1, 1, 2, 2)

    for _ in range(10):
        n = rng.randint(1, 10)
        m = rng.randint(1, 10)
        grid = [[rng.randint(-10, 10) for _ in range(m)] for _ in range(n)]
        p2 = build_prefix_sum_2d(grid)
        r1 = rng.randint(0, n - 1)
        r2 = rng.randint(r1, n - 1)
        c1 = rng.randint(0, m - 1)
        c2 = rng.randint(c1, m - 1)
        assert submatrix_sum_query(p2, r1, c1, r2, c2) == submatrix_sum_brute(grid, r1, c1, r2, c2)

    # --- Prefix XOR: GfG's own instance ---
    xarr = [1, 2, 1, 2, 5]
    px = build_prefix_xor(xarr)
    assert px == [1, 3, 2, 0, 5], px
    assert range_xor_query(px, 1, 3) == 1, range_xor_query(px, 1, 3)
    assert range_xor_query(px, 1, 3) == range_xor_brute(xarr, 1, 3)

    for _ in range(20):
        n = rng.randint(1, 30)
        a = [rng.randint(0, 255) for _ in range(n)]
        p = build_prefix_xor(a)
        left = rng.randint(0, n - 1)
        right = rng.randint(left, n - 1)
        assert range_xor_query(p, left, right) == range_xor_brute(a, left, right)

    # --- Subarray sum equals k: GfG's own instance ---
    karr = [10, 2, -2, -20, 10]
    k = -10
    assert count_subarrays_sum_k(karr, k) == 3
    assert count_subarrays_sum_k_brute(karr, k) == 3

    for _ in range(30):
        n = rng.randint(1, 25)
        a = [rng.randint(-10, 10) for _ in range(n)]
        target = rng.randint(-15, 15)
        assert count_subarrays_sum_k(a, target) == count_subarrays_sum_k_brute(a, target), (a, target)

    # --- 1D difference array: GfG's own instance ---
    darr = [1, 2, 3, 4, 5]
    dops = [(1, 3, 10), (2, 4, -5)]
    final1d = apply_range_updates_1d(darr, dops)
    assert final1d == [1, 12, 8, 9, 0], final1d
    assert final1d == apply_range_updates_1d_brute(darr, dops)

    for _ in range(15):
        n = rng.randint(1, 20)
        a = [rng.randint(-10, 10) for _ in range(n)]
        num_ops = rng.randint(1, 5)
        ops = []
        for _ in range(num_ops):
            l = rng.randint(0, n - 1)
            r = rng.randint(l, n - 1)
            v = rng.randint(-10, 10)
            ops.append((l, r, v))
        assert apply_range_updates_1d(a, ops) == apply_range_updates_1d_brute(a, ops)

    # --- 2D difference array: a small worked instance ---
    mat2 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    ops2 = [(1, 0, 0, 1, 1)]
    final2d = apply_rect_updates_2d(mat2, ops2)
    assert final2d == [[1, 1, 0], [1, 1, 0], [0, 0, 0]], final2d
    assert final2d == apply_rect_updates_2d_brute(mat2, ops2)

    for _ in range(10):
        n = rng.randint(1, 8)
        m = rng.randint(1, 8)
        grid = [[rng.randint(-5, 5) for _ in range(m)] for _ in range(n)]
        num_ops = rng.randint(1, 4)
        ops = []
        for _ in range(num_ops):
            r1 = rng.randint(0, n - 1)
            r2 = rng.randint(r1, n - 1)
            c1 = rng.randint(0, m - 1)
            c2 = rng.randint(c1, m - 1)
            v = rng.randint(-5, 5)
            ops.append((v, r1, c1, r2, c2))
        assert apply_rect_updates_2d(grid, ops) == apply_rect_updates_2d_brute(grid, ops)

    print("all assertions passed")
