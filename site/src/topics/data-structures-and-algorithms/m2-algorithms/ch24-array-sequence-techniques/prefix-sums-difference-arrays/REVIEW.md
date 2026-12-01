# Review — dsa.prefix-sums-difference-arrays

No independent reviewer ran. The pass below is self-review, done by re-reading the committed files
cold against the checklists in `.claude/skills/make-topic/SKILL.md` and `QUALITY.md`, not from
memory of writing them.

## Content review, self-review, 2026-12-01

Read cold, in order: `dsa.sliding-windows`'s reel step titles and post-notes (previous topic), this
topic's `reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`, and
`dsa.kadane-s-maximum-subarray`'s syllabus line and `CHAPTER.md` entry (next topic).

1. **Flow.** Topic 83's handoff ("a window adapts one pass to one query; the next topic answers
   many") lands exactly on step 1's hook (re-summing every range query from scratch). Topic 85's
   prerequisites are DP-state-design (Chapter 22, live) and segment trees (Chapter 8, live) — this
   topic introduces nothing topic 85 needs, so there's no forward dependency to check. No finding.
2. **Pre-notes.** All 5 terms (running total, XOR self-inverse, hash map, inclusion-exclusion,
   batched update) are genuine prerequisites the reel assumes rather than teaches; none duplicates
   something the reel itself defines on screen. No finding.
3. **Gap hunt.** Checked against the syllabus line's four clauses (1D/2D prefix sums, prefix XOR,
   subarray-sum-equals-k, difference arrays) and the expert list in `coverage.json`: all four appear
   as dedicated steps, and every expert item maps to a step, a post-notes heading, or an explicit
   out-of-scope syllabus pointer (Fenwick trees, parallel prefix sum). No finding.
4. **Expert reader.** The self-inverse argument in post-notes (`## Into the internals`) is the one
   piece of real depth beyond the sources — it's derived, not quoted, and flagged as such in
   `SOURCES.md`/`FACT-CHECK.md`. The "In the lab" section's note on why the hash map seeds
   `{0: 1}` and the pointer to the find-one-subarray variant add precision a pure restatement of
   the source wouldn't have. No finding.
5. **Engagement.** Step 1 hooks on the re-summing cost; predicts at steps 2 and 5 (query speed,
   XOR's invertibility) both land before step 5 as required; takeaways at steps 3, 6, 7, 8; recap
   at step 10 pulls all four techniques under one running-total idea. No finding.
6. **Narration teaches.** `node scripts/narration-teaches.mjs <folder>` shows 0-4% description
   overlap on every step and no line over 34 words, well under the 50-word build limit. Spot-read
   against the professor persona: every step's narration explains the why (the self-inverse
   property, the seeded-zero trick, why negatives break the window) rather than reading the
   on-screen caption. No finding.

No corrections needed this pass.

## Checks and looks review, self-review, 2026-12-01

`node scripts/check-all.mjs --skip narration --changed` from the repo root: `build` passed clean
(586 pages, no errors); `reels` initially **failed** with four real layout bugs on this topic,
caught by the automated check rather than missed by it:

1. Phone: swipe from the caption on step 3 (`PrefixSum1D`) went to step 3 instead of advancing —
   the same reel-level-`takeaway`-squeezes-the-phone-Visual-pane bug hit on `dsa.sliding-windows`.
   Fixed by removing step 3's reel-level `takeaway` (its content, "one pass replaces every future
   range-sum query with a single subtraction," was already shown in-SVG via the `= 2` result and
   the step's own body text), not by rewording or relocating it.
2. Phone: step 4 (`PrefixSum2D`)'s matrix box for value `13` ran outside the drawing. The matrix
   column's leftmost x-coordinate (`cellX(0) - 230 = -10`) put that box's left edge below 0 in the
   600-wide viewBox. Fixed by replacing the `cellX(j) - 230` / `cellX(j) + 30` offsets with two
   dedicated, properly-margined column functions (`matX`, `preX`) that keep every box comfortably
   inside `[0, 600]`.
3. Desktop and phone: step 9 (`DifferenceArray2D`) had every cell's `"0"` overlapping the final
   resolved grid's value at the same position — the initial all-zero grid never faded out once the
   resolved grid was drawn on top of it at identical coordinates, so by the step's final frame both
   were fully opaque and overlapping. Fixed by crossfading: the initial grid's opacity is now
   `gridIn * (1 - resolve)` and the resolved grid's is `resolve`, so only one is visible by the time
   the step's animation finishes.
4. Phone: step 10 (`Recap`)'s closing caption ("one running total, four jobs — next: the best
   subarray, not just its sum") ran outside the drawing — too wide for the 600-unit viewBox at its
   font size. Shortened to "one running total, four jobs — next: the best subarray," dropping the
   redundant clause without losing the handoff's point.

Rebuilt and re-ran `node scripts/check-all.mjs --only reels --topic
data-structures-and-algorithms/m2-algorithms/ch24-array-sequence-techniques/prefix-sums-difference-arrays`:
reel smoke test passed clean at both desktop and phone sizes. The run's only remaining failure was
`test:editor`, the pre-existing sandbox-only popup-handling limitation unrelated to any topic's own
content (reproduces identically against an unmodified live topic; not a regression here).

Looks review: opened every step's screenshot in `site/test-results/` for this topic, desktop and
phone, against `DESIGN.md`'s looks-review checks, with particular attention to the four fixed
steps (3, 4, 9, 10) and to step 7 (the one other step carrying a takeaway on phone, to confirm the
takeaway-squeeze bug was specific to step 3's wider scene content and not a property of takeaways
in general — step 7's phone screenshot renders its takeaway cleanly with no reflow issue). No
clipped, overlapping, or sub-9px text found on any step after the fixes, desktop or phone. No
further findings.
