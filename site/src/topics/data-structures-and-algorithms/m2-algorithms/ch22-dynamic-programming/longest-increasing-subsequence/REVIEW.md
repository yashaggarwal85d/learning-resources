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

## Checks and looks review, self-review, 2026-12-01

`node scripts/check-all.mjs --skip narration --changed` and `--only reels --topic
longest-increasing-subsequence`: locked, docs, sources, build and links all pass; the reel smoke
test passes at desktop and phone sizes (the suite's `FAIL reels` line is `test:editor` failing to
open a GitHub issue in this sandbox — a pre-existing environment issue unrelated to this topic,
confirmed against an unmodified `main`).

Findings, fixed before this pass was clean:
1. **Phone text overflow**, steps 1, 4, 6 and 8: several on-screen captions ran past the drawing's
   edge at phone width. Fixed by shortening each to fit (`DESIGN.md`'s "1–3 words" guidance for
   labels, extended here to short captions).
2. **Step 8 (PatienceDiffBridge) phone layout**: the anchor boxes' combined `"label → position"`
   text ran into each other at phone width. Redesigned as two columns (name, then position) laid
   out vertically instead of one wide row of combined labels.
3. **Step 3 (PatiencePiles) phone swipe**: the reel smoke test's phone-swipe check failed going
   back from step 3 into step 2 (the unanswered predict step) via the caption area, reproducibly.
   Root-caused with a throwaway instrumented copy of the test: the swipe's target point is the
   midpoint of the title's bounding box, measured once and reused after a round trip to step 4 and
   back; a very short, single-line title left too little vertical margin for that point to still
   land inside the title once the entrance animation settled, landing in the body text instead
   (which has its own, different gesture handling in this edge case). Fixed by keeping the title
   long enough to reliably wrap to two lines, matching the margin every other topic's titles carry
   kept it closer to the title's true scenario.
4. **Desktop step 7 (Reconstruction) text overflow**: the "walk backward: the last card at pile 4,
   then pile 3, pile 2, pile 1, pile 0" caption was wide enough to run past the drawing's right
   edge at desktop size (missed by the phone-only findings above). Shortened to "walk backward:
   pile 4, then 3, 2, 1, 0".

Screenshots for every step (desktop and phone, both predict-question frames) read clean after
these fixes: the point is visible at a glance, every step moves and lands on a frame that teaches
on its own, nothing is crowded or clipped, colour (caramel for the thing to look at, cherry for
the wrong answer) is used exactly where `DESIGN.md` calls for it, and captions match their
pictures.
