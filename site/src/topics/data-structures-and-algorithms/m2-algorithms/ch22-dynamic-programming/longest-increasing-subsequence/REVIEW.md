# Review: dsa.longest-increasing-subsequence

## Content review, self-review, 2026-12-01

Read cold against the previous topic's reel/notes (`dsa.diff-algorithms-myers-patience`), this
topic's own files in order, and the next topic's syllabus line (`dsa.interval-dp-matrix-chain`).

1. **Flow.** The bridge ("Patience diff's anchor step is a longest-increasing-subsequence search
   in disguise...") lands exactly on step 1's hook, and step 8 closes that loop explicitly by
   name. `binary-search` is used (step 5) after it was introduced
   (`dsa.binary-search-invariants-boundaries`, Chapter 16, already live) — no forward dependency.
   No issue found.
2. **Pre-notes.** All five terms (subsequence vs. substring, DP state/transition, argmax
   reconstruction, binary search over a sorted invariant, patience diff's anchor step) are
   assumed, not taught, by the reel; none is redefined inside a reel step. No issue found.
3. **Gap hunt.** All three syllabus clauses ("O(n log n) via patience piles and binary search",
   "reconstruction", "LIS as the core of patience diff") map to reel steps in `coverage.json`.
   Both sources' item lists are each mapped to a step or a `deep` heading, with one Wikipedia item
   (the M[l]/P[k] index-based variant) correctly marked `out` since it's an independent
   cross-check, not the algorithm this topic builds. No gap found.
4. **Expert reader.** The by-value DP reformulation is explained as a *consequence* of the pile
   rule (step 4's narration: "why does that have to be true?"), not asserted as a given — matches
   the plan's intent to avoid hand-waving. The reconstruction's correctness argument is stated
   precisely in both the reel (step 7) and post-notes' internals section, with the same forced-
   predecessor reasoning in both places, not just the reel. No issue found.
5. **Engagement.** Step 1 hooks with a real, felt problem (the pairwise tangle). Two predict
   questions (steps 2 and 6), both within or shortly after the "early" window and matched to a
   real misconception each (undercounting/overcounting; the pile-tops-are-the-answer trap). Three
   takeaways beyond the first predict (steps 3, 4, 5, 7, 8 all carry one). The recap (step 9) pulls
   all four techniques together and names the next topic's actual subject. No issue found.
6. **Narration teaches.** Spot-checked step 4 and step 7, the two steps with the densest
   explanatory content: both ask a "why does this have to be true" question and answer it in the
   narrator's own words (the leftmost-pile argument; the forced-predecessor argument), neither of
   which appears in the step's `body` text — the narration adds the reasoning, it doesn't restate
   the picture. No issue found.

No corrections required. `coverage.json` → `gapReview` already recorded (self-review, 2026-12-01,
`open: []`).
