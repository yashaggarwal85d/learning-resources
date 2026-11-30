# Review: dsa.divide-conquer-design

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.bipartite-matching-hopcroft-karp`)'s reel and Deep dive, then
this topic's files in order, then the next topic's syllabus line (exchange arguments and
matroids).

1. **Flow.** No finding. Every concept used (`top-down-merge-sort`, `bottom-up-merge-sort`,
   `binary-search`, `master-theorem`, `big-o-theta-omega`) is introduced by an earlier live topic
   (Chapters 1, 15, 16). The bridge is topic 70's handoff word for word; the handoff is word for
   word what `CHAPTER.md` commits to for topic 72.
2. **Pre-notes.** Four terms, all genuinely assumed (recursion, recurrence relation, logarithm
   base two, Θ-notation), none taught by this reel, none a link. Under the word limit.
3. **Gap hunt.** The syllabus line's three clauses are each mapped to at least one step
   (`coverage.json`); no clause left uncovered. No source or expert item is marked `out` without
   a reason.
4. **Expert reader.** No imprecision found. The one place depth could be read as "the same cost"
   is corrected explicitly in step 6 (same depth, 48 against 4), which is the step's whole point.
5. **Engagement.** Hook on step 1 (two known algorithms, unnamed shared shape); predict within
   the first four steps (step 2, the refresher's required minimum of one); a surprising number
   (step 6: 48 against 4 at the same depth); three takeaways (steps 3, 4, 5), none more than one
   per step; a recap (step 7) that both restates the template and hands off to greedy.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no step reads the
   description; `node scripts/narration-teaches.mjs` reports 0% overlap on every step.

No findings required a fix beyond what was already caught in the looks review below.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step and the predict
question frame) against `DESIGN.md` → "The looks review checks."

1. **Finding (fixed): `Reticle` overlapping the result text in `RecurrenceReveal`.** The first
   render centered each `Reticle` call directly over its `Θ(...)` text's baseline, so the
   bracket's corner ticks sliced through the glyphs ("n log⌐n)"). Evidence:
   `desktop-divide-conquer-design-05.png` (first render, not kept). Fix: moved each `Reticle`'s
   centre down and right so its box frames the result with clearance, and nudged the text down
   two pixels to sit inside the frame rather than on its edge. Re-rendered and confirmed clean in
   the re-run screenshots.
2. **Finding (fixed): phone-viewport text below the 9 px floor.** The sixteen-key deck's digits in
   `MergeSortTemplate` were `s={10}`, rendering at 8.0 px on the phone-size run — the reel smoke
   test caught this directly (`phone … step 3: text "7" is 8.0px tall`). Fix: raised to `s={13}`
   and swept every other sub-12 font size in the file up to 13 for the same margin. Re-ran
   `test:reels`: passed on both sizes.
3. **No other finding.** Every step's final frame teaches on its own (the running totals, the
   locked-on Θ bounds, the 48-vs-4 counters, the collapsed recap all stand without the caption);
   nothing is crowded, clipped or small at either screen size; colour is used only where it means
   something (`caramel` for the thing to look at, `cinnamon` once as the compared alternative in
   `DepthCompare`, no `cherry` since this topic has no failure case); the caption matches the
   picture on every step checked.

Dead code found and removed during this pass: an unused `SplitTree` helper in `scenes.tsx` that
was never called by any exported scene (left over from an earlier sketch of the Opening figure,
superseded by the inline boxes actually used). Removing it also removed its own `s={10}` label,
which would otherwise have been a third phone-text finding had it ever been rendered.

Both reel-test re-runs after these fixes passed: `node scripts/check-all.mjs --skip narration
--only reels --topic divide-conquer-design` → "Reel smoke test passed: 1 live reel(s) at desktop
and phone sizes."

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
