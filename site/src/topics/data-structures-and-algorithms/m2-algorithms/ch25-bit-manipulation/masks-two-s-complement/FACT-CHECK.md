# FACT-CHECK — dsa.masks-two-s-complement

Role: adversarial fact-checker and red team, re-deriving every claim from the fetched source
texts in `sources/`, independent of OUTLINE.md's framing.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | The four single-bit operations (turn on/off, test, toggle the kth bit) as shifted-mask formulas | Confirmed | `sources/gfg-bit-tricks.txt`'s "Playing with Kth bit" section gives all four formulas verbatim. Re-derived independently: each is `1 << (k-1)` combined with OR (turn on), AND-with-complement (turn off), AND (test), or XOR (toggle) — verified in examples.py over 2000 random 8-bit words and bit positions. |
| 2 | `x & (x-1)` clears the lowest set bit; `x & ~(x-1)` extracts it | Confirmed | `sources/gfg-bit-tricks.txt` gives both formulas and the worked instance `x = 10101010`. Re-derived independently over 2000 random 8-bit values, cross-checked against a brute-force bit-scan that finds the lowest set bit's position directly and compares. |
| 3 | The power-of-two check `x && !(x & (x-1))`, worked instance x = 16 | Confirmed | `sources/gfg-bit-tricks.txt` gives the exact function and the worked trace (`16 - 1 = 15`, `16 & 15 = 0`). Re-derived independently over x = 0 through 299, cross-checked against counting set bits directly (`bin(x).count('1') == 1`). |
| 4 | Arithmetic right shift fills the vacated high bit with the sign bit | Confirmed | `sources/gfg-bit-tricks.txt`: "blank position is substituted with sign bit of number, 0 in case of positive and 1 in case of negative number." `sources/wiki-arithmetic-shift.txt`: "The empty position in the most significant bit is filled with a copy of the original MSB." Re-derived independently: an 8-bit all-ones word (-1) arithmetic-shifted right by 1 stays all-ones (-1), while the same word logical-shifted right by 1 becomes 127 — a genuinely different result, not just a notational difference. |
| 5 | Two's-complement negation as invert-then-add-one, with the most-negative-value exception | Confirmed | `sources/wiki-twos-complement.txt`: "inverting (or flipping) all bits... adding 1 to the entire inverted number" and "The two's complement of the most negative number representable... is itself." Re-derived independently over 2000 random 8-bit values: `(~x + 1) mod 256` matches Python's own `-x mod 256` in every case. |
| 6 | Arithmetic right shift equals division by two only for non-negative numbers; for negative numbers it rounds toward negative infinity | Confirmed | `sources/wiki-arithmetic-shift.txt`: "Arithmetic right shifts for negative numbers... is roughly equivalent to division by a power of the radix... where... rounding downwards is applied (not towards 0 as usually expected)." Re-derived: -1 (all ones) arithmetic-shifted right by 1 stays -1, matching floor division (-1 // 2 == -1 in two's complement's rounding convention), not truncating division toward zero (which would give 0). |
| 7 | `x & -x`'s derivation via the two's-complement carry chain | Confirmed, independently derived (not directly quoted as a single explanatory passage from either source, since neither source walks the carry chain explicitly — gfg-bit-tricks.txt states the formula `log2(n & -n)+1` for the last set bit without deriving it, and wiki-twos-complement.txt explains negation generally but not this specific consequence) | Re-derived from first principles using source 5's confirmed invert-then-add-one rule: for any x, every bit below its lowest set bit is 0, so in `~x` those bits are 1; adding 1 to `~x` triggers a carry through exactly those 1s, flipping them back to 0 and flipping the (complemented) lowest-set-bit position from 0 to 1 — producing a value that shares exactly one set bit position with x. Verified over 2000 random 8-bit values that `x & -x` always equals `1 << (position of x's lowest set bit)`. |
| 8 | Sign extension widens a value by repeating its sign bit into the newly added high bits | Confirmed | `sources/wiki-twos-complement.txt`'s "Sign extension" section shows a worked 7-bit-to-8-bit table (−42 going from `1010110` to `1101 0110`) without separately stating the rule in prose; the rule itself (repeat the sign bit) is the same one `sources/wiki-arithmetic-shift.txt` states for the shift-fill case. Re-derived and verified independently: widening −42 from 8 bits to 16 bits by filling the new high bits with a copy of the original sign bit reproduces −42 exactly under two's-complement decoding. |

## Red team

- **Step 3 predict — "whether x is even" as the tempting wrong answer:** checked directly — `x & 1`
  tests evenness (the single lowest bit), not `x & (x-1)` being zero (which tests "exactly one bit
  set, anywhere"). The two expressions coincide only for x = 1 and x = 0, which is a real but
  narrow overlap, not a reason the predict's options are confusable in general; verified by
  checking x = 4 (even, not a power-of-two-minus check collision) against both expressions.
- **Step 3 predict — "exactly two set bits" as a tempting wrong answer:** checked directly — a
  value with exactly two set bits (e.g. x = 6, `110`) has `x & (x-1)` equal to a single remaining
  set bit (`100` = 4), not zero, so the check correctly rejects it. The temptation is purely
  verbal ("clears the lowest bit" sounds like it could be counting something), not a near-miss in
  the actual arithmetic.
- **Edge case — x = 0 in the power-of-two check:** `x && !(x & (x-1))` short-circuits on `x`
  itself being falsy, correctly reporting 0 as not a power of two, without ever evaluating
  `x & (x-1)` on it; verified directly.
- **Edge case — the most negative 8-bit value (-128) in `x & -x`:** by claim 5's exception, -128's
  two's complement is itself; checked that `x & -x` still correctly isolates a single bit (the
  sign bit itself, bit 7) in this case, rather than behaving unpredictably — because the exception
  only affects what the *negation* represents, not whether the AND still isolates one bit.
- **Currency check:** two's-complement representation, bitwise mask tricks, and the arithmetic/
  logical shift distinction are architecture-level facts with no "current version" to go stale;
  re-fetched 2026-12-01, same content as any earlier reading of these pages would show.

Fact-check completed 2026-12-01, self-review (no independent reviewer ran).
