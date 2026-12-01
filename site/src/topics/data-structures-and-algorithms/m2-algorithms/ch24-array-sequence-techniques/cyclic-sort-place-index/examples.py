import random
from collections import Counter


def cyclic_sort(arr):
    a = arr[:]
    n = len(a)
    i = 0
    while i < n:
        j = a[i] - 1
        if a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    return a


def find_missing_positive_cyclic_sort(arr):
    n = len(arr)
    a = [v for v in arr if 1 <= v <= n]
    a = cyclic_sort(a + [0] * (n - len(a))) if len(a) < n else cyclic_sort(a)
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1


def find_missing_and_duplicates_cyclic_sort(arr):
    a = arr[:]
    n = len(a)
    i = 0
    while i < n:
        j = a[i] - 1
        if a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
        else:
            i += 1
    missing, duplicate = [], []
    for i in range(n):
        if a[i] != i + 1:
            missing.append(i + 1)
            duplicate.append(a[i])
    return missing, duplicate


def wrong_condition_trace(arr, max_iters_factor=10):
    a = arr[:]
    n = len(a)
    swaps = 0
    i = 0
    guard = 0
    while i < n:
        guard += 1
        if guard > max_iters_factor * n:
            return 'stalled', a, swaps
        if a[i] != i + 1 and 1 <= a[i] <= n:
            j = a[i] - 1
            a[i], a[j] = a[j], a[i]
            swaps += 1
        else:
            i += 1
    return 'done', a, swaps


def right_condition_trace(arr):
    a = arr[:]
    n = len(a)
    swaps = 0
    i = 0
    while i < n:
        j = a[i] - 1
        if a[i] != a[j]:
            a[i], a[j] = a[j], a[i]
            swaps += 1
        else:
            i += 1
    return 'done', a, swaps


def find_duplicate_sign_marking(arr):
    a = arr[:]
    for v in a:
        idx = abs(v) - 1
        if a[idx] < 0:
            return abs(v)
        a[idx] = -a[idx]
    return None


def find_duplicate_brute(arr):
    c = Counter(arr)
    for v, cnt in c.items():
        if cnt > 1:
            return v
    return None


def modular_encode(arr):
    n = len(arr)
    a = arr[:]
    for i in range(n):
        v = a[i] % n
        a[v] += n
    return a


def modular_decode_value_and_count(encoded, n):
    return [(v % n, v // n) for v in encoded]


def find_missing_and_duplicate_modular(arr):
    n = len(arr)
    shifted = [v - 1 for v in arr]
    enc = modular_encode(shifted)
    missing, duplicate = None, None
    for i in range(n):
        cnt = enc[i] // n
        if cnt == 0:
            missing = i + 1
        elif cnt == 2:
            duplicate = i + 1
    return missing, duplicate


def find_missing_and_duplicate_brute(arr):
    n = len(arr)
    c = Counter(arr)
    missing = next(v for v in range(1, n + 1) if c[v] == 0)
    duplicate = next(v for v in range(1, n + 1) if c[v] == 2)
    return missing, duplicate


if __name__ == '__main__':
    # cyclic sort: basic sortedness on a clean 1..n permutation
    perm = [3, 1, 4, 2]
    assert cyclic_sort(perm) == [1, 2, 3, 4]

    # GfG single-missing instance
    assert find_missing_positive_cyclic_sort([2, -3, 4, 1, 1, 7]) == 3

    # hook array: verified missing 4, duplicate 3
    hook = [3, 1, 2, 5, 3, 7, 6]
    missing, duplicate = find_missing_and_duplicates_cyclic_sort(hook)
    assert missing == [4] and duplicate == [3], (missing, duplicate)

    # GfG multi missing/duplicate instance
    missing, duplicate = find_missing_and_duplicates_cyclic_sort([1, 1, 2, 3, 3, 5])
    assert missing == [4, 6] and duplicate == [1, 3], (missing, duplicate)

    # step 5: wrong vs right swap condition on [2, 1, 2] (duplicate sitting at its own home)
    status, _, wrong_swaps = wrong_condition_trace([2, 1, 2])
    assert status == 'stalled', "wrong condition should loop forever (never terminate)"
    status, final, right_swaps = right_condition_trace([2, 1, 2])
    assert status == 'done' and right_swaps == 1, (status, right_swaps)

    # sign marking: GfG instance
    assert find_duplicate_sign_marking([1, 3, 2, 1]) == 1

    # modular encoding: decode recovers value and count exactly, 0-indexed
    for _ in range(1000):
        n = random.randint(1, 30)
        a = [random.randint(0, n - 1) for _ in range(n)]
        enc = modular_encode(a)
        decoded = modular_decode_value_and_count(enc, n)
        values = [v for v, _ in decoded]
        counts = [c for _, c in decoded]
        assert values == a, "value recovery must be exact"
        expected_counts = [a.count(i) for i in range(n)]
        assert counts == expected_counts, "count recovery must be exact"

    # modular encoding applied to the classic 1-indexed missing-and-duplicate problem
    for _ in range(1000):
        n = random.randint(2, 30)
        true_vals = list(range(1, n + 1))
        missing_val = random.choice(true_vals)
        remaining = [v for v in true_vals if v != missing_val]
        duplicate_val = random.choice(remaining)
        arr = remaining + [duplicate_val]
        random.shuffle(arr)
        got_missing, got_duplicate = find_missing_and_duplicate_modular(arr)
        exp_missing, exp_duplicate = find_missing_and_duplicate_brute(arr)
        assert (got_missing, got_duplicate) == (exp_missing, exp_duplicate), (
            arr, got_missing, got_duplicate, exp_missing, exp_duplicate
        )
        # the exact edge case that broke the naive 1-indexed attempt: value n sitting at its own home
        assert got_missing == exp_missing and got_duplicate == exp_duplicate

    # cross-check: the value-equals-n self-reference edge case, explicitly
    n = 6
    arr = [1, 2, 3, n, n, 5]  # missing 4 (wait: values present 1,2,3,6,6,5 -> missing 4, dup 6)
    got = find_missing_and_duplicate_modular(arr)
    exp = find_missing_and_duplicate_brute(arr)
    assert got == exp == (4, 6), (got, exp)

    # cyclic sort vs sign-marking agree with brute force on 300 random instances each
    for _ in range(300):
        n = random.randint(2, 20)
        true_vals = list(range(1, n + 1))
        missing_val = random.choice(true_vals)
        remaining = [v for v in true_vals if v != missing_val]
        duplicate_val = random.choice(remaining)
        arr = remaining + [duplicate_val]
        random.shuffle(arr)
        missing, duplicate = find_missing_and_duplicates_cyclic_sort(arr)
        exp_missing, exp_duplicate = find_missing_and_duplicate_brute(arr)
        assert missing == [exp_missing] and duplicate == [exp_duplicate], arr

        n2 = n + 1
        marked_arr = remaining + [duplicate_val]  # values 1..n, size n (no size n+1 needed for this check)
        got_dup = find_duplicate_sign_marking(marked_arr)
        exp_dup = find_duplicate_brute(marked_arr)
        assert got_dup == exp_dup, marked_arr

    # edge cases
    assert find_missing_and_duplicates_cyclic_sort([1, 2, 3, 4]) == ([], [])  # nothing broken
    status, _, swaps = right_condition_trace([2, 2, 2])
    assert status == 'done'  # all-identical values terminate without looping forever

    print('all assertions passed')
