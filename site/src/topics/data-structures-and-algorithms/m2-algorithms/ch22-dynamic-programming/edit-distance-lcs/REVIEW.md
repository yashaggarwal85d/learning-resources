# Review: dsa.edit-distance-lcs

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.knapsack-coin-change`)'s reel step titles and handoff, then this
topic's files in order (`reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`), then the
next topic's syllabus line (ch22 topic 77, diff algorithms: Myers and patience).

1. **Flow.** No finding. `uses` (`dp-state-transition`, `argmax-reconstruction`,
   `divide-and-conquer-paradigm`, `word-ram`) are each introduced by an earlier live topic
   (checked against their own `introduces` in `registry.ts`). `bridge` is topic 75's own handoff
   word for word. `handoff` matches `CHAPTER.md`'s entry for this topic in substance (both name
   the same table redrawn as a graph, searched as a shortest path).
2. **Pre-notes.** Four terms (edit operations, word-RAM, divide-and-conquer, argmax
   reconstruction), each genuinely assumed and not re-taught by this reel, each with a "where you
   meet it" clause, none a link, under the word limit (164 words).
3. **Gap hunt.** All 4 syllabus clauses are mapped in `coverage.json` to real step titles; no
   clause left uncovered. All three fetched sources' contents (Hirschberg 1975, Myers 1999,
   Wikipedia's Edit distance/Levenshtein distance pages) are mapped item by item; the one `out`
   item (the O(kn)-family historical lineage Myers improves on) carries a stated reason — covered
   in post-notes' frontier narration rather than as its own reel step. The 10-item expert list,
   written before planning per the skill's rule, is fully mapped to a step or a post-notes
   heading.
4. **Expert reader.** No finding beyond the fact-check pass's own four red-team items (all
   resolved in `FACT-CHECK.md`: the LCS-to-edit-distance generalization of Hirschberg's split
   theorem, the "no asymptotic cost" claim's precision, the band's wrong-answer failure mode
   verified computationally, and Myers' result correctly scoped as a constant-factor win, not an
   asymptotic one). Re-verified cold in this pass by re-running `python3 examples.py`, which still
   prints "All assertions passed."
5. **Engagement.** Hook on step 1 (the naive position-by-position comparison visibly failing,
   with "one match out of eight"); an early prediction (step 2, within the first four steps: the
   exact edit count); a second, later prediction (step 5: whether Hirschberg's space cut costs
   anything in time); a surprising number (step 7's band-of-zero returning ten instead of two);
   five takeaways (steps 3, 4, 6, 7, 8 — above the three-minimum); a recap (step 9) that names all
   four techniques and hands off.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no line in
   `narration.json` reads `reel.tsx`'s own `body` caption verbatim. Each step's narration adds the
   "why" beyond the picture — e.g. step 5 explicitly states the surprising result ("nothing, in
   the sense that matters") before the reveal, where the on-screen caption only poses it as an
   open question; step 7 names the mechanism ("the table doesn't fail loudly... it hands back a
   specific, finite, wrong number") that the caption only shows as a number appearing on screen.

No other findings.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step 01-09 and both predict
question frames, `-02-q`/`-05-q`) against `DESIGN.md` → "The looks review checks." The automated
reel test caught two real caption-overflow problems on the first run; a third problem — real, but
not caught by the automated test — was found only by reading the rendered screenshots.

1. **Finding (fixed): `OpeningProblem`'s closing caption ran outside the drawing on both desktop
   and phone.** A single `<T>` line ("one match out of eight — what's the right way to compare
   two sequences that can slip?", 86 characters centered at `x=300`) was too long for the 600-unit
   canvas even with middle anchoring. Fix: split into two shorter lines at `y=218`/`y=242`,
   shortening the second line's wording slightly. Re-rendered and confirmed clean at both screen
   sizes.
2. **Finding (fixed): `PredictEditCount`'s caption ran outside the drawing on phone.** The same
   class of problem (73-character line centered at `x=300`). Fix: split into two lines at
   `y=148`/`y=170`. Re-rendered and confirmed clean.
3. **Finding (fixed), not test-caught: `Banded`'s diagonal stripe was visually almost
   indistinguishable from the rest of the grid.** The automated reel test only checks text layout,
   not whether a drawing's point is visible — it passed both runs. Reading the actual rendered
   screenshot (cropped and zoomed) showed the in-band cells filled with `C.roast` against
   out-of-band cells filled with `C.cocoa`: a six-unit difference in a near-black palette, nearly
   invisible at normal viewing size. This directly violates `DESIGN.md`'s own rule that colour is
   rare and always means something — here the single most important visual fact (which cells the
   band actually covers) was carried by brightness alone, and barely that. Fix: in-band cells now
   fill with `caramel` (white) at 85% opacity with a dark (`ink`) stroke between cells, so the
   diagonal stripe reads instantly as a bright band of lit squares against an otherwise empty
   grid, rather than a faint checkering pattern. Re-rendered, re-cropped, and visually confirmed
   the band is now unambiguous.
4. **No other finding.** Every step's final frame teaches on its own (the two-string mismatch with
   one match out of eight; the predicted-vs-revealed edit count; the three-way transition diagram;
   the full filled table with its traceback path and the three-edit script named; the
   space-for-time balance-scale question; the forward/backward half-tables meeting at the split
   column with "two plus one: three"; the lit diagonal band against the full grid, with the
   band-of-zero wrong answer in `cherryText`; the Pv/Mv bit-vectors with the explicit bitwise
   update formula; the four-technique recap) without the caption; nothing else is crowded,
   clipped, or runs under the 9px floor at either screen size; colour is used only where it means
   something (`caramel` for the thing being highlighted, the correct answer, or the traced path;
   `cherryText` for the wrong/mismatched result). The caption matches the picture on every step
   checked. One pre-existing artifact was noticed but is not a finding against this topic: step 1's
   eyebrow text on phone screen width renders with the same visual glitch after the step number
   documented in `dsa.huffman-coding`'s own `REVIEW.md` and reconfirmed on `dsa.dp-state-design`
   and `dsa.knapsack-coin-change` — a shared `ReelPlayer`-layout quirk, not something introduced
   here.

All three fixes above were confirmed by re-running `node scripts/check-all.mjs --only reels
--topic edit-distance-lcs` after each round of changes, ending with "Reel smoke test passed: 1
live reel(s) at desktop and phone sizes."

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
