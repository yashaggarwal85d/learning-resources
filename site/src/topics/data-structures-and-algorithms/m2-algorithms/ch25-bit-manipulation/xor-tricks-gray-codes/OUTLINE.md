# OUTLINE — dsa.xor-tricks-gray-codes

## Learning outcomes

1. Solve the single-number class of problem using only XOR's self-inverse property, and explain
   why the fold's order never matters.
2. State precisely why the XOR swap corrupts aliased operands, and recognize when two references
   could alias before applying it.
3. Construct a Gray code sequence from the reflect-and-prefix rule, and verify the single-bit-
   transition property (including the wraparound) on the result.

## Storyboard

### Step 1 — Hook: fold a shuffled list with XOR
- **fig:** `FoldHook`
- **Visual idea:** a shuffled row of boxed values, most of them visually paired, one clearly odd
  one out. A running accumulator box below, starting at 0.
- **On screen (portrait and landscape):** the shuffled array across the top; an accumulator value
  below it; as the figure plays, each array value drops into the accumulator one at a time and the
  accumulator's value changes.
- **What moves on which beat:** each array element highlights (caramel), then the accumulator's
  value updates to the new XOR result — a `Decode`-style step-by-step fold, one element per beat.
- **Real values shown:** `[4, 1, 2, 1, 2]`, accumulator trace `0, 4, 5, 7, 6, 4`.
- **Final frame:** the accumulator reads `4` — the one value that had no partner — while every
  array element still shows its original value, so the reader can check by eye that 1 and 2 both
  appeared twice.
- **Caption's point:** one pass, no sorting, no extra memory, and the answer falls out.
- **Narrator's line of thought:** she doesn't just say "XOR cancels pairs" — she asks what has to
  be true about an operation for *any* order of folding to land on the same answer, before the next
  step names it.

### Step 2 — Predict: which operation would still work?
- **fig:** `WhichOpPredict`
- **predict:** "Which operation, folded over every element in *any* order, always leaves exactly
  the one unpaired value?" Options: **XOR** (correct); addition (tempting — it also combines pairs,
  but two equal values don't cancel to 0, they double); AND (tempting — sounds bitwise, but ANDing
  a value with itself returns the value, not 0, so pairs don't vanish); OR (same failure as AND,
  for the same surface-level "it's bitwise" reason).
- **Visual idea:** the same shuffled list from step 1, now with four candidate operations labeled
  beside it, unresolved.
- **Why each wrong option tempts:** addition genuinely does something with every value (it doesn't
  ignore pairs), which can read as "combining" the pair away; AND and OR are the two other bitwise
  operators a reader has just met in the previous topic, so "bitwise" alone feels like the right
  category even though neither is self-inverse.

### Step 3 — Why only XOR works
- **fig:** `SingleNumberFold`
- **Visual idea:** the same fold from step 1, now re-traced with each step's intermediate XOR value
  shown in binary, so the reader can see 4^1=5, 5^2=7, 7^1=6, 6^2=4 — and separately, a small
  side-by-side showing that re-ordering the same five values to e.g. `[1, 2, 4, 2, 1]` reaches the
  same final accumulator value 4.
- **What moves on which beat:** the binary trace builds one XOR at a time; then a second, faster
  pass re-folds the reordered list to the same final value, to make the order-independence visible
  rather than asserted.
- **Takeaway:** "x^x=0 and x^0=x are the whole mechanism — any fold order cancels the same pairs."
- **Narrator's line of thought:** she names the two properties (commutativity, associativity) that
  make "any order" true, rather than letting the viewer infer it from one worked trace.

### Step 4 — The XOR swap, traced
- **fig:** `XorSwapTrace`
- **Visual idea:** two labeled cells, `x` and `y`, with real starting values; the three XOR
  assignment lines execute one at a time, each updating one cell and showing its new value.
- **What moves on which beat:** `x := x^y`, `y := y^x`, `x := x^y`, one `Draw`-style cell update
  per line, landing on the two values exchanged with no third cell ever used.
- **Real values shown:** `x = 12`, `y = 5`; trace `x=9 (12^5), y=12 (9^5), x=5 (9^12)`.
- **Final frame:** `x = 5`, `y = 12` — swapped, with the three-line sequence still visible above.
- **Caption's point:** no temporary variable, three in-place XORs.

### Step 5 — Predict: same cell, twice
- **fig:** `AliasingPredict`
- **predict:** "The same three lines run, but `x` and `y` are the same memory location. What
  happens?" Options: it swaps fine, since a value equals itself; it throws an error; **it zeroes
  the location, destroying the value** (correct); nothing changes, since swapping a value with
  itself should be a no-op.
- **Visual idea:** the same two cells from step 4, now drawn as a single cell labeled both `x` and
  `y`.
- **Why each wrong option tempts:** "swapping a value with itself is a no-op" is true for the
  *obvious* three-line swap with a temporary variable — the trap is specifically that the XOR
  version isn't that swap, it only looks like it; "it swaps fine" extends the (correct) observation
  that `x == y` implies their values are already equal into the (false) conclusion that the
  algorithm therefore behaves like a no-op.
- **Narrator's line of thought:** she flags that this is the *opposite* of the usual bug pattern —
  usually aliasing is a problem for algorithms that read-then-write; here the trap fires on an
  algorithm that looks purely arithmetic.

### Step 6 — The aliasing trap, traced
- **fig:** `AliasingTraced`
- **Visual idea:** the single aliased cell from step 5, re-traced through the same three lines.
- **What moves on which beat:** `x := x^y` computes `5^5 = 0` and overwrites the one cell with 0;
  the next two lines just XOR 0 with itself twice, staying 0.
- **Real values shown:** `x = y = 5` (same cell); trace `0, 0, 0`.
- **Takeaway:** "Same storage location: the first XOR zeroes it, and the swap erases the value
  instead of leaving it unchanged."
- **Caption's point:** a guard clause (`if x == y: return`) is the fix, not a cleverer swap.

### Step 7 — Building a Gray code
- **fig:** `GrayReflectBuild`
- **Visual idea:** the 2-bit Gray code list (`00, 01, 11, 10`) drawn as a column; a mirrored copy
  appears below it, reversed; the original half gets a `0` prefixed, the mirrored half a `1`.
- **What moves on which beat:** the list reflects downward (a literal mirror animation), then each
  half gets its prefix bit drawn on, then the two halves concatenate into the 3-bit list.
- **Real values shown:** `000, 001, 011, 010, 110, 111, 101, 100` (the worked n=3 instance).
- **Final frame:** the full 3-bit list with every adjacent pair's differing bit position
  highlighted, including the wraparound pair (`100` back to `000`), showing exactly one bit differs
  each time.
- **Takeaway:** "Reflect, prefix with 0 then 1, concatenate — and `g = b ^ (b>>1)` is that same
  rule written as one formula."
- **Narrator's line of thought:** she connects the mirror-and-prefix picture to the closed-form
  formula explicitly, rather than presenting them as two unrelated facts about the same name.

### Step 8 — Recap
- **fig:** `Recap`
- **Visual idea:** three cards: "XOR folds pairs away, in any order" / "XOR swap: no temp, but
  aliasing zeroes it" / "Gray code: reflect, prefix, concatenate — one bit changes at a time".
- **Caption's point:** every trick in this topic depends on one XOR fact used in three different
  directions: cancelling (single-number), composing in reverse (swap), and stepping by one bit at a
  time (Gray code).

## Engagement arc

- **Hook:** step 1, a real fold on a concrete shuffled list, not an abstract description.
- **Predicts:** step 2 (within the first four steps, as required) and step 5 — two for this full
  topic.
- **Surprising number / fact:** the aliasing trap (step 5-6) — an algorithm with no reads-after-
  writes concern still corrupts data, which is the counter-intuitive part.
- **Takeaways:** steps 4, 6, 7 — three, meeting the full-topic minimum. (Moved off step 3, the
  reel test's "from" step for its swipe check, per QUALITY.md #64/#59: a `takeaway` on that step
  fails the phone swipe test even though the content itself is fine.)
- **Recap:** step 8, pulling all three techniques into the shared XOR-fact framing.

## Post-notes headings

- **outcomes:** the three learning outcomes above.
- **internals:** the Gray-to-binary decode (`num ^= num >> 1` cumulative prefix-XOR, and the SWAR
  parallel-prefix variant for ≤32-bit words) as the inverse direction of the formula taught in step
  7; why XOR swap's historical use in register allocation (freeing a register without a spill slot)
  is a real but narrow win, and why most compilers don't bother with it today.
- **lab:** `examples.py` — what it executes and asserts.
- **production:** where the aliasing trap actually bites in real code (swapping two elements of an
  array by index, where the two indices can be equal at runtime) and why rotary position encoders
  use Gray codes physically, not just combinatorially (a reader passing through a multi-bit
  transition can misread an intermediate, wildly wrong value).
- **next:** handoff to topic 89, verbatim from CHAPTER.md.

## Examples to execute (`examples.py`)

1. `xor_fold_single(arr)`: XOR-folds a list where every value appears exactly twice except one;
   assert it returns the unpaired value, cross-checked against a `collections.Counter`-based
   solution, over many random instances (including the worked `[4, 1, 2, 1, 2]` instance) and over
   at least one reordering of the same multiset to confirm order independence.
2. `xor_swap(x, y)` returning `(y, x)` via the three-XOR sequence on distinct ints; assert it
   matches a plain tuple swap over random pairs.
3. `xor_swap_aliased(arr, i, j)`: apply the unguarded three-XOR swap to `arr[i], arr[j]`; assert
   that when `i == j` the element is zeroed (not left unchanged), and that a guarded version
   (`if i == j: return`) leaves it unchanged — demonstrating the bug and the fix as two assertions.
4. `binary_to_gray(n)` / `gray_to_binary(g)`: assert they round-trip over every n-bit value for
   n = 3..8; assert the reflect-and-prefix construction (built directly, by recursion) produces the
   identical sequence `binary_to_gray` produces, for n = 1..4; assert every adjacent pair in the
   resulting cyclic sequence (including the wraparound) differs in exactly one bit, via a direct
   Hamming-distance check.

## Bridge and handoff

- **Bridge** (from topic 87's handoff, verbatim): "Every trick in this topic touches one bit, or a
  handful of fixed ones, at a time. The next topic's XOR exploits a different, whole-word property:
  applying it twice undoes it, no matter how many bits are set."
- **Handoff** (to topic 89, verbatim from CHAPTER.md): "XOR answered 'which one bit (or element) is
  different.' The next topic asks a question that needs more than a single bit's worth of answer:
  not which bit, but how many bits, and where the first one is."

## Concept ledger

- `introduces`: `xor-self-inverse`, `xor-swap-aliasing-trap`, `gray-code`.
- `uses`: `bit-mask-ops`, `twos-complement-negation`.

## Claims list

1. `x ^ x == 0` and `x ^ 0 == x` (XOR self-inverse and identity) — source: Wikipedia XOR swap
   article's L3/L4 properties.
2. XOR is commutative and associative — source: Wikipedia XOR swap article's L1/L2 properties.
3. XOR-folding a list where every value appears exactly twice except one isolates that value, in
   O(n) time, O(1) extra space — source: GeeksforGeeks "Unique Number I".
4. The fold's result is independent of visiting order — derived from claims 1-2, verified
   independently in examples.py and FACT-CHECK.md (neither source states this as its own sentence).
5. The three-line XOR swap exchanges two variables without a temporary variable — source:
   Wikipedia XOR swap article.
6. When both operands alias the same storage location, the first XOR zeroes it and it stays zero —
   source: Wikipedia XOR swap article.
7. A guard clause (`if (x == y) return;`) is the practical fix for aliasing — source: Wikipedia
   XOR swap article's code example.
8. The XOR swap is mostly a novelty on modern hardware due to register-move latency and the
   sequential dependency chain blocking instruction-level parallelism — source: Wikipedia XOR swap
   article.
9. A Gray code's defining property: every two adjacent codewords (including the wraparound) differ
   in exactly one bit — source: Wikipedia Gray code article.
10. The reflect-and-prefix recursive construction — source: Wikipedia Gray code article, worked
    n=2-to-n=3 example.
11. The closed-form conversion `g = b ^ (b >> 1)` — source: Wikipedia Gray code article.
12. Gray codes were motivated by physical position encoders, to bound the error from a multi-bit
    read during a transition — source: Wikipedia Gray code article.

## Progress

Research, expert list, and content plan complete. Next: fact-check and red team (section 5).
