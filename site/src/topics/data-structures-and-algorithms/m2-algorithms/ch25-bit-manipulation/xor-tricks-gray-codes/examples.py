"""dsa.xor-tricks-gray-codes — executable checks for every claim and on-screen number.

Run: python3 -I examples.py
"""

import itertools
import random
from collections import Counter


def xor_fold_single(arr):
    """XOR-fold a list where every value appears exactly twice except one. Returns the unpaired value."""
    result = 0
    for x in arr:
        result ^= x
    return result


def xor_swap(x, y):
    """The textbook three-line XOR swap, on two distinct variables."""
    x = x ^ y
    y = x ^ y
    x = x ^ y
    return x, y


def xor_swap_aliased_cell(value):
    """Simulates the three-line XOR swap when both operands are the SAME storage location."""
    cell = value
    cell = cell ^ cell
    cell = cell ^ cell
    cell = cell ^ cell
    return cell


def xor_swap_array(arr, i, j, guard=True):
    """The XOR swap applied to two indices of a list, with an optional aliasing guard."""
    if guard and i == j:
        return
    arr[i] ^= arr[j]
    arr[j] ^= arr[i]
    arr[i] ^= arr[j]


def binary_to_gray(n):
    """The closed-form binary-to-Gray conversion: g = b ^ (b >> 1)."""
    return n ^ (n >> 1)


def gray_to_binary(g):
    """The inverse: a cumulative prefix-XOR from the most significant bit down."""
    mask = g
    num = g
    while mask:
        mask >>= 1
        num ^= mask
    return num


def reflect_and_prefix(n):
    """Builds the n-bit binary-reflected Gray code list directly from the recursive rule."""
    if n == 0:
        return ['']
    prev = reflect_and_prefix(n - 1)
    return ['0' + code for code in prev] + ['1' + code for code in reversed(prev)]


def hamming_distance(a, b):
    return bin(a ^ b).count('1')


def main():
    random.seed(2026_12_01)

    # --- Claim 1: x^x == 0, x^0 == x ---
    for _ in range(2000):
        x = random.randint(0, 2**16 - 1)
        assert x ^ x == 0
        assert x ^ 0 == x

    # --- Claim 2: XOR is commutative and associative ---
    for _ in range(2000):
        a, b, c = (random.randint(0, 2**16 - 1) for _ in range(3))
        assert a ^ b == b ^ a
        assert (a ^ b) ^ c == a ^ (b ^ c)

    # --- Claim 3: single-number fold, cross-checked against Counter, over many random instances ---
    for _ in range(2000):
        pair_count = random.randint(1, 20)
        pairs = [random.randint(0, 1000) for _ in range(pair_count)]
        singleton = random.randint(0, 1000)
        arr = pairs * 2 + [singleton]
        random.shuffle(arr)
        counts = Counter(arr)
        expected = [value for value, freq in counts.items() if freq % 2 == 1]
        assert len(expected) == 1
        assert xor_fold_single(arr) == expected[0]

    # The worked hook instance, traced exactly as the reel shows it.
    hook_arr = [4, 1, 2, 1, 2]
    assert xor_fold_single(hook_arr) == 4
    running = 0
    trace = [running]
    for x in hook_arr:
        running ^= x
        trace.append(running)
    assert trace == [0, 4, 5, 7, 6, 4]

    # --- Claim 4: fold result is independent of visiting order (every permutation of the hook instance) ---
    results = {xor_fold_single(list(p)) for p in itertools.permutations(hook_arr)}
    assert results == {4}

    # Red team: addition, AND, OR do NOT isolate the singleton on this same instance.
    add_fold = sum(hook_arr)
    and_fold = hook_arr[0]
    or_fold = hook_arr[0]
    for x in hook_arr[1:]:
        and_fold &= x
        or_fold |= x
    assert add_fold == 10 and add_fold != 4
    assert and_fold == 0 and and_fold != 4
    assert or_fold == 7 and or_fold != 4

    # --- Claim 5: XOR swap on distinct variables ---
    for _ in range(2000):
        a, b = random.randint(0, 2**31 - 1), random.randint(0, 2**31 - 1)
        assert xor_swap(a, b) == (b, a)
    assert xor_swap(12, 5) == (5, 12)

    # --- Claim 6: aliasing zeroes the shared cell, regardless of its starting value ---
    for _ in range(2000):
        v = random.randint(0, 2**31 - 1)
        assert xor_swap_aliased_cell(v) == 0
    assert xor_swap_aliased_cell(5) == 0

    # --- Claim 7: a guard clause fixes the aliased-index case (i == j: ONE storage location) ---
    for _ in range(2000):
        v = random.randint(0, 2**31 - 1)
        unguarded = [v]
        xor_swap_array(unguarded, 0, 0, guard=False)
        assert unguarded == [0]

        guarded = [v]
        xor_swap_array(guarded, 0, 0, guard=True)
        assert guarded == [v]

    # Distinct indices still swap correctly, guarded or not.
    for _ in range(2000):
        a, b = random.randint(0, 2**31 - 1), random.randint(0, 2**31 - 1)
        arr = [a, b]
        xor_swap_array(arr, 0, 1, guard=True)
        assert arr == [b, a]

    # --- Claims 9-11: Gray code round trip, reflect-and-prefix equivalence, adjacency (incl. wraparound) ---
    for n in range(3, 9):
        for v in range(2**n):
            g = binary_to_gray(v)
            assert gray_to_binary(g) == v

    for n in range(1, 9):
        reflect_seq = [int(code, 2) for code in reflect_and_prefix(n)]
        closed_form_seq = [binary_to_gray(i) for i in range(2**n)]
        assert reflect_seq == closed_form_seq

        for i in range(len(closed_form_seq)):
            a = closed_form_seq[i]
            b = closed_form_seq[(i + 1) % len(closed_form_seq)]  # wraparound included
            assert hamming_distance(a, b) == 1

    # The worked n=2 -> n=3 instance from the source, traced exactly.
    assert reflect_and_prefix(2) == ['00', '01', '11', '10']
    assert reflect_and_prefix(3) == ['000', '001', '011', '010', '110', '111', '101', '100']
    assert [binary_to_gray(i) for i in range(8)] == [0b000, 0b001, 0b011, 0b010, 0b110, 0b111, 0b101, 0b100]

    print('all assertions passed')


if __name__ == '__main__':
    main()
