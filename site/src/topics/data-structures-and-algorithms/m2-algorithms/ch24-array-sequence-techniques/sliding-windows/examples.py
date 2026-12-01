"""dsa.sliding-windows — fixed-size windows with an O(1)-amortized incremental sum, variable-
size windows with a monotonic shrink-only-from-the-left invariant, and window maxima reusing the
already-verified monotonic deque from dsa.monotonic-stacks-queues.

Every number the reel shows is computed here: the fixed-window max-sum algorithm is cross-checked
against a brute-force O(n*k) scan on both of GeeksforGeeks's own instances; the variable-window
at-most-k-distinct algorithm is cross-checked against a brute-force O(n^2) scan on AlgoMaster.io's
own instance and on 30 randomly generated strings; the window-maximum instance is the exact one
reused from dsa.monotonic-stacks-queues, re-verified here rather than re-derived; and the total
pointer-movement bound (<= 2n) is measured directly by instrumenting the variable-window algorithm.
"""

import random
from collections import deque


# --- Fixed-size window: maximum sum of a window of size k ---


def max_sum_fixed_window(arr, k):
    """O(n): compute the first window's sum once, then slide by subtracting the outgoing
    element and adding the incoming one."""
    n = len(arr)
    window_sum = sum(arr[:k])
    max_sum = window_sum
    for i in range(k, n):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)
    return max_sum


def max_sum_fixed_window_brute(arr, k):
    """O(n*k) baseline, for cross-checking."""
    n = len(arr)
    max_sum = float("-inf")
    for i in range(n - k + 1):
        max_sum = max(max_sum, sum(arr[i:i + k]))
    return max_sum


# --- Variable-size window: longest substring with at most k distinct characters ---


def longest_at_most_k_distinct(s, k):
    """O(n): expand right, shrink left while the window has more than k distinct characters.
    Returns (max_length, one_longest_window, total_pointer_moves)."""
    count = {}
    left = 0
    max_len = 0
    best = ""
    pointer_moves = 0
    for right in range(len(s)):
        count[s[right]] = count.get(s[right], 0) + 1
        pointer_moves += 1  # right advancing
        while len(count) > k:
            count[s[left]] -= 1
            if count[s[left]] == 0:
                del count[s[left]]
            left += 1
            pointer_moves += 1  # left advancing
        if right - left + 1 > max_len:
            max_len = right - left + 1
            best = s[left:right + 1]
    return max_len, best, pointer_moves


def longest_at_most_k_distinct_brute(s, k):
    """O(n^2) baseline, for cross-checking."""
    n = len(s)
    max_len = 0
    for i in range(n):
        seen = {}
        for j in range(i, n):
            seen[s[j]] = seen.get(s[j], 0) + 1
            if len(seen) > k:
                break
            max_len = max(max_len, j - i + 1)
    return max_len


# --- Window maximum: reused directly from dsa.monotonic-stacks-queues ---


def window_max_monotonic(nums, k):
    """O(n) via a monotonic deque of indices, decreasing by value. Reused verbatim from
    dsa.monotonic-stacks-queues's own examples.py (same instance, re-verified here)."""
    dq = deque()  # stores indices, values strictly decreasing front to back
    result = []
    for i, x in enumerate(nums):
        while dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result


def window_max_brute(nums, k):
    """O(n*k) baseline, for cross-checking."""
    n = len(nums)
    return [max(nums[i:i + k]) for i in range(n - k + 1)]


if __name__ == "__main__":
    # --- Fixed window: GeeksforGeeks's own two instances ---
    assert max_sum_fixed_window([5, 2, -1, 0, 3], 3) == 6
    assert max_sum_fixed_window_brute([5, 2, -1, 0, 3], 3) == 6

    assert max_sum_fixed_window([1, 4, 2, 10, 23, 3, 1, 0, 20], 4) == 39
    assert max_sum_fixed_window_brute([1, 4, 2, 10, 23, 3, 1, 0, 20], 4) == 39

    # Cross-check on 20 random instances.
    rng = random.Random(83)
    for _ in range(20):
        n = rng.randint(3, 30)
        arr = [rng.randint(-10, 10) for _ in range(n)]
        k = rng.randint(1, n)
        fast = max_sum_fixed_window(arr, k)
        brute = max_sum_fixed_window_brute(arr, k)
        assert fast == brute, (arr, k, fast, brute)

    # --- Variable window: AlgoMaster.io's own instance ---
    max_len, best, moves = longest_at_most_k_distinct("eceba", 2)
    assert max_len == 3, max_len
    assert best == "ece", best
    assert longest_at_most_k_distinct_brute("eceba", 2) == 3

    # Total pointer movement is bounded by 2n.
    n = len("eceba")
    assert moves <= 2 * n, (moves, n)

    # Cross-check on 30 random strings.
    alphabet = "abcde"
    for _ in range(30):
        n = rng.randint(1, 40)
        s = "".join(rng.choice(alphabet) for _ in range(n))
        k = rng.randint(0, len(alphabet))
        fast_len, _, moves = longest_at_most_k_distinct(s, k)
        brute_len = longest_at_most_k_distinct_brute(s, k)
        assert fast_len == brute_len, (s, k, fast_len, brute_len)
        assert moves <= 2 * len(s), (s, k, moves, len(s))

    # k = 0: no characters allowed, longest valid window is empty.
    assert longest_at_most_k_distinct("abc", 0)[0] == 0

    # --- Window maximum: reused instance from dsa.monotonic-stacks-queues ---
    nums = [1, 3, -1, -3, 5, 3, 6, 7]
    k = 3
    assert window_max_monotonic(nums, k) == [3, 3, 5, 5, 6, 7]
    assert window_max_brute(nums, k) == [3, 3, 5, 5, 6, 7]

    # Cross-check on 20 random instances.
    for _ in range(20):
        n = rng.randint(3, 25)
        arr = [rng.randint(-20, 20) for _ in range(n)]
        k = rng.randint(1, n)
        assert window_max_monotonic(arr, k) == window_max_brute(arr, k), (arr, k)

    print("all assertions passed")
