<section data-section="outcomes">

## After this topic you can

- Write and justify each of the four single-bit operations (set, clear, test, toggle) from a
  shifted mask.
- Derive `x & (x-1)` (clear the lowest set bit) and `x & -x` (isolate it) from two's-complement
  arithmetic, rather than just quoting the formulas.
- Explain why arithmetic and logical right shift differ on negative numbers, and when each is the
  correct one to reach for.

</section>

<section data-section="internals">

## Into the internals

### Why x & -x really isolates one bit

Negation's invert-then-add-one procedure is the whole mechanism. Every bit below x's lowest set
bit is 0 in x, so it's 1 in `~x`. Adding 1 to `~x` triggers a carry that runs through exactly those
1s, flipping each one back to 0 — and flipping the complemented lowest-set-bit position (0 in `~x`)
to 1. Everything above that position stays whatever `~x` already had there. The result, `-x`,
therefore shares exactly one set-bit position with the original `x`: ANDing the two together
leaves only that one bit. This isn't a coincidence the formula happens to work — it's a direct
consequence of how carries propagate during addition.

The one documented exception to two's-complement negation (the most negative representable value
is its own two's complement) doesn't break this: `x & -x` still isolates exactly one bit for that
value — the sign bit itself, since that value has no other bit set to begin with.

### Why arithmetic right shift isn't quite division by two

For non-negative numbers, arithmetic right shift and division by two agree exactly. For negative
numbers, they diverge: arithmetic right shift rounds toward negative infinity (it keeps halving
and flooring), while ordinary division as most languages define it for integers truncates toward
zero. `-3 >> 1` is `-2`, not `-1`. This is a real behavioral difference, not a rounding footnote —
code that assumes `x >> 1` always equals `x / 2` for a signed type is relying on something that is
only true half the time.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It implements and cross-checks all four single-bit operations against a direct
bit-string manipulation, over 2000 random 8-bit words and bit positions; `clear_lowest_set_bit` and
`isolate_lowest_set_bit` against a brute-force bit scan, including GeeksforGeeks's own worked
instance (`x = 10101010`); the power-of-two check against counting set bits directly, for every x
from 0 through 299, including the worked instance `x = 16`; two's-complement negation against
Python's own modular arithmetic, over 2000 random values, including the most-negative-value
exception (`-128` in 8 bits); the arithmetic-vs-logical shift divergence on an all-ones (`-1`)
value, and the rounding-toward-negative-infinity behavior on `-3 >> 1`; and sign extension of `-42`
from 8 bits to 16 bits, decoded back to confirm the value survives exactly.

</section>

<section data-section="production">

## In production

### Where the signed/unsigned shift distinction actually bites

In C and C++, the `>>` operator's behavior — arithmetic or logical — is decided entirely by the
declared type of its left operand, signed or unsigned, not by the bit pattern itself. The same bits
shift differently depending only on how a variable was declared. This is a classic, quiet source of
bugs when code is ported between a signed and unsigned representation of "the same" value, or when
a bit pattern is reinterpreted (via a cast or a union) without updating the shift logic that
assumed the other signedness.

</section>

<section data-section="next">

## Where this goes next

Every trick in this topic touches one bit, or a handful of fixed ones, at a time. The next topic's
XOR exploits a different, whole-word property: applying it twice undoes it, no matter how many bits
are set.

</section>
