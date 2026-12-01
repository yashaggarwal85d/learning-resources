# OUTLINE — dsa.masks-two-s-complement

## Learning outcomes

1. Write and justify each of the four single-bit operations (set, clear, test, toggle) from a
   shifted mask.
2. Derive, not just state, `x & (x-1)` (clear the lowest set bit) and `x & -x` (isolate it) from
   two's-complement arithmetic.
3. Explain why arithmetic and logical right shift differ on negative numbers, and when each is the
   correct one to reach for.

## Steps (refresher: ~5 minutes, a fast recap)

### Step 1 — Hook
- **fig:** `FourBitOps`
- **Visual idea:** one 8-bit word; the four single-bit operations (set, clear, test, toggle)
  traced live on the same starting word, each shown as a shifted mask combined with one logical
  operator.
- **On screen:** the word as 8 individually-boxed bits; a mask built beside it for each operation;
  the result word after each.
- **Caption:** names all four operations as "one shifted mask, one logical operator."
- **Narrator's line:** opens by naming what every trick in this topic shares — a single bit
  position, addressed by a shifted mask — before any one trick is traced.

### Step 2 — Clear the lowest set bit
- **fig:** `ClearLowestSetBit`
- **Visual idea:** `x & (x-1)` traced bit by bit on a worked instance: x, x-1 (showing exactly
  which bits flip when subtracting 1), and the AND result with the lowest set bit now cleared.
- **On screen:** three stacked 8-bit rows (x, x-1, result), the lowest set bit and everything below
  it highlighted in x-1's row to show what subtracting 1 actually does there.
- **takeaway:** "Subtracting 1 flips the lowest set bit and everything below it to show the AND."
- **Narrator's line:** explains why subtracting 1 is the mechanism, not just states the formula —
  what specifically happens to the bits below the lowest set bit, and why ANDing with the original
  keeps everything else unchanged.

### Step 3 — Predict: power of two
- **fig:** `PredictPowerOfTwo`
- **predict:** given `x & (x-1)` clears the lowest set bit, what does `x && !(x & (x-1))` test?
  Options: "whether x is even" (tempting — also bit-related, but wrong: evenness is about the
  single lowest bit, not the whole pattern), "whether x is a power of two" (correct), "whether x
  has exactly two set bits" (plausible-sounding, but backwards — it's exactly one bit, not two),
  "whether x is negative" (unrelated to this expression). Explain: a power of two has exactly one
  set bit, so clearing its lowest (only) set bit leaves zero; anything else has at least one bit
  left over.
- **Narrator's line:** poses it as "you already know what clears the lowest set bit — what does it
  mean when clearing it leaves nothing behind?"

### Step 4 — Isolate the lowest set bit
- **fig:** `IsolateLowestSetBit`
- **Visual idea:** `x & -x` traced via two's-complement negation: x, ~x (bit-flip), ~x + 1 (the
  carry chain that turns every 0-below-the-lowest-set-bit in ~x back to 0, and that one bit itself
  back to 1), and the final AND against x, landing on just the lowest set bit.
- **On screen:** four stacked 8-bit rows (x, ~x, -x = ~x+1, x & -x), the carry propagation through
  the trailing zeros shown explicitly rather than skipped.
- **takeaway:** "Negation's carry chain flips exactly the bits that clearing-and-isolating needs."
- **Narrator's line:** this is the step that actually derives the famous `x & -x` trick instead of
  just quoting it — walks the carry chain so the reader sees why negation, specifically, produces
  a value that ANDs down to one bit.

### Step 5 — Arithmetic vs logical shift
- **fig:** `ShiftSignFill`
- **Visual idea:** the same negative 8-bit value right-shifted twice, side by side: arithmetic
  shift (vacated high bits filled with the sign bit, value stays negative) and logical shift
  (vacated high bits filled with zero, the same bits now read as a large positive number).
- **On screen:** two rows under one starting value, each shift's newly-filled bits highlighted in
  the color marking what filled them (sign bit vs. zero).
- **takeaway:** "Arithmetic shift repeats the sign bit; logical shift always fills with zero."
- **Narrator's line:** names the one fact that decides which shift is correct for a given value —
  does the bit pattern represent a signed quantity whose sign must survive the shift?

### Step 6 — Sign extension
- **fig:** `SignExtend`
- **Visual idea:** the same negative value widened from 8 bits to 16, the added high bits filled
  with a repeated copy of the sign bit — the same rule from step 5, now widening instead of
  shrinking.
- **On screen:** the 8-bit value on top, the 16-bit widened value below it, the newly-added bits
  highlighted as copies of the original sign bit.
- **Narrator's line:** connects this explicitly back to step 5 rather than treating it as a new
  idea — the same "repeat the sign bit" rule, just filling bits added on the left instead of bits
  vacated on the right.

### Step 7 — Recap
- **fig:** `Recap`
- **Visual idea:** four cards — set/clear/toggle/test, clear/isolate the lowest set bit, the
  power-of-two check, sign-aware shifting/extension — as one shared toolkit built from masks and
  two's complement.
- **Narrator's line:** closes by naming what every one of these tricks assumed (a single fixed-
  width machine word) and hands off to the next topic's different whole-word property.

## Engagement arc
- Hook: step 1.
- Predict: step 3 (within the first four steps, as required for a refresher).
- Takeaways: steps 2, 4, 5 — three, meeting the minimum.
- Recap: step 7.

## Post-notes headings
- `outcomes` — the three learning outcomes above.
- `internals` — the full carry-chain argument for `x & -x`, generalized beyond the one worked
  instance; why the most-negative-value exception to two's-complement negation doesn't break
  `x & -x` (it still isolates a bit, just the sign bit itself).
- `lab` — run `examples.py`'s bit-level trace functions against brute-force checks across many
  random words.
- `production` — where sign-aware shifting actually bites (C's `>>` on a signed vs. unsigned type
  of the same bit pattern; the specific trap this is for cross-language ports).
- `frontier` / `next` — handoff to XOR's whole-word self-inverse property.

## Examples to execute (examples.py)
- `clear_lowest_set_bit(x)`, `isolate_lowest_set_bit(x)`, `is_power_of_two(x)`, each cross-checked
  against a brute-force bit-by-bit reimplementation over many random words.
- `turn_on_kth_bit`, `turn_off_kth_bit`, `is_kth_bit_set`, `toggle_kth_bit`, cross-checked the same
  way.
- `arithmetic_shift_right`, `logical_shift_right`, `sign_extend`, verified against Python's own
  signed/unsigned semantics on fixed-width simulated words (Python ints are arbitrary-precision, so
  these must be implemented explicitly against a fixed bit width, not relied on from `>>`).

## Bridge and handoff
- **Bridge** (from topic 86's handoff, verbatim): "Every technique here still worked with an
  array, each element a full machine word. The next chapter drops below that level entirely: a
  single machine word's own bits, each one its own addressable slot."
- **Handoff** (to topic 88, verbatim): "Every trick in this topic touches one bit, or a handful of
  fixed ones, at a time. The next topic's XOR exploits a different, whole-word property: applying
  it twice undoes it, no matter how many bits are set."

## Concept ledger
- `introduces`: `bit-mask-ops`, `twos-complement-negation`, `lowest-set-bit-isolate`,
  `arithmetic-vs-logical-shift`.
- `uses`: `binary-numbers`, `word-ram`.
- `declared`: none.

## Claims list
1. The four single-bit operations as shifted-mask formulas — source: gfg-bit-tricks.txt.
2. `x & (x-1)` clears the lowest set bit; `x & ~(x-1)` extracts it — source: gfg-bit-tricks.txt.
3. The power-of-two check `x && !(x & (x-1))`, worked instance x = 16 — source: gfg-bit-tricks.txt.
4. Arithmetic right shift fills the vacated high bit with the sign bit — source:
   gfg-bit-tricks.txt (general statement) and wiki-arithmetic-shift.txt (precise MSB-fill
   definition).
5. Two's-complement negation as invert-then-add-one, with its one stated exception (the most
   negative value is its own two's complement) — source: wiki-twos-complement.txt.
6. Arithmetic right shift is equivalent to division by two only for non-negative numbers; for
   negative numbers it rounds toward negative infinity — source: wiki-arithmetic-shift.txt.
7. The language-level fact that `>>`'s behavior in C/C++ depends on the operand's signedness, not
   the value — source: wiki-arithmetic-shift.txt.
