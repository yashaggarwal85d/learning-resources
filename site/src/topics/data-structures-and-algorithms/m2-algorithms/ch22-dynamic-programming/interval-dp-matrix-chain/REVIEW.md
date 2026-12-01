# Review: dsa.interval-dp-matrix-chain

## Content review, self-review, 2026-12-01

Read cold against the previous topic's reel/notes (`dsa.longest-increasing-subsequence`), this
topic's own files in order (reel, scenes, coverage.json, FACT-CHECK.md, pre-notes, post-notes,
prerequisites, registry entry), and the next chapter's opening topic
(`dsa.backtracking-pruning`).

1. **Flow.** The bridge ("Every DP topic so far has had a one-dimensional state...") lands
   exactly on step 1's framing (a single matrix-chain instance, not yet a table), and the
   handoff to `dsa.backtracking-pruning` is copied verbatim from that chapter's own opening, per
   `CHAPTER.md`. `dp-state-transition` and `argmax-reconstruction` are both used (steps 3-5) after
   being introduced in `dsa.dp-state-design` (already live); `big-o-theta-omega` is used (step 7)
   and already live from Chapter 1. No forward dependency found.
2. **Pre-notes.** All six terms (parenthesization, matrix multiplication's cost rule,
   associativity, DP state/transition, argmax reconstruction, BST) are assumed by the reel, not
   redefined inside a step — "parenthesization" in particular is used by step 1's title without
   being spelled out there, exactly why it's in pre-notes rather than the reel. No issue found.
3. **Gap hunt.** All four syllabus clauses ("DP over increasing interval length", "optimal
   parenthesization", "optimal BSTs", "Knuth's O(n²) speed-up") map to reel steps in
   `coverage.json`. All three sources' item lists are each mapped to a step or a `deep` heading,
   with one Wikipedia item (Knuth's 1971 citation) correctly marked `out` since it's a
   bibliographic reference with no fetchable primary text. No gap found.
4. **Expert reader.** The BST-root predict step (step 6) and its post-notes internals section
   both state the "heaviest key wins the root" result as a fact about the specific instance, not
   a general rule — matching FACT-CHECK.md finding 3, which caught exactly this risk during the
   fact-check pass. The Knuth-speedup claim is similarly scoped: step 8's narration and the
   internals section both state the saving as an aggregate, large-n property, after FACT-CHECK.md
   finding 1 caught that the small FREQ instance's own split counts (ten versus twelve) actually
   run the *other* way. No issue found — both corrections from the fact-check stage carried
   through into the shipped files.
5. **Engagement.** Step 1 hooks with topic 73's own closing question, now answered concretely (a
   six-times cost gap between two valid parenthesizations) before any table appears. Two predict
   questions (steps 2 and 6, both before the midpoint), each matched to a real misconception
   (confusing associativity's correctness guarantee with a cost guarantee; assuming the heaviest
   key is always the root). Five takeaways (steps 3, 4, 5, 7, 8). The recap (step 9) names both
   problems and the speed-up, and hands off to the next topic by its real subject. No issue found.
6. **Narration teaches.** Spot-checked step 3 and step 8, the two steps with the densest
   mechanism: step 3's narration asks "why does a longer interval only need already-filled shorter
   ones?" and answers it with the evaluation-order argument, which isn't in the step's `body`
   text; step 8 narrates the monotonicity property's *consequence* (search only the window, not
   the whole row) before naming it as "Knuth's optimization," rather than just reading the
   takeaway. No issue found.

No corrections required. `coverage.json` → `gapReview` recorded (self-review, 2026-12-01,
`open: []`).

## Checks and looks review, self-review, 2026-12-01

`npm run build`, `node scripts/check-all.mjs --skip narration --changed`, and `node
tests/reels.mjs <preview-url> data-structures-and-algorithms/m2-algorithms/ch22-dynamic-
programming/interval-dp-matrix-chain` (run directly against the preview server, rather than
through `check-all.mjs --only reels`, since that combined run also exercises an unrelated,
pre-existing `test:editor` sandbox limitation — see project memory): locked, docs, sources,
build and links all pass; the reel smoke test passes at desktop and phone sizes.

Findings, fixed before this pass was clean:
1. **Step 5 (OptimalBST) column-header overlap, desktop and phone**: the per-column "key N: freq
   F" labels were too wide for the grid's column spacing and ran into each other. Fixed by
   shortening each to "k1".."k4" and moving the frequencies into a single caption line below
   ("frequencies: 4, 2, 6, 3") instead of repeating them per column.
2. **Step 9 (Recap) card overlap, desktop and phone**: four cards laid out in a single row ran
   into each other and past the drawing's right edge, since their labels were too long for even
   spacing across 600 units. Redesigned as a 2x2 grid with shorter labels ("Knuth's speedup: n^3
   to n^2" instead of the longer original), which fits both sizes cleanly.
3. **Step 3 (FillTheTable) and step 7 (NaiveCost) phone text-height failures**: cell labels (the
   "[i,j]" bracket notation) and caption text were too small once the taller grid (built with a
   58-unit cell size) scaled down for phone width, landing under the 9px minimum. Root cause:
   a taller overall drawing scales down more aggressively on a narrow/short phone viewport, so
   everything in it — including text — shrinks further than the same font size would in a more
   compact drawing. Fixed by shrinking the grid's cell size (58 to 46, then to 66x42 with
   separate width/height), dropping the bracket punctuation from cell labels (readable as plain
   "i,j"), bumping affected font sizes back above the 9px floor, and shortening the k=1/k=2/k=3
   split-cost captions in step 3 to fit comfortably at the smaller size.
4. **Step 3 phone text collisions between adjacent cells' numeric values**: once the grid's cell
   size was first shrunk, 4-digit values in neighboring columns ("1500" and "9000") started
   running into each other on phone. Fixed by widening the grid's column spacing specifically
   (a separate `CELL_W` from `CELL_H`) rather than shrinking cells uniformly, giving numbers
   enough horizontal room without inflating the drawing's overall height.

After these fixes, every screenshot in `test-results/` (each step, desktop and phone) was read
against `DESIGN.md`'s looks-review checklist: the point of each step is visible at a glance (the
cost comparison in step 1, the highlighted winning cell and its traced split-lines in step 3, the
side-by-side split-count race in step 8), every step moves and lands on a final frame that teaches
on its own, nothing is crowded or clipped at either size, colour is used only where it means
something (caramel for the winning path, cinnamon/blue for the rejected alternatives), and
captions match the picture. No further findings.
