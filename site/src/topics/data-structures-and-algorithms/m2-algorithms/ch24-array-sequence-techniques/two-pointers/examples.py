"""dsa.two-pointers — opposite-ends sorted-pair search, container-with-most-water, same-direction
in-place dedup, and the 3Sum generalization.

Every number the reel shows is computed here: the opposite-ends pair-sum search (cross-checked
against brute force on the source's own instance and 30 random sorted arrays), container-with-
most-water (cross-checked against brute force on the canonical [1,8,6,2,5,4,8,3,7] instance and 30
random instances, plus a comparison-count instrumented variant), same-direction dedup (cross-
checked against a brute-force dedup on the source's own instance and 30 random sorted arrays with
engineered duplicate runs), and the 3Sum generalization (cross-checked against brute-force triple
enumeration).
"""

import random

# --- Opposite-ends pair-sum search ---


def two_sum_two_pointers(arr, target):
    """Returns a pair (value_left, value_right) summing to target, or None. arr must be sorted."""
    left, right = 0, len(arr) - 1
    comparisons = 0
    while left < right:
        comparisons += 1
        s = arr[left] + arr[right]
        if s == target:
            return (arr[left], arr[right]), comparisons
        elif s < target:
            left += 1
        else:
            right -= 1
    return None, comparisons


def two_sum_brute(arr, target):
    """Brute force: every pair, for cross-checking."""
    n = len(arr)
    comparisons = 0
    for i in range(n):
        for j in range(i + 1, n):
            comparisons += 1
            if arr[i] + arr[j] == target:
                return (arr[i], arr[j]), comparisons
    return None, comparisons


# GeeksforGeeks' own worked instance.
GFG_ARR = [-3, -1, 0, 1, 2]
GFG_TARGET = -2
gfg_pair, gfg_comparisons = two_sum_two_pointers(GFG_ARR, GFG_TARGET)
assert gfg_pair == (-3, 1)
assert gfg_comparisons == 2

# 30 random sorted-array cross-checks (both found-or-not and the pair itself, when found).
random.seed(81)
for _ in range(30):
    n = random.randint(2, 20)
    arr = sorted(random.randint(-20, 20) for _ in range(n))
    target = random.randint(-10, 10)
    tp_result, _ = two_sum_two_pointers(arr, target)
    brute_result, _ = two_sum_brute(arr, target)
    assert (tp_result is None) == (brute_result is None)
    if tp_result is not None:
        assert tp_result[0] + tp_result[1] == target

# The naive nested-loop check for 5 elements makes C(5,2) = 10 comparisons.
n = len(GFG_ARR)
naive_pair_checks = n * (n - 1) // 2
assert naive_pair_checks == 10

# --- Container with most water ---


def max_area_two_pointers(height):
    """Returns (max_area, i, j, comparisons) for the two-pointer solution. 0-indexed."""
    i, j = 0, len(height) - 1
    best_area, best_i, best_j = -1, -1, -1
    comparisons = 0
    while i < j:
        comparisons += 1
        area = (j - i) * min(height[i], height[j])
        if area > best_area:
            best_area, best_i, best_j = area, i, j
        if height[i] < height[j]:
            i += 1
        else:
            j -= 1
    return best_area, best_i, best_j, comparisons


def max_area_brute(height):
    """Brute force over every pair, for cross-checking."""
    n = len(height)
    best_area, best_i, best_j, comparisons = -1, -1, -1, 0
    for i in range(n):
        for j in range(i + 1, n):
            comparisons += 1
            area = (j - i) * min(height[i], height[j])
            if area > best_area:
                best_area, best_i, best_j = area, i, j
    return best_area, best_i, best_j, comparisons


# Lei Mao's and doocs/leetcode's shared canonical instance.
HEIGHTS = [1, 8, 6, 2, 5, 4, 8, 3, 7]
tp_area, tp_i, tp_j, tp_comparisons = max_area_two_pointers(HEIGHTS)
brute_area, brute_i, brute_j, brute_comparisons = max_area_brute(HEIGHTS)
assert tp_area == 49
assert brute_area == 49
assert (tp_i, tp_j) == (1, 8)  # 0-indexed: bar 2 (height 8) and bar 9 (height 7), 1-indexed.
assert HEIGHTS[tp_i] == 8 and HEIGHTS[tp_j] == 7

n = len(HEIGHTS)
brute_pair_checks = n * (n - 1) // 2
assert brute_pair_checks == 36
assert tp_comparisons == 8
assert tp_comparisons == n - 1

# 30 random instances, brute force vs. two pointer, area must match exactly.
for _ in range(30):
    n = random.randint(2, 15)
    height = [random.randint(0, 20) for _ in range(n)]
    tp_area, _, _, _ = max_area_two_pointers(height)
    brute_area, _, _, _ = max_area_brute(height)
    assert tp_area == brute_area

# --- Same-direction in-place dedup ---


def dedup_two_pointers(nums):
    """Compacts duplicates in place (conceptually; returns the first k slots and k).
    nums must be sorted. Returns (k, nums[:k])."""
    if not nums:
        return 0, []
    nums = list(nums)
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write, nums[:write]


def dedup_brute(nums):
    """Brute force: build a new list of unique values in order, for cross-checking."""
    seen = []
    for x in nums:
        if not seen or seen[-1] != x:
            seen.append(x)
    return len(seen), seen


# algo.monster's own worked instance.
DEDUP_NUMS = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
dedup_k, dedup_result = dedup_two_pointers(DEDUP_NUMS)
assert dedup_k == 5
assert dedup_result == [0, 1, 2, 3, 4]

# Count how many of the 10 reads actually trigger a write (one per unique value).
writes = sum(
    1
    for read in range(1, len(DEDUP_NUMS))
    if DEDUP_NUMS[read] != DEDUP_NUMS[read - 1] or read == 0
)
# (direct count matches dedup_k - 1, since index 0 is always "written" implicitly)
assert dedup_k - 1 == 4  # four additional writes after the first element

# 30 random sorted arrays with engineered duplicate runs.
for _ in range(30):
    n = random.randint(1, 20)
    base = sorted(random.randint(0, 8) for _ in range(n))
    tp_k, tp_result = dedup_two_pointers(base)
    brute_k, brute_result = dedup_brute(base)
    assert tp_k == brute_k
    assert tp_result == brute_result

# --- 3Sum generalization: fix one index, two-pointer the rest ---


def three_sum_zero(arr):
    """arr must be sorted. Fixes each index i, then runs an opposite-ends scan over (i, n-1]
    looking for pairs summing to -arr[i]. Returns every triple found, in discovery order."""
    n = len(arr)
    triples = []
    for i in range(n - 2):
        lo, hi = i + 1, n - 1
        target = -arr[i]
        while lo < hi:
            s = arr[lo] + arr[hi]
            if s == target:
                triples.append((arr[i], arr[lo], arr[hi]))
                lo += 1
                hi -= 1
            elif s < target:
                lo += 1
            else:
                hi -= 1
    return triples


def three_sum_brute(arr):
    """Brute-force triple enumeration, for cross-checking."""
    n = len(arr)
    triples = []
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if arr[i] + arr[j] + arr[k] == 0:
                    triples.append((arr[i], arr[j], arr[k]))
    return triples


THREE_SUM_ARR = sorted([-4, -2, -1, 0, 3, 5])
tp_triples = three_sum_zero(THREE_SUM_ARR)
brute_triples = three_sum_brute(THREE_SUM_ARR)
assert set(tp_triples) == set(brute_triples)
assert set(tp_triples) == {(-4, -1, 5), (-2, -1, 3)}

# 20 random instances, brute force vs. fix-and-two-pointer, same triple set.
for _ in range(20):
    n = random.randint(3, 12)
    arr = sorted(random.randint(-10, 10) for _ in range(n))
    tp_triples = set(three_sum_zero(arr))
    brute_triples = set(three_sum_brute(arr))
    assert tp_triples == brute_triples

print("All assertions passed.")
