# OUTLINE — dsa.cyclic-sort-place-index

## Learning outcomes

1. State and prove the cyclic-sort invariant: a 1..n-valued array has a "home" index (v-1) for
   every value, and repeatedly swapping an element into its home places at least one element
   permanently on every swap — bounding the total work by n despite the nested-looking loop.
2. Use cyclic sort's precise swap condition (compare against what already sits in the target slot,
   not against position) to find a missing number, and to find every missing and duplicate number
   at once, in O(n) time and O(1) extra space.
3. Use sign-marking as a swap-free alternative for the same class of problem, and state its own
   precondition (why index 0 must stay out of the pointed-to range).
4. State when modular encoding is needed instead of sign-marking (recovering a count, not just a
   seen/unseen bit, from the same slot) and derive the encode/decode formulas.

## Steps

### Step 1 — Hook
- **fig:** `ShuffledHome`
- **Visual idea:** a shuffled array of seven slots holding values 1..7 with one value missing and
  one duplicated: `[3, 1, 2, 5, 3, 7, 6]` (verified: missing 4, duplicate 3). The hook question:
  can the gap and the repeat be found without any extra array?
- **On screen:** seven boxes, shuffled values, index ruler 0..6 below.
- **Moves:** draw the array in; a beat later, highlight (no color judgement yet) that every value
  sits at *some* index, not necessarily its own.
- **Final frame:** the array as given, static, question mark over "where do 4 and 6 — the missing
  and the double — hide in this?"
- **Caption:** the problem, not yet the technique.
- **Narrator's line:** opens on the concrete puzzle: a permutation of 1..n with exactly one slot
  broken, and challenges the viewer to spot it without allocating anything new.

### Step 2 — Predict
- **fig:** `PredictApproach`
- **predict:** options — "Sort it, then scan for a gap" (O(n log n) time, tempting because it's the
  obvious first idea and does work, but costs more time than necessary), "Hash every value seen"
  (O(n) extra space — works, but the problem explicitly wants O(1) extra), "Swap each value toward
  its own index as you go" (the right asymptotic trade, n time and O(1) space — correct). Explain
  gives the complexity of each and why the array itself can serve as the hash set once values are
  bounded by n.
- **On screen:** the three approaches as short labels, no code.
- **Narrator's line:** a professor asking "which of these actually uses the one fact this problem
  hands you for free — that every value already names a slot?" before revealing the answer.

### Step 3 — Cyclic-sort trace
- **fig:** `CyclicSortTrace`
- **Visual idea:** the same shuffled array, now animated: at index i, if the value there isn't
  already home (arr[i] != arr[arr[i]-1]), swap it into its home slot; repeat at i until it is, then
  advance. Values visibly walk to their home cells over a few beats.
- **On screen:** array boxes with values; a highlighted "current index" cursor; an arrow drawn from
  a value's current cell to its home cell on each swap.
- **Moves:** draw the swap arrow, move the value, settle it with a lock-on highlight once home.
- **Final frame:** the fully-settled array (as settled as 1..n with one dup/one gap allows).
- **takeaway:** "Each swap puts at least one value in its own home — for good."
- **Narrator's line:** names the invariant explicitly (value v belongs at index v-1) and walks
  through why the inner loop can't run forever: every swap it performs seats a value permanently,
  so the total number of swaps across the *whole* pass, not just one index, is bounded by n.

### Step 4 — Why it's still O(n)
- **fig:** `AmortizedSwapCount`
- **Visual idea:** a running counter of "values seated so far" ticking up as the trace from step 3
  replays faster; it never exceeds n, which is the whole complexity argument in one picture.
- **On screen:** the same array, now just a tally climbing from 0 to n (minus the duplicate/missing
  pair) alongside it.
- **takeaway:** "A while-loop inside a for-loop still costs O(n) when every iteration seats a value
  for good."
- **Narrator's line:** addresses the natural worry head-on — "this looks like nested loops, doesn't
  it cost n squared?" — and resolves it by pointing at the tally, not the loop shape.

### Step 5 — The precise swap condition
- **fig:** `SwapConditionCompare`
- **Visual idea:** side by side, the wrong condition (`arr[i] != i + 1`) and the right one
  (`arr[i] != arr[arr[i] - 1]`), run on `[2, 1, 2]` (n=3; value 2 duplicated, one copy already
  sitting at its own home index 1): the wrong condition loops forever at index 2 — it keeps
  "swapping" value 2 with itself since `a[2] != 3` never clears — while the right condition sees
  `a[2] == a[1]` immediately, takes one correct step, and finishes (verified in examples.py: wrong
  condition still hasn't terminated after 10n iterations, right condition finishes in 1 swap).
- **On screen:** two mini-traces stacked, same input, different condition highlighted red/green at
  the moment they diverge.
- **takeaway:** "Compare against what's already there, not against where you are."
- **Narrator's line:** this is the step that corrects a wrong intuition directly — comparing to
  position alone looks equivalent to comparing to the target slot's value, but isn't, once a
  duplicate can occupy its own home.

### Step 6 — Predict (multi missing/duplicate)
- **fig:** `PredictFinalScan`
- **predict:** given the settled array, options for what the final scan `arr[i] != i+1` actually
  reports — "only the first mismatch, like the smallest-missing-positive case" (tempting, since
  that's the single-gap version seen first, but wrong once there can be several), "every mismatched
  index reports one missing value and one duplicate value simultaneously" (correct), "the scan
  can't distinguish missing from duplicate without a second pass" (plausible-sounding but wrong —
  the value sitting at the wrong slot *is* the duplicate, and the slot's own number *is* the
  missing one). Explain ties this back to GfG's worked multi-duplicate instance.
- **Narrator's line:** poses the question as "what does one broken slot actually tell you — one
  fact or two?" before the reveal.

### Step 7 — Sign-marking, swap-free
- **fig:** `SignMarking`
- **Visual idea:** a different array (size n+1, values 1..n, GfG's `[1, 3, 2, 1]` instance), no
  swapping this time — each value visited negates the array slot it points to; landing on an
  already-negative slot reveals the duplicate without moving anything.
- **On screen:** array boxes, a value turning its target cell's sign from + to − as it's visited,
  cherry highlight the moment a already-negative cell is hit.
- **takeaway:** "Negate what you point to; hitting a negative twice is the repeat."
- **Narrator's line:** frames this explicitly as the alternative to swapping, not a different
  problem: same "value as index" fact, spent on marking a bit instead of moving an element — and
  flags its own precondition (array sized n+1, so index 0 is never itself pointed at, which keeps
  −0 from being ambiguous).

### Step 8 — When marking isn't enough: modular encoding
- **fig:** `ModularEncode`
- **Visual idea:** a case where sign-marking's single bit isn't enough — recovering *how many
  times* a value occurred, not just whether it recurred. Each occurrence of value v increments
  slot `v % n` by n; afterward, `arr[i] % n` is the original value, `arr[i] // n` is the count.
  Walk one slot through two increments live.
- **On screen:** one array slot zoomed in, a running `% n` / `// n` decode shown beside it as the
  count climbs 0 → 1 → 2.
- **takeaway:** "One slot, two numbers: a remainder and a quotient."
- **Narrator's line:** explicit about this being derived rather than quoted from the two sources —
  states plainly that this is the standard competitive-programming trick for packing a count
  alongside a value when a single sign bit can't carry it, and that it needs values shifted into
  [0, n-1] first so a value equal to n can't corrupt its own count.

### Step 9 — Recap
- **fig:** `Recap`
- **Visual idea:** the three techniques side by side as one family: swap-to-home, negate-to-mark,
  encode-to-count — same enabling fact (value range = array length), three different costs.
- **takeaway:** "Same fact, three tools: move it, mark it, or encode it."
- **caption:** short recap line, ≤ 54 characters at s={13} per the house convention.
- **Narrator's line:** closes by naming the one thing all three techniques share and the one thing
  that splits them (how much information one slot needs to carry back), then hands off to the next
  chapter's very different kind of "value as index": the bits inside a single machine word.

## Engagement arc
- Hook: step 1 (the shuffled array with no visible answer).
- Predicts: step 2 (within the first four steps) and step 6.
- Takeaways: steps 3, 4, 5, 7, 8 (five — comfortably over the three-minimum).
- Surprising number: "one scan reports *two* facts at once" (step 6).
- Recap: step 9.

## Post-notes headings
- `outcomes` — the four learning outcomes above, restated plainly.
- `internals` — the amortized-cost argument in full generality (why any "swap toward a fixed
  invariant" loop is O(n) regardless of shape), and the relationship to topic 81's in-place
  partition.
- `lab` — implement all three techniques against examples.py's brute-force checker; try the
  multi-duplicate GfG instance by hand.
- `production` — real constraints that make O(1) extra space matter (embedded/streaming contexts,
  read-only-budget code review tools), and why sign-marking requires a signed/mutable array (fails
  on `unsigned` types or read-only input).
- `frontier` — where the next chapter heads: the same "treat a number as a set of addressable
  slots" idea, one level down, at the bit level of a single machine word.
- `Where this goes next` — handoff line, verbatim.

## Examples to execute (examples.py)
- `cyclic_sort(arr)` — in-place swap-to-home sort for a 1..n permutation; assert sortedness.
- `find_missing_positive_cyclic_sort(arr)` — GfG's single-missing instance, assert against 3.
- `find_missing_and_duplicates_cyclic_sort(arr)` — GfG's multi instance `[1,1,2,3,3,5]` → missing
  `[4,6]`, duplicate `[1,3]`; cross-checked against a brute-force frequency-count version.
- `find_duplicate_sign_marking(arr)` — GfG's `[1,3,2,1]` → 1; cross-checked against brute force.
- `modular_encode(arr)` / `find_missing_and_duplicate_modular(arr)` — the derived technique;
  verified over 1000 random trials against brute force (already run in research; re-included here
  with assertions).
- The step-5 wrong-vs-right swap-condition comparison, run as two functions on the same input,
  asserting they diverge exactly where the storyboard claims.

## Bridge and handoff
- **Bridge** (from topic 85's handoff, verbatim): "Kadane's invariant assumed nothing about the
  array's values beyond being numbers; the chapter's last topic assumes something very specific
  about them."
- **Handoff** (to Chapter 25's first topic, "Masks and two's-complement tricks", per that chapter's
  own opening): a single machine word's bits, below the level of an array entirely.

## Concept ledger
- `introduces`: `cyclic-sort-invariant`, `sign-marking-in-place`, `modular-encoding-in-place`.
- `uses`: `in-place-partition` (topic 81, live), `big-o-theta-omega` (live).
- `declared`: none.

## Claims list
1. The cyclic-sort invariant and its correctness argument (each swap seats ≥1 element home) —
   source: gfg-cyclic-sort.txt.
2. The worked single-missing instance `[2,-3,4,1,1,7]` → 3 — source: gfg-cyclic-sort.txt.
3. The precise swap condition `arr[i] != arr[arr[i]-1]` and the worked multi instance
   `[1,1,2,3,3,5]` → missing `[4,6]`, duplicate `[1,3]` — source: gfg-dup-missing.txt.
4. The sign-marking technique and the worked instance `[1,3,2,1]` → duplicate 1 — source:
   gfg-sign-marking.txt.
5. Sign-marking's n+1-sized-array precondition — source: gfg-sign-marking.txt.
6. The modular-encoding construction (`arr[v % n] += n`, decode via `% n` / `// n`) and its
   1..n-to-0..n-1 shift requirement — derived, not independently sourced; verified by 1000 random
   trials in examples.py; flagged explicitly in SOURCES.md and FACT-CHECK.md.

## Progress
- Research done (SOURCES.md, 6 quotes verified word-for-word; coverage.json expert list committed).
- Content plan (this file) written.
- Next: fact-check / red-team pass → FACT-CHECK.md, then finish coverage.json's syllabus/sources
  sections once step titles below are locked by the storyboard (title-sync pass), then build.
