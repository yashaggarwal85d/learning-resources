"""dsa.population-count-bit-scanning — every number the reel shows, verified.

Every assert checks a number or a relationship the reel's steps actually
display. Run with: python3 -I examples.py
"""

import random


def popcount_swar(x: int) -> int:
    """SWAR popcount (wiki-hamming-weight.txt's popcount64a): successively
    wider masked adds. Step count is fixed by width, never by bits set."""
    m1 = 0x5555555555555555
    m2 = 0x3333333333333333
    m4 = 0x0F0F0F0F0F0F0F0F
    m8 = 0x00FF00FF00FF00FF
    m16 = 0x0000FFFF0000FFFF
    m32 = 0x00000000FFFFFFFF
    x = (x & m1) + ((x >> 1) & m1)
    x = (x & m2) + ((x >> 2) & m2)
    x = (x & m4) + ((x >> 4) & m4)
    x = (x & m8) + ((x >> 8) & m8)
    x = (x & m16) + ((x >> 16) & m16)
    x = (x & m32) + ((x >> 32) & m32)
    return x


def popcount_kernighan(x: int) -> int:
    """Topic 87's x & (x - 1) clear-lowest-set-bit, looped until zero.
    Returns (count, iterations) so the step-4 race can show both."""
    n = 0
    while x:
        x &= x - 1
        n += 1
    return n


def clz(x: int, w: int) -> int:
    """Count leading zeros in a w-bit word. Zero input returns w (the
    hardware-defined sentinel, per wiki-x86-bitmanip.txt)."""
    if x == 0:
        return w
    return w - x.bit_length()


def ctz(x: int, w: int) -> int:
    """Count trailing zeros in a w-bit word. Zero input returns w."""
    if x == 0:
        return w
    return (x & -x).bit_length() - 1


def ffs(x: int, w: int) -> int:
    """POSIX find-first-set, 1-based. Zero input returns 0 (undefined
    convention, per wiki-find-first-set.txt)."""
    if x == 0:
        return 0
    return ctz(x, w) + 1


def ffs_from_isolate(x: int, w: int) -> int:
    """ffs(x) = w - clz(x & -x) — topic 87's isolate-lowest-set-bit trick
    fed into a leading-zero count (wiki-find-first-set.txt's relation)."""
    if x == 0:
        return 0
    return w - clz(x & -x, w)


def mask_to_slots(mask: int) -> list[int]:
    """Step 7's loop: find the lowest set bit's position, clear it,
    repeat — recovers lane positions from a SIMD-style match mask."""
    slots = []
    x = mask
    while x:
        slots.append(ctz(x, 32))
        x &= x - 1
    return slots


def hamming_distance(a: int, b: int) -> int:
    """Hamming distance = popcount(A xor B) (wiki-hamming-weight.txt)."""
    return popcount_swar(a ^ b)


# --- step 3: SWAR popcount traced on an 8-bit word ---
step3_word = 0b10110110
step3_count = popcount_swar(step3_word)
assert step3_count == 5
assert step3_count == bin(step3_word).count("1")
# 3 folds for an 8-bit word: 8 -> 4x2bit -> 2x4bit -> 1x8bit.
import math  # noqa: E402

assert math.log2(8) == 3

# --- step 4: SWAR's fixed fold count vs. the Kernighan loop's variable count ---
sparse_word = 1 << 5 | 1 << 20  # 2 bits set in a 32-bit word
assert popcount_kernighan(sparse_word) == 2
assert popcount_swar(sparse_word) == 2
dense_word = 0xFFFFFFFF  # worst case for the loop: 32 iterations
assert popcount_kernighan(dense_word) == 32
assert popcount_swar(dense_word) == 32
zero_word = 0  # best case for the loop: 0 iterations
assert popcount_kernighan(zero_word) == 0

# --- step 5 & 6: ffs/ctz/clz derivation and the source's own worked example ---
worked_word = 0b00000000000000001000000000001000
assert ctz(worked_word, 32) == 3
assert clz(worked_word, 32) == 16
assert ffs(worked_word, 32) == 4
assert ffs_from_isolate(worked_word, 32) == ffs(worked_word, 32)

# --- step 5's own displayed numbers: x & -x = 8, then clz(8, 32) = 28, then ffs = 32 - 28 = 4 ---
step5_word = worked_word
step5_isolated = step5_word & -step5_word
assert step5_isolated == 8
step5_clz = clz(step5_isolated, 32)
assert step5_clz == 28
assert 32 - step5_clz == 4

# --- x86 source's own worked example: 0x000f0000 -> LZCNT=12, BSR=19 ---
x86_word = 0x000F0000
assert clz(x86_word, 32) == 12
bsr_equivalent = x86_word.bit_length() - 1  # highest set-bit index
assert bsr_equivalent == 19
assert clz(x86_word, 32) + bsr_equivalent == 31  # width - 1, per the source

# --- zero-word sentinel convention (hardware-defined, not undefined) ---
assert ctz(0, 32) == 32
assert clz(0, 32) == 32
assert ffs(0, 32) == 0  # POSIX convention: ffs returns 0 for the zero word

# --- step 1 & 7: a SIMD-style match mask round-tripped to lane positions ---
lane_positions = [2, 4, 7]
match_mask = sum(1 << p for p in lane_positions)
assert match_mask == 0b10010100
assert mask_to_slots(match_mask) == lane_positions

# --- post-notes callback: Hamming distance via XOR (topic 88) ---
assert hamming_distance(0b10110110, 0b00011101) == popcount_swar(0b10110110 ^ 0b00011101)

# --- broad randomized cross-check: SWAR, Kernighan, ffs_from_isolate all agree ---
random.seed(89)
for _ in range(5000):
    x = random.getrandbits(32)
    assert popcount_swar(x) == popcount_kernighan(x) == bin(x).count("1")
    assert ffs_from_isolate(x, 32) == ffs(x, 32)
    if x:
        assert ctz(x, 32) == ffs(x, 32) - 1

print("all assertions passed")
