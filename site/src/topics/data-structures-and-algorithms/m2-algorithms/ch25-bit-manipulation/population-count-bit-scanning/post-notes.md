<section data-section="outcomes">

## After this topic you can

- State precisely what POPCNT, TZCNT and LZCNT each compute, and why they return the word's own
  bit width — a defined sentinel, not an undefined result — on a zero input.
- Trace SWAR popcount's masked-add folds and explain why its step count is fixed by the word's
  width, and say when the Kernighan/Wegner `x & (x-1)` loop (topic 87's own trick, reused) is
  actually the faster choice instead.
- Derive `ffs(x) = w - clz(x & -x)` from topic 87's isolate-lowest-set-bit trick, without treating
  it as a fact to memorize separately.
- Explain, at the level of "what computation it replaces," why resolving a Swiss table's SIMD
  match mask into actual slot positions needs exactly the clear-and-repeat loop from step 7.

</section>

<section data-section="internals">

## Into the internals

### The full SWAR masked-add family

`popcount64a` (the version this topic's step 3 traces) uses 24 arithmetic operations: six rounds
of mask-and-add, doubling the group width each round. Two faster variants exist for the same idea.
`popcount64b` subtracts instead of masking-then-adding for the first round (`x -= (x >> 1) & m1`),
then switches to plain addition with overflow allowed to spill into neighboring byte lanes once the
per-nibble counts are small enough to never carry into each other — 17 operations, better on
machines where multiplication is slow. `popcount64c` goes further: after the same nibble-count
step, a single multiply by `0x0101010101010101` sums all eight byte-lane counts into the top byte
at once (each byte lane's count ends up shifted into a different position by the multiply, and they
add together without needing six more rounds) — 12 operations total, one of them a multiply, best
when multiplication is fast.

### Popcount and find-first-set are mutually expressible

Two cross-identities tie this topic's two halves together without new machinery:
`ffs(x) = pop(x ^ (x - 1))` and `ffs(x) = popcount(x ^ ~-x)`. Either lets a platform with a fast
Hamming-weight instruction but no dedicated find-first-set instruction compute ffs anyway — exactly
the situation SPARC's POPC was meant to serve (see "In production" below for how reliably SPARC
actually delivers it in hardware).

### Hamming distance, XOR, and topic 88

The Hamming distance between two equal-length words — the count of positions where they differ —
is just the population count of their XOR: `hamming_distance(A, B) = popcount(A ^ B)`. Topic 88's
XOR already computes "which bits differ" as a single value; this topic's popcount answers "how
many" on top of that same XOR, the same composition pattern as step 4's SWAR-vs-loop choice: one
operation reused as the input to a second, different operation.

### Rank/select, named and left out

Population count and bit-scan are the primitive underneath succinct rank/select data structures:
given a large bit-vector, "rank(i)" (how many set bits appear before position i) and "select(k)"
(where is the k-th set bit) can both be answered in O(1) by precomputing small-block popcounts and
combining them with the per-word popcount this topic covers. The structure itself — the
precomputed block layout, the combining formula — is out of scope here; its syllabus topic is
marked skipped, so it is named as motivating context only, never built.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It cross-checks SWAR popcount and the Kernighan loop against Python's own
`int.bit_count()` across the zero word, the all-ones word, a single-bit word, and 5,000 random
32-bit words — every one of them agreeing exactly, including the loop's iteration count matching
the true set-bit count. It reproduces the find-first-set source's own worked example (ctz=3,
clz=16, ffs=4) and the x86 source's own worked example (`0x000f0000` giving LZCNT=12, an
equivalent-BSR index of 19, and their sum landing on 31 — the word width minus one). It checks the
zero-word sentinel convention directly (`ctz(0, 32) == clz(0, 32) == 32`) and verifies
`ffs_from_isolate`, the `w - clz(x & -x)` derivation, against the brute-force `ffs` for every one
of those same test words. Finally it builds a match mask from a chosen set of lane positions and
confirms the clear-and-repeat loop recovers exactly those positions back.

</section>

<section data-section="production">

## In production

### The instruction existing isn't the instruction being fast

SPARC's 64-bit v9 architecture defines a POPC instruction, but most real implementations don't
actually execute it — the operating system traps and emulates it instead, which can make "there's
a hardware popcount instruction" and "popcount is fast on this machine" two different facts about
the same CPU. x86 has its own version of the same gap: early AMD processors (Excavator through Zen
2) implement the BMI2 PDEP/PEXT instructions in microcode rather than dedicated hardware circuitry,
running them significantly slower than equivalent code built from other instructions — a dedicated
software workaround ("zp7") was in fact faster on those chips than using the "proper" instruction
at all. A CPUID flag confirming an instruction's presence says nothing about its latency.

### Fallback encodings keep old binaries running

x86 handles the "what if this CPU predates the new instruction" problem at the encoding level
rather than requiring every caller to branch on a feature flag: LZCNT's machine encoding, if the
CPU doesn't support the ABM feature set, is executed as the older BSR instruction instead; TZCNT
falls back to BSF the same way. A binary compiled assuming LZCNT/TZCNT still runs correctly on
older hardware — it just loses the newer instructions' defined-on-zero guarantee (BSR and BSF are
undefined on a zero input, where LZCNT and TZCNT are defined), a subtle correctness gap that only
shows up if the fallback path is ever exercised on a zero word.

</section>

<section data-section="frontier">

## At the frontier

Nobody hand-writes SWAR popcount in new production code if they can avoid it: GCC's
`__builtin_popcount` and C++20's `std::popcount` (and equivalents in other languages' standard
libraries) compile straight to the hardware instruction when the target supports it, falling back
to an efficient software implementation only when it doesn't — the compiler, not the programmer,
decides which path this topic's two algorithms actually take. The place this topic's techniques
show up next in this course is the very motivating example from the hook: resolving a Swiss
table's SIMD-compare match mask back into the slot positions worth probing is exactly step 7's
clear-and-repeat loop, applied to real hash-table code instead of a toy 8-bit example.

</section>

<section data-section="next">

## Where this goes next

Counting and locating bits inside one machine word is as far as a single word goes. The next
chapter moves to a much longer sequence — text — and asks the analogous question at that scale:
not where a bit is inside a word, but where a pattern is inside a string.

</section>
