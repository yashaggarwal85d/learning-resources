# FACT-CHECK — dsa.xor-tricks-gray-codes

Role: adversarial fact-checker and red team, re-deriving every claim from the fetched source texts
in `sources/`, independent of OUTLINE.md's framing.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | `x ^ x == 0` and `x ^ 0 == x` | Confirmed | `sources/wiki-xor-swap.txt`'s L3 ("there is a bit string, 0... such that A⊕0=A for any A") and L4 ("Each element is its own inverse: for each A, A⊕A=0"). Re-derived independently over 2000 random pairs: every `x ^ x` equals 0 and every `x ^ 0` equals `x`. |
| 2 | XOR is commutative and associative | Confirmed | `sources/wiki-xor-swap.txt`'s L1 and L2, stated as the properties the swap's own correctness proof depends on. Re-derived independently over 2000 random triples: `a^b == b^a` and `(a^b)^c == a^(b^c)` in every case. |
| 3 | XOR-folding a list where every value appears exactly twice except one isolates that value, O(n) time, O(1) space | Confirmed | `sources/gfg-single-number.txt`'s worked example and "Expected Approach" section, with its own C++ implementation. Re-derived independently over 2000 random instances (random pair-counts and a random singleton), cross-checked against a `collections.Counter`-based solution. |
| 4 | The fold's result doesn't depend on the order the list is visited in | Confirmed, independently derived (neither source states this as its own sentence — it follows from claims 1-2, not a quoted claim) | Re-derived from claims 1-2: any two adjacent terms in the fold can be swapped without changing the running total (commutativity), and the grouping of the fold doesn't matter either (associativity), so every pairing of two equal values can be moved next to each other and cancelled regardless of the list's order. Verified directly: for the worked instance `[4, 1, 2, 1, 2]`, all 120 permutations were XOR-folded and all 120 produced the same final value, 4. |
| 5 | The three-line XOR swap (`x:=x^y; y:=x^y; x:=x^y`) exchanges two variables' values with no temporary variable | Confirmed | `sources/wiki-xor-swap.txt`'s pseudocode and its step-by-step correctness proof via L1-L4. Re-derived independently over 2000 random integer pairs: the three-line sequence always matched a plain tuple swap. |
| 6 | When both operands alias the same storage location, the first XOR zeroes it and it stays zero | Confirmed | `sources/wiki-xor-swap.txt`: "the algorithm fails if x and y use the same storage location, since the value stored in that location will be zeroed out by the first XOR instruction, and then remain zero." Re-derived independently: simulating a single shared cell through the same three lines always ends at 0, regardless of the cell's starting value (checked over 2000 random starting values). |
| 7 | A guard clause (`if (x == y) return;`) is the practical fix for the aliasing case | Confirmed | `sources/wiki-xor-swap.txt`'s C code example, which the article's own prose explains uses "a guard clause to exit the function early if they are equal." Re-derived independently: a guarded version of the aliased-index swap leaves the element unchanged, while the unguarded version always zeroes it, over 2000 random starting values. |
| 8 | The XOR swap is mostly a novelty on modern hardware: register-move latency is near zero and the three XORs form a strictly sequential dependency chain | Confirmed | `sources/wiki-xor-swap.txt`'s "Reasons for avoidance in practice" section, quoted verbatim in SOURCES.md. This is a hardware-behavior claim taken as stated by the source, not independently re-measured (no microbenchmark is run in this topic). |
| 9 | A Gray code's defining property: every two adjacent codewords, including the wraparound, differ in exactly one bit | Confirmed | `sources/wiki-gray-code.txt`'s opening definition ("two successive values differ in only one bit") and its "contiguous set of integers, or... a circular list" framing, which explicitly includes the wraparound case. Re-derived independently: for n = 1 through 8, every adjacent pair in the generated Gray sequence — including the last-to-first wraparound pair — differs in exactly one bit, checked via direct Hamming-distance count. |
| 10 | The reflect-and-prefix recursive construction | Confirmed | `sources/wiki-gray-code.txt`'s worked n=2-to-n=3 example, quoted verbatim. Re-derived independently: a direct recursive implementation of reflect-and-prefix produces, for n = 1 through 8, the identical sequence as the closed-form formula (claim 11) applied to every n-bit value in order. |
| 11 | The closed-form conversion `g = b ^ (b >> 1)` | Confirmed | `sources/wiki-gray-code.txt`'s `BinaryToGray` function, quoted verbatim, and the article's own statement that "the nth Gray code is obtained by computing n⊕⌊n2⌋" (n XOR n-shifted-right-by-1). Re-derived independently and cross-checked against claim 10's reflect-and-prefix construction. |
| 12 | Gray codes were motivated by physical position encoders, to bound the error from reading a multi-bit value mid-transition | Confirmed | `sources/wiki-gray-code.txt`: "the codes for any two consecutive positions will differ by only one bit and, consequently, only one bit can change at a time. In this case, the maximum position error will be small." This is a physical-engineering claim taken as stated by the source; no physical encoder is built or simulated in this topic. |

## Red team

- **Step 2 predict — "addition" as a tempting wrong answer:** checked directly — folding
  `[4, 1, 2, 1, 2]` with `+` gives `4+1+2+1+2 = 10`, not 4; addition never cancels a repeated value
  back to zero (`1+1 = 2`, not 0), so the temptation is purely that addition also "combines" every
  element, not that it produces a near-miss answer.
- **Step 2 predict — "AND" and "OR" as tempting wrong answers:** checked directly — for the same
  instance, folding with AND gives 0 (since every value ANDed together quickly collapses to the
  bits common to all of them, which isn't the singleton) and folding with OR gives 7 (the union of
  every set bit across all five values, not the singleton 4). Neither is self-inverse (`x & x == x`,
  `x | x == x`, not 0), so repeated values don't cancel under either operator.
- **Step 5 predict — "it swaps fine, since x == y" as the tempting wrong answer:** checked
  directly — the trap isn't that the values differ, it's that overwriting the single shared cell
  with the result of `cell ^ cell` (which is 0, correctly, since the values are equal) still
  destroys the only copy of that value, because there's only one storage location to begin with,
  not two. Verified the "no-op" intuition would be correct for the ordinary three-line swap with a
  temporary variable, which is exactly why the XOR version's different behavior is surprising.
- **Edge case — the single-number trick when the array has only one element:** the fold immediately
  returns that element (`0 ^ x == x`), checked directly; no special-casing needed.
- **Edge case — Gray code at n=0:** the zero-bit code is the single empty-string entry per the
  source's own recursive base case; `binary_to_gray(0) == 0` trivially, checked directly, and not
  given as a worked instance in the reel since it's a degenerate base case rather than a
  teachable one.
- **Currency check:** XOR's algebraic properties, the XOR-swap aliasing behavior, and the Gray
  code's defining property and construction are mathematical/architectural facts with no "current
  version" to go stale; re-fetched 2026-12-01, same content as any earlier reading of these pages
  would show.

Fact-check completed 2026-12-01, self-review (no independent reviewer ran).
