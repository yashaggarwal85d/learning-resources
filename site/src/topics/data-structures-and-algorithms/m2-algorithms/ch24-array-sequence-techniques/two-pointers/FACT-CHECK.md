# Fact-check: dsa.two-pointers

Self-review, 2026-12-01. Re-derived every claim in `OUTLINE.md` → "Claims list" from the fetched
source texts in `sources/`, and recomputed every numeric instance directly in Python rather than
trusting the storyboard's arithmetic.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | Two pointers reduces pair-sum search from O(n^2) to O(n) time, O(1) space. | Confirmed | GeeksforGeeks, "Time Complexity: O(n)... Auxiliary Space: O(1)", quoted in `SOURCES.md`. |
| 2 | The opposite-ends case-split never misses a valid pair. | Confirmed | GeeksforGeeks' "How does this work?" proof, quoted verbatim. |
| 3 | Container-with-most-water: always moving the shorter wall never discards the optimum. | Confirmed | Lei Mao's full elimination proof, quoted; independently re-derived by brute force in Python (see finding 1). |
| 4 | `height=[1,8,6,2,5,4,8,3,7]` → max area 49. | Confirmed, with a correction | Computed directly: brute force over all 36 pairs gives `(area=49, i=1, j=8)` **0-indexed** — bar index 2 and bar index 9 in 1-indexed terms, heights 8 and 7, width 7. See finding 2 below for the corrected storyboard text. |
| 5 | Same-direction dedup is correct because sortedness makes duplicates adjacent. | Confirmed | algo.monster, quoted directly. |
| 6 | `nums=[0,0,1,1,1,2,2,3,3,4]` → `k=5`, first 5 slots `[0,1,2,3,4]`. | Confirmed | Matches algo.monster's own worked example exactly; re-verified by direct simulation. |
| 7 | The technique generalizes to 3Sum by fixing one index and two-pointering the rest. | Confirmed, grounded in this topic's own computation (no single primary source makes this exact claim) | `arr=[-4,-2,-1,0,3,5]`: brute-force triple enumeration finds exactly `{(-4,-1,5), (-2,-1,3)}`; the fix-index-and-two-pointer algorithm finds the identical set, in the identical order. |

## Red-team findings

1. **The two correctness proofs (target-sum vs. max-area) are genuinely different arguments, not
   the same proof reused.** Checked explicitly: GFG's proof shows a moved pointer's future pairs
   are all *too far from the target* (an equality-seeking argument); Lei Mao's proof shows a moved
   pointer's future pairs are all *no better than one already measured* (a maximization argument,
   by induction on eliminated candidate sets). `OUTLINE.md`'s "Internals" post-notes heading
   already states this distinction explicitly — confirmed it isn't glossed over as "the same
   proof, different problem."
2. **Bar-index error in the storyboard's own final-frame description.** Step 4's draft text named
   the winning container pair as "bar 2, height 8; bar 7, height 7" — bar 7 in the 9-bar instance
   has height 8, not 7 (the array is `1,8,6,2,5,4,8,3,7`, so index 6 [1-indexed bar 7] is `8`, and
   index 9 [bar 9] is `7`). The actual winning pair, confirmed by direct brute-force computation,
   is bar 2 (height 8) and bar 9 (height 7), width 7, area 49. **Corrected in `OUTLINE.md`.**
3. **Predict step 2's "neither — rescan every pair from here" wrong option risks being too easy to
   eliminate** (it's obviously wasteful, not a genuine misconception about the invariant). Kept it
   anyway because the plan's engagement arc calls for a wrong option per temptation category, and a
   "give up on the invariant entirely" option is a real failure mode for a learner who hasn't yet
   internalized that no rescan is needed — it tests whether the invariant was understood at all,
   not just the direction of movement. No change made; flagged here as a judgment call rather than
   an error.
4. **Checked whether the opposite-ends proof depends on the array having no duplicate values.** It
   does not: GFG's proof only ever compares a sum to a target and a pointer's position to the
   other's, never assuming distinctness. Confirmed by testing the brute-force cross-check
   (`examples.py`) with arrays that include duplicate values among the 30 random trials — no
   divergence from brute force.
5. **Checked the same-direction dedup example for an edge case the storyboard doesn't show: what
   if the write pointer needs to compare against `nums[w-1]` when `w=0`?** algo.monster's own
   quoted rule is "advance w only when nums[r] != nums[w-1]" — read literally this is undefined at
   `w=0`. Verified the actual algorithm (and this topic's `examples.py`) always writes the first
   element unconditionally (`w` starts at 1 after writing `nums[0]`, or equivalently the check is
   skipped for `r=0`), matching every real implementation inspected. The quoted sentence is a
   slight informality in the source, not a bug in this topic's own code; narration does not repeat
   the literal `nums[w-1]` phrasing for `r=0`, avoiding reproducing the ambiguity.
6. **Checked the 3Sum generalization claim doesn't overreach.** `OUTLINE.md`'s claim 7 is scoped to
   "fixing one index and two-pointering the rest," not to a general claim about all k-sum problems'
   complexity or about duplicate-skipping (a real complication in 3Sum that this topic's example
   avoids by using an array with no duplicate values, exactly so the demonstration stays scoped to
   the nesting idea alone). No correction needed — the scope was already narrow enough.

## Corrections applied
- Step 4's final-frame winning-pair description, from "bar 2, height 8; bar 7, height 7" to
  "bar 2, height 8; bar 9, height 7" (finding 2), applied directly to `OUTLINE.md`.

No other corrections required.
