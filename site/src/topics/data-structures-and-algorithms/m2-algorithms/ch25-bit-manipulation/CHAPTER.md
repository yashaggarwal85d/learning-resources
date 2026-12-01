# Chapter 25 plan: Bit Manipulation (Data Structures & Algorithms, Milestone 2)

This is the contract for this chapter's three topics. The builder keeps to this entry. If a topic
really can't keep to it, record why under `OUTLINE.md` → "Changes from the chapter plan" and say
so in the report.

- **Planned:** 1 December 2026, from `syllabus/data-structures-and-algorithms.md` (Chapter 25) and
  Chapter 24's published handoff (topic 86, `dsa.cyclic-sort-place-index`, names "a single machine
  word's own bits, each one its own addressable slot" as this chapter's opening).
- **Registry fields shared by every topic:** `domain: 'data-structures-and-algorithms'`,
  `milestone: { number: 2, title: 'Algorithms' }`, `chapter: { number: 25, title: 'Bit
  Manipulation', section: '25.1' }`. The registry `title` and `syllabusTitle` are both the
  syllabus title word for word.
- **Folders:** all three topics live in `…/m2-algorithms/ch25-bit-manipulation/<folder>`, next to
  this file.
- **Status:** `dsa.backtracking-pruning` (Chapter 23) is still `status: 'held'` and every Chapter
  24 topic ships `held` behind it. The same applies here: every topic in this chapter ships as
  `status: 'held'`, fully built and reviewed to the same standard as a live topic, until Chapter 23
  is flipped live and the live cursor reaches this far.
- **Two syllabus bullets of this chapter are marked `(skipped)`** and get no topic: "Subset and
  submask enumeration" (submask iteration, Gosper's hack, sum-over-subsets DP) and "Bit-parallel
  algorithms" (SWAR, Shift-Or/Bitap, simdjson). Neither is taught here or assumed by any topic
  below.
- **Chapter 26 (Number Theory and Algebraic Algorithms) is entirely `(skipped)`** — every one of
  its bullets is marked skipped in the syllabus. This chapter's last topic therefore hands off
  directly to Chapter 27's first topic (`dsa.kmp-prefix-function`), not to anything in Chapter 26.
- **Inherits from earlier chapters** (used directly, not re-taught): `binary-numbers` and
  `word-ram` (both already live, early chapters — the fixed-width machine word every topic here
  manipulates); `big-o-theta-omega` (used throughout for the O(1)-per-operation framing of bit
  tricks); `swiss-table` (already live, Chapter 3, `dsa.simd-group-probing-tables` or equivalent —
  topic 89's own syllabus line names "Swiss-table matching (Ch.3)" directly as a motivating use of
  population count).
- **Named but not built on:** topic 89's syllabus line also names "rank/select (Ch.13)" as a
  motivating use of population count. That topic (`Rank and select on bitvectors`, Chapter 13) is
  itself marked `(skipped)` in the syllabus — it is mentioned here only as a one-line motivating
  example (hardware popcount is the primitive underneath it), never as a `uses` dependency, since
  the skipped topic teaches nothing this chapter can depend on.
- **Forward references (declared, not taught early):** none. This chapter is self-contained words-
  as-bits material; nothing here reaches forward to a chapter not yet covered.

---

## The chapter

### The problem it solves

Every topic in Chapters 21 through 24 worked at the level of an array: an indexable sequence of
whole values, each one a number, a comparison, a slot. This chapter drops one level further down,
into the fixed-width machine word itself — the thirty-two or sixty-four individually addressable
bits inside a single integer. The same questions the array chapters asked (is this one a duplicate,
how many of these are set, what's the smallest/largest one present) get asked again, but answered
by machine instructions operating on an entire word in a single cycle rather than by looping over
elements. A single word is no longer "one number"; it's many flags, operated on in parallel, for the
cost of one instruction.

### Order of ideas

1. **Masks and two's-complement tricks** (refresher) establishes the vocabulary every later topic
   in this chapter uses without re-deriving it: how to set, clear, toggle and test a single bit;
   why a power of two has exactly one bit set; why `x & -x` isolates the lowest set bit, which
   depends on how two's-complement negation actually works at the bit level; what sign extension
   and arithmetic-vs-logical shifts do differently.
2. **XOR tricks and Gray codes** builds the chapter's first genuinely new technique on top of that
   vocabulary: XOR's self-inverse property (`x ^ x == 0`, `x ^ 0 == x`) makes it the one operation
   where applying something twice undoes it, which is the single fact every single-number problem
   and the in-place XOR swap both exploit — along with the trap XOR swap falls into when the two
   operands alias the same memory location. Gray codes reuse the same single-bit-flip idea in the
   opposite direction: constructing a sequence where consecutive values differ by exactly one bit.
3. **Population count and bit scanning** closes the chapter by asking a different kind of question
   about a word: not which one bit matters, but how many are set, and where the first one is. These
   are the operations real hardware exposes directly (`POPCNT`, `TZCNT`, `LZCNT`) and the chapter's
   final payoff: the same lowest-set-bit isolation from topic 87 is what a software `POPCNT`
   fallback (SWAR) builds on when the hardware instruction isn't available, and population count is
   the exact primitive a Swiss table's SIMD-matched control bytes reduce to once a match mask is
   computed.

### Notation and running convention

Bits are indexed from 0 at the least-significant position, matching the exponent of the power of
two that bit represents. `x & -x` (not `x & (-x)`, parentheses are never needed around a unary
negation in this chapter's own worked traces) is written exactly as the syllabus line gives it.
Every worked instance is traced on an explicit, small bit width (8 bits unless a topic states
otherwise) so a reader can check every bit by hand; no topic in this chapter hides behind "and this
generalizes."

### Visual language for this chapter

Every word is drawn as a fixed row of individually-addressable cells (one per bit), most
significant bit on the left, matching the array-of-boxes visual language Chapters 21-24 already
established but one level smaller: a cell holds a single bit, not a value, and the chapter's
figures highlight individual bit positions the same way earlier chapters highlighted array indices.
Caramel marks the bit or bits an operation currently acts on; cherry marks a revealed answer;
cinnamon marks a second distinct role where a figure needs one (the XOR swap's aliasing trap, a
Gray-code neighbor).

---

## Topics

### Topic 87 — Masks and two's-complement tricks

- **id:** `dsa.masks-two-s-complement` · **folder:** `masks-two-s-complement` · **kind:** refresher
- **Scope (syllabus, clause by clause):**
  - "set/clear/toggle/test" — the four single-bit operations (`x | (1<<k)`, `x & ~(1<<k)`,
    `x ^ (1<<k)`, `(x >> k) & 1`) and why each is built from a shifted mask and one logical
    operator.
  - "power-of-two checks" — `x & (x-1) == 0` (for positive x) as a direct consequence of how
    subtracting 1 clears the lowest set bit and sets everything below it.
  - "isolating the lowest set bit with x & −x" — derived from two's-complement negation
    (`-x == ~x + 1`), not asserted: flipping every bit and adding one turns every bit below the
    lowest set bit from 0 to 1 (then carries stop), so ANDing with the original leaves only that
    one bit.
  - "sign extension and shifts" — why a right shift of a negative number must replicate the sign
    bit (arithmetic shift) rather than fill with zero (logical shift) to preserve the value's sign,
    and what sign extension does when widening a signed value to a larger word.
- **Outcomes:** write and justify each of the four single-bit operations from a shifted mask;
  derive (not just state) `x & (x-1)` and `x & -x` from two's-complement arithmetic; explain why
  arithmetic and logical right shift differ on negative numbers and when each is correct.
- **Concepts:** `introduces`: `bit-mask-ops`, `twos-complement-negation`, `lowest-set-bit-isolate`,
  `arithmetic-vs-logical-shift`. `uses`: `binary-numbers`, `word-ram`.
- **Bridge:** from topic 86's handoff, verbatim: "Every technique here still worked with an array,
  each element a full machine word. The next chapter drops below that level entirely: a single
  machine word's own bits, each one its own addressable slot."
- **Handoff:** to topic 88 — every trick in this topic touches one bit, or a handful of fixed
  ones, at a time. The next topic's XOR exploits a different, whole-word property: applying it
  twice undoes it, no matter how many bits are set.
- **Prerequisites / pre-notes terms:** `binary-numbers` (already live); pre-notes: two's-complement
  representation itself (not the tricks built on it — just what the representation is), since the
  reel derives `x & -x` from it rather than re-explaining what two's complement means.
- **Hook / visual idea:** an 8-bit word with a handful of bits set; set/clear/toggle/test traced as
  single-bit flips; `x & -x` traced by drawing `x`, `~x`, `~x + 1`, and the final AND, bit by bit,
  so the reader sees the carry chain that makes it work, not just the formula.
- **Primary sources to start from:** a current, authoritative bit-tricks reference (e.g. a
  well-regarded competitive-programming or systems reference covering two's-complement bit tricks
  with worked traces), fetched and checked, used to confirm the exact mask formulas and the
  two's-complement derivation, not as the sole source for any hardware claim.

### Topic 88 — XOR tricks and Gray codes

- **id:** `dsa.xor-tricks-gray-codes` · **folder:** `xor-tricks-gray-codes` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "single-number problems" — using `x ^ x == 0` and XOR's commutativity/associativity to find
    the one element that appears an odd number of times (typically once) among elements that
    otherwise appear in pairs, in O(n) time and O(1) extra space, with no sorting and no hash set.
  - "XOR swap and its aliasing trap" — swapping two variables via three XORs with no temporary
    variable, and the specific failure when both "variables" are actually the same memory location
    (the three-XOR sequence zeroes it instead of leaving it unchanged).
  - "Gray codes and their single-bit transitions" — a sequence enumerating all n-bit values where
    each consecutive pair (including wraparound) differs in exactly one bit; the standard binary-
    to-Gray conversion `g = b ^ (b >> 1)` and why it produces that property.
- **Outcomes:** solve the single-number class of problem using only XOR's self-inverse property;
  state precisely why XOR swap corrupts aliased operands and recognize when two references could
  alias; construct a Gray code sequence and verify the single-bit-transition property on it.
- **Concepts:** `introduces`: `xor-self-inverse`, `xor-swap-aliasing-trap`, `gray-code`. `uses`:
  `bit-mask-ops`, `twos-complement-negation`.
- **Bridge:** from topic 87's handoff, verbatim (above).
- **Handoff:** to topic 89 — XOR answered "which one bit (or element) is different." The next
  topic asks a question that needs more than a single bit's worth of answer: not which bit, but
  how many bits, and where the first one is.
- **Prerequisites / pre-notes terms:** none beyond topic 87's own introduced concepts (this
  chapter's refresher immediately before it); no new pre-notes terms needed.
- **Hook / visual idea:** a shuffled list of paired values plus one unpaired value; XOR-folding the
  whole list live, watching paired values cancel to zero and the unpaired value survive; a small
  aliasing-trap trace showing the XOR swap zeroing a single cell when both operands point at it.
- **Primary sources to start from:** a current, authoritative reference on the XOR single-number
  trick and on Gray code construction (e.g. a well-regarded algorithms reference with worked
  examples), fetched and checked, used to confirm the exact worked instances and the binary-to-Gray
  formula, not as the sole source for any complexity claim.

### Topic 89 — Population count and bit scanning

- **id:** `dsa.population-count-bit-scanning` · **folder:** `population-count-bit-scanning` ·
  **kind:** full
- **Scope (syllabus, clause by clause):**
  - "hardware POPCNT/TZCNT/LZCNT" — what each hardware instruction computes (set-bit count,
    trailing-zero count, leading-zero count) and why a dedicated instruction exists for operations
    that would otherwise cost a full word-width loop.
  - "SWAR popcount" — the software fallback technique (SIMD Within A Register): counting set bits
    across an entire word using only ordinary arithmetic and bitwise operations, in a fixed, small
    number of steps regardless of word width, for when the hardware instruction isn't available or
    isn't used.
  - "and their role in rank/select (Ch.13) and Swiss-table matching (Ch.3)" — named as motivating
    context for why these operations matter beyond puzzle problems: population count is the
    primitive under succinct rank/select structures (mentioned, not built — that topic is skipped)
    and under resolving a Swiss table's SIMD match mask into actual slot positions (built on the
    already-live `swiss-table` concept).
- **Outcomes:** state what each of POPCNT, TZCNT and LZCNT computes; implement SWAR popcount and
  explain why its step count doesn't grow with how many bits happen to be set; connect topic 87's
  lowest-set-bit isolation to bit-scanning (TZCNT) directly; explain, at the level of "what
  computation it replaces," why Swiss tables need a fast popcount-adjacent operation once their
  SIMD comparison produces a bitmask of matches.
- **Concepts:** `introduces`: `popcount`, `swar-popcount`, `trailing-leading-zero-count`. `uses`:
  `bit-mask-ops`, `lowest-set-bit-isolate`, `swiss-table`.
- **Bridge:** from topic 88's handoff, verbatim (above).
- **Handoff:** to Chapter 27's first topic (`dsa.kmp-prefix-function`), per that chapter's own
  opening: from counting and locating bits inside one machine word, to finding a pattern inside a
  much longer sequence — text.
- **Prerequisites / pre-notes terms:** `swiss-table` (already live, Chapter 3) named but not
  re-taught — pre-notes should give the one-sentence shape of what a Swiss table's control-byte
  match mask is, only as much as this topic's motivating example needs, nothing about the table's
  own design.
- **Hook / visual idea:** a single word with a visible mask of set bits after a simulated SIMD
  compare (standing in for a Swiss table's match result); counting them one hardware instruction's
  worth, side by side with the SWAR software trace doing the same count in a fixed number of steps.
- **Primary sources to start from:** a current, authoritative reference on SWAR popcount and on the
  hardware POPCNT/TZCNT/LZCNT instructions (e.g. Hacker's Delight-style bit-tricks references, or a
  current compiler/ISA intrinsics reference), fetched and checked, used to confirm the exact SWAR
  formula and the named hardware instructions, not as the sole source for any Swiss-table claim
  (which the already-live topic's own sources cover).
