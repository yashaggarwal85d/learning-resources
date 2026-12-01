# OUTLINE — dsa.population-count-bit-scanning

## Learning outcomes

1. State what each of POPCNT, TZCNT and LZCNT computes, and why each gives a defined result (the word's bit width) on a zero input instead of an undefined one.
2. Trace SWAR popcount and explain why its step count is fixed by the word's bit width, never by how many bits happen to be set — and when the Kernighan/Wegner `x & (x-1)` loop (built from topic 87's lowest-set-bit clear) is actually faster.
3. Derive `ffs(x) = w - clz(x & -x)`, connecting topic 87's `x & -x` isolate-lowest-set-bit trick directly to a bit-scan instruction.
4. Explain, at the "what computation it replaces" level, why turning a Swiss table's SIMD match mask into actual slot positions to probe needs a trailing-zero-count loop.

## Reel — 8 steps

### Step 1 — Hook
**Title:** "A SIMD compare returns a mask of matches. Which lanes, and how many?"
**fig:** `MatchMaskHook`
**Visual:** a row of 8 lane boxes (standing in for a Swiss-table group, without re-teaching it), most empty, 3 lit up after a simulated compare; the result lands as a single 8-bit mask value drawn below the lanes (e.g. `10010100`). What's on screen: the lane row above, the mask value assembling bit by bit beneath it as each lane's compare result lands.
**Moves:** `Draw` the compare sweeping left to right lighting matched lanes; the mask value's bits appear in sync, one per lane, assembling into a single number.
**Final frame:** the mask value sitting there as *just a number* — the question the step leaves open: that number says which lanes matched, but how do you get back to "lanes 2, 4, 7" from it?
**Caption:** a number can encode a whole row of lanes — but reading positions back out of it isn't free.
**Narrator's line:** she doesn't re-explain Swiss tables; she asks what the learner would do, right now, with an integer that is somehow "really" three specific lane numbers.

### Step 2 — Predict (within first 4 steps)
**Title:** "POPCNT counts a word's set bits in one instruction. What do TZCNT and LZCNT count?"
**fig:** `TzcntLzcntPredict`
**predict options:**
- "Also the total number of set bits, just with different names" (tempting: all three sound like 'bit-counting' instructions)
- "The number of zero bits counted in from one end — trailing from the right, leading from the left" (correct)
- "The position of the word's single highest set bit, as a power of two"
- "Nothing new — they're identical to POPCNT on every platform"
**explain:** POPCNT answers "how many". TZCNT and LZCNT answer "where's the nearest edge" — how many zeros sit before the first 1, counted from the low end (trailing) or the high end (leading). They're a different question, not a renamed one — and the x86 page's own worked example makes the split concrete: the same 32-bit word gives different trailing- and leading-zero counts because the count direction changes which run of zeros is being measured.
**Visual:** the step-1 mask value with a cursor sweeping in from the right (trailing) and from the left (leading), each stopping at the first 1 it meets, counting zeros as it goes.
**Moves:** `Reticle` sweeping from each end to the first 1; a running zero-count ticking up beside each sweep.

### Step 3 — SWAR popcount traced (no takeaway: the "from" step for the phone swipe test)
**Title:** "Count every bit in a fixed number of folds — pairs, then nibbles, then bytes."
**fig:** `SwarPopcountTrace`
**Visual:** an 8-bit word (e.g. `10110110`) folded three times: first each adjacent pair of bits is summed into a 2-bit count, then each adjacent pair of those 2-bit counts is summed into a 4-bit count, then the two 4-bit counts are summed into the final byte count (5). Three fold rows stacked under the original word.
**Moves:** `Draw` each fold's addition brackets closing over pairs of cells; `Decode` each fold row's resulting counts appearing in place.
**Final frame:** the final count (5) sitting under the original word, reached in exactly 3 folds for this 8-bit word — never fewer, never more, regardless of which 5 of the 8 bits were set.
**Caption:** three folds for 8 bits, every time — the width decides the fold count, not the bits.

### Step 4 — Takeaway + predict pivot to Kernighan loop
**Title:** "SWAR's fold count is fixed by the word's width. When does counting bits one at a time win instead?"
**fig:** `KernighanVsSwarPredict`
**takeaway:** "SWAR's step count is fixed by the word's width — never by how many bits are set."
**predict options:**
- "Never — SWAR is always at least as fast"
- "When almost none of the word's bits are set, because `x & (x-1)` clears one bit per loop and only runs popcount(x) times" (correct)
- "Only on 64-bit words, never on 32-bit words"
- "Only when the word is exactly zero"
**explain:** topic 87's `x & (x-1)` clears exactly the lowest set bit each time; looping it until the word is zero takes exactly as many iterations as there are set bits. For a 32-bit word with only 2 bits set, that's 2 iterations versus SWAR's fixed 5 folds — the loop wins precisely when bits are sparse, and loses badly when they're dense (worst case: every bit set, 32 iterations).
**Visual:** side-by-side race: the fixed 5-fold SWAR ladder from step 3's style, against a `x & (x-1)` loop clearing one lit bit per tick on a mostly-zero word, finishing before SWAR's folds do.
**Moves:** `Plot` two counters ticking up on parallel tracks at different fixed vs. variable rates.

### Step 5 — ffs/ctz/clz derivation
**Title:** "ffs(x) = w − clz(x & −x) — topic 87's isolated lowest bit, fed straight into a leading-zero count."
**fig:** `FfsFromIsolate`
**Visual:** `x & -x` isolates the lowest set bit (topic 87's trick, redrawn compactly); that isolated single-bit word is then fed into a leading-zero count, and `w` minus that count lands on the 1-based find-first-set position.
**Moves:** `Draw` the isolate step collapsing the word to one bit; `Decode` the clz count appearing beside it; `Eq` assembling `ffs(x) = w - clz(x & -x)` as the final line.
**takeaway:** "Isolate the lowest set bit, count the zeros above it, subtract from the width — that's find-first-set built from topic 87's own trick."
**Caption:** one line turns an isolate-lowest-bit trick into a bit-scan result, no lookup table required.

### Step 6 — Worked numeric example, hardware's defined zero case
**Title:** "The same 32-bit word, four different answers: ctz, clz, ffs, and what happens at zero."
**fig:** `WorkedCtzClzFfs`
**Visual:** the 32-bit word from the find-first-set source (`00000000000000001000000000001000`) with its lowest set bit at position 3; ctz=3, clz=16, ffs=4 labelled against the word; then the same scene replayed with an all-zero word, landing on the hardware-defined sentinel (32, the word's own width) rather than a crash or garbage value.
**Moves:** `Reticle` locating the bit for ctz and clz each from their own end; a final beat replaying the whole word as zero, landing the sentinel value.
**takeaway:** "On a zero word, hardware TZCNT/LZCNT return the word's own bit width — a defined sentinel, not an undefined crash."
**Caption:** the empty-word case isn't an afterthought; it's part of what makes these instructions safe to use directly, unlike the legacy BSF/BSR they're built to replace.

### Step 7 — Back to the hook: mask → slot positions
**Title:** "Back to the match mask: clear the lowest set bit, read its position, repeat."
**fig:** `MaskToSlots`
**Visual:** step 1's 8-bit mask (`10010100`) run through a TZCNT loop: find the lowest set bit's position (2), record it as a matched lane, clear it with `x & (x-1)`, repeat (4, then 7), stop at zero. Three loop ticks, each landing one lane number.
**Moves:** `Reticle` landing on the lowest set bit each tick; `Draw` the bit clearing; a running list of recovered lane numbers assembling beside the lane row from step 1.
**Final frame:** the three lane numbers (2, 4, 7) sitting beside the original lane row, now matching it exactly — the question step 1 left open, answered.
**Caption:** this loop — find the lowest bit, clear it, repeat — is exactly what turns a Swiss table's SIMD match mask back into the slot positions it has to probe.

### Step 8 — Recap
**Title:** "One mask, three questions: how many, where's the edge, where exactly."
**fig:** `Recap`
**Visual:** the three primitives laid side by side on one word — POPCNT (how many), TZCNT/LZCNT (where's the nearest edge), and the clear-and-repeat loop (where exactly, one position at a time) — with a line back to topic 87's bit tricks and forward to the Swiss-table mask from step 1.
**Moves:** `Surface` or simple fade-in grouping of the three labelled primitives over the recurring word/mask motif.

## Engagement arc

- Hook: step 1 (an unresolved integer that's "really" several lane positions).
- Predicts: step 2 (POPCNT vs. TZCNT/LZCNT) and step 4 (SWAR vs. Kernighan loop) — both within the first half of the reel.
- Takeaways: steps 4, 5, 6 (never step 3, the reel test's "from" step — QUALITY.md #64/#59, confirmed twice already this chapter).
- Surprising number: SWAR's fold count never changes (3 folds for any 8-bit word) while the Kernighan loop's iteration count swings from 0 to the word's full width.
- Recap: step 8, tying POPCNT/TZCNT/LZCNT/SWAR/Kernighan together and closing the loop back to the hook's mask.

## Narrator's line of thought, per step

1. Poses the real question a SIMD match mask leaves open — not "what is a Swiss table" (already live, not re-taught), but "how do you get lane numbers back out of one integer."
2. Draws the distinction experts actually use: "how many" (POPCNT) vs. "where's the nearest edge" (TZCNT/LZCNT) — and backs it with the sources' own worked example showing the two directions give different answers on the same word.
3. Walks the SWAR fold as a mechanism, naming why doubling the group width each fold is what makes the step count independent of which bits are set.
4. Turns the lesson adversarial: when does the "obviously slower-looking" one-bit-at-a-time loop actually win, and ties it back to topic 87's own trick rather than treating it as new.
5. Builds the ffs formula live from a trick the learner already owns, so it reads as a consequence, not a new fact to memorize.
6. Takes the zero-input case seriously as a design decision (a defined sentinel), not a footnote — contrasting it with the legacy BSF/BSR's undefined behavior from the x86 source.
7. Closes the loop explicitly: the exact loop from step 4, reused, is the real mechanism connecting a Swiss table's match mask back to lane numbers.
8. Recaps by naming the three distinct jobs one more time, plainly, with the throughline to topic 87 and forward to where mask-to-position matters.

## Post-notes headings (Deep dive)

- **Outcomes** — the four learning outcomes above, restated for after-the-reel review.
- **Internals** — the full `popcount64a`/`popcount64b`/`popcount64c` masked-add family and why the multiply variant trades arithmetic ops for one multiply; the `ffs(x) = pop(x ^ (x-1))` and `ffs(x) = popcount(x ^ ~-x)` cross-identities; Hamming distance as popcount of XOR (topic 88 callback); succinct rank/select named as motivating context, out of scope.
- **Lab** — run the SWAR formula, the Kernighan loop, and brute-force bit scans against Python's `int.bit_count()` and manual bit-walks across random and adversarial (all-zero, all-ones, single-bit) words.
- **Production** — hardware support history (POPCNT from Nehalem; ABM/BMI1/BMI2 from Haswell/Jaguar/Piledriver/Excavator/Zen); the LZCNT-decodes-as-BSR / TZCNT-decodes-as-BSF compatibility-encoding trick; SPARC's POPC often emulated by the OS; early AMD PDEP/PEXT microcode slowness as a reminder that "the instruction exists" isn't "the instruction is fast".
- **Frontier** — compiler intrinsics as the practical interface (`__builtin_popcount`, `std::popcount`) instead of hand-written SWAR in new code; where this shows up again: resolving a Swiss table's real match mask into probe positions, and (named, not built) succinct rank/select.
- **Where this goes next** — the handoff to Chapter 27's string algorithms.

## Examples to execute (examples.py)

- `popcount_swar(x)`: implement the `popcount64a` masked-add formula; assert against Python's `int.bit_count()` across a spread of words (0, all-ones, single-bit, random, the step-3 example `0b10110110`).
- `popcount_kernighan(x)`: implement the `x & (x-1)` clear-and-count loop; assert it matches `popcount_swar` and takes exactly `popcount_swar(x)` iterations.
- `ctz(x)`, `clz(x, w)`, `ffs(x, w)`: brute-force bit-walk implementations; assert the worked example from the find-first-set source (word with lowest set bit at position 3, 16 leading zeros in a 32-bit word → ctz=3, clz=16, ffs=4).
- `ffs_from_isolate(x, w)`: implement `w - clz(x & -x)`; assert it equals `ffs(x, w)` across the same word set, proving the derivation in step 5.
- assert the zero-word sentinel convention: `ctz(0, w) == w` and `clz(0, w) == w`.
- `mask_to_slots(mask)`: the step-7 clear-and-repeat loop; assert it recovers the exact lane positions used to build a mask (e.g. positions {2, 4, 7} → mask `0b10010100` → back to `[2, 4, 7]`).
- a direct LZCNT/BSR cross-check: for `0x000f0000`, assert `clz(0x000f0000, 32) == 12` and the BSR-equivalent highest-set-bit index is 19 (sum = 31 = width - 1), matching the x86 source's own worked example.

## Bridge (from topic 88's handoff, verbatim)

"One XOR fact, used three different directions" (topic 88's recap) hands off to: counting and locating bits inside a word, the next layer of bit tricks after folding and swapping with XOR.

## Handoff (to Chapter 27's `dsa.kmp-prefix-function`, per CHAPTER.md)

From counting and locating bits inside one machine word, to finding a pattern inside a much longer sequence — text.

## Concept ledger

- `introduces`: `popcount`, `swar-popcount`, `trailing-leading-zero-count`.
- `uses`: `bit-mask-ops`, `lowest-set-bit-isolate` (topic 87), `swiss-table` (already live, Chapter 3 — named, not re-taught).

## Claims list (source for each)

1. POPCNT computes population count (number of set bits) in one instruction. — wiki-x86-bitmanip.txt (opcode table).
2. TZCNT counts trailing zero bits; LZCNT counts leading zero bits. — wiki-x86-bitmanip.txt.
3. TZCNT/LZCNT give a defined result (word's bit width) on a zero input, unlike the BSF/BSR they're encoded to fall back to. — wiki-x86-bitmanip.txt.
4. For a non-zero argument, TZCNT = BSF and the LZCNT/BSR relation holds (sum = width - 1); worked example 0x000f0000 → LZCNT=12, BSR=19. — wiki-x86-bitmanip.txt.
5. LZCNT decodes as BSR, TZCNT decodes as BSF, on CPUs without ABM/BMI1 (compatibility fallback). — wiki-x86-bitmanip.txt.
6. Hardware support history: POPCNT from Nehalem; ABM/BMI1/BMI2 from Haswell (Intel), Jaguar/Piledriver/Excavator/Zen (AMD). — wiki-x86-bitmanip.txt.
7. SWAR popcount (`popcount64a`) counts via successively wider masked adds (2-bit, 4-bit, 8-bit, ... groups); exact masks `m1..m32`. — wiki-hamming-weight.txt.
8. SWAR's cost is the best known worst case; the Kernighan/Wegner `x & (x-1)` loop instead costs one iteration per set bit, better only when bits are sparse. — wiki-hamming-weight.txt.
9. `ffs(x) = pop(x ^ (x-1))` and `ffs(x) = popcount(x ^ ~-x)`: popcount and find-first-set are mutually expressible. — wiki-hamming-weight.txt, wiki-find-first-set.txt.
10. `ctz(x) = ffs(x) - 1` (1-based numbering, nonzero x); `ffs(x) = w - clz(x & -x)`. — wiki-find-first-set.txt.
11. Worked example: 32-bit word with lowest set bit at position 3 and 16 leading zeros → ctz=3, clz=16, ffs=4. — wiki-find-first-set.txt.
12. On the zero word, log2/ffs are generally undefined, but ctz/clz return the word's bit width by the hardware's defined convention. — wiki-find-first-set.txt (software convention) + wiki-x86-bitmanip.txt (hardware TZCNT/LZCNT's defined-on-zero behavior).
13. Hamming distance of two words = popcount(A xor B). — wiki-hamming-weight.txt.
14. GCC's `__builtin_popcount` and C++20 `std::popcount` use the hardware instruction when available. — wiki-hamming-weight.txt.
15. SPARC defines a POPC instruction, but most implementations emulate it via the OS rather than running it natively. — wiki-hamming-weight.txt.

## Progress

Research done (SOURCES.md, 28/28 quotes verified; coverage.json expert list, 11 items) and content plan (this file) written. Next: fact-check (section 5) and red-team the two predicts, then finalize coverage.json's syllabus/sources maps against this storyboard's step titles once reel.tsx exists.
