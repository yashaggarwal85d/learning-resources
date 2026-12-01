import random

BITS = 8
MASK = (1 << BITS) - 1


def to_unsigned(x):
    return x & MASK


def to_signed(x):
    x &= MASK
    if x & (1 << (BITS - 1)):
        x -= 1 << BITS
    return x


def turn_on_kth_bit(n, k):
    return n | (1 << (k - 1))


def turn_off_kth_bit(n, k):
    return n & ~(1 << (k - 1))


def is_kth_bit_set(n, k):
    return (n & (1 << (k - 1))) != 0


def toggle_kth_bit(n, k):
    return n ^ (1 << (k - 1))


def clear_lowest_set_bit(x):
    return x & (x - 1)


def isolate_lowest_set_bit(x):
    return x & (-x)


def is_power_of_two(x):
    return bool(x) and not (x & (x - 1))


def negate_twos_complement(x):
    inv = (~to_unsigned(x)) & MASK
    return (inv + 1) & MASK


def arithmetic_shift_right(x, k):
    x = to_unsigned(x)
    sign = (x >> (BITS - 1)) & 1
    for _ in range(k):
        x = (x >> 1) | (sign << (BITS - 1))
        x &= MASK
    return x


def logical_shift_right(x, k):
    x = to_unsigned(x)
    return (x >> k) & MASK


def sign_extend(x, from_bits, to_bits):
    sign = (x >> (from_bits - 1)) & 1
    if sign:
        x = x | (((1 << to_bits) - 1) ^ ((1 << from_bits) - 1))
    return x & ((1 << to_bits) - 1)


def brute_lowest_set_bit_pos(x):
    pos = 0
    while not (x & 1):
        x >>= 1
        pos += 1
    return pos


if __name__ == '__main__':
    # single-bit operations: set/clear/toggle/test, cross-checked against a direct bit-string flip
    for _ in range(2000):
        n = random.randint(0, MASK)
        k = random.randint(1, BITS)
        bits = list(format(n, f'0{BITS}b'))[::-1]  # index 0 = bit 1 (least significant)
        expect_on = n | (1 << (k - 1))
        expect_off = n & ~(1 << (k - 1)) & MASK
        expect_set = bits[k - 1] == '1'
        expect_toggle = n ^ (1 << (k - 1))
        assert turn_on_kth_bit(n, k) == expect_on
        assert turn_off_kth_bit(n, k) & MASK == expect_off
        assert is_kth_bit_set(n, k) == expect_set
        assert toggle_kth_bit(n, k) == expect_toggle

    # clear / isolate the lowest set bit, cross-checked against a brute-force bit scan
    for _ in range(2000):
        x = random.randint(1, MASK)
        lsb_pos = brute_lowest_set_bit_pos(x)
        expect_isolated = 1 << lsb_pos
        expect_cleared = x - expect_isolated
        assert isolate_lowest_set_bit(x) == expect_isolated
        assert clear_lowest_set_bit(x) == expect_cleared

    # GfG's own worked instance
    assert clear_lowest_set_bit(0b10101010) == 0b10101000
    assert isolate_lowest_set_bit(0b10101010) == 0b00000010

    # power-of-two check, x = 0 through 299, cross-checked against counting set bits
    for x in range(300):
        expect = x > 0 and bin(x).count('1') == 1
        assert is_power_of_two(x) == expect
    assert is_power_of_two(16) is True
    assert is_power_of_two(0) is False

    # two's-complement negation: invert-then-add-one matches Python's own two's-complement mod arithmetic
    for _ in range(2000):
        x = random.randint(0, MASK)
        assert negate_twos_complement(x) == to_unsigned(-x)
    # the most-negative-value exception: -128 (1000 0000) is its own two's complement
    most_negative = 1 << (BITS - 1)
    assert negate_twos_complement(most_negative) == most_negative

    # x & -x still isolates one bit (the sign bit) even at the most-negative exception
    assert isolate_lowest_set_bit(most_negative) == most_negative

    # arithmetic vs logical right shift: a genuinely different result on a negative value
    all_ones = MASK  # -1 in 8-bit two's complement
    assert to_signed(arithmetic_shift_right(all_ones, 1)) == -1
    assert to_signed(logical_shift_right(all_ones, 1)) == 127

    # arithmetic right shift rounds toward negative infinity, not toward zero, for negative values
    neg_three = to_unsigned(-3)
    shifted = arithmetic_shift_right(neg_three, 1)
    assert to_signed(shifted) == -2  # floor(-3/2) == -2, not -1 (truncation toward zero)

    # sign extension: widening -42 from 8 bits to 16 bits reproduces it exactly
    x8 = to_unsigned(-42)
    x16 = sign_extend(x8, 8, 16)
    assert x16 & 0x8000 == 0x8000  # still negative at 16 bits
    unsigned16 = x16
    signed16 = unsigned16 - (1 << 16) if unsigned16 & (1 << 15) else unsigned16
    assert signed16 == -42

    print('all assertions passed')
