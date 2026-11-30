# Review: dsa.exchange-arguments-matroids

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.divide-conquer-design`)'s reel and Deep dive, then this topic's
files in order (`reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`), then the
next topic's syllabus line (Huffman coding).

1. **Flow.** No finding. Every concept used (`cut-property`, `safe-edge`, `kruskal-algorithm`,
   `flow-network`, `ford-fulkerson`, `pseudo-polynomial`, `divide-and-conquer-paradigm`) is
   introduced by an earlier live topic, verified against each one's own `introduces` array in
   `registry.ts` rather than assumed. The bridge is topic 71's handoff word for word; the handoff
   is word for word what `CHAPTER.md` commits to for topic 73.
2. **Pre-notes.** Four terms, all genuinely assumed (a set/subset, everyday independence,
   induction, weight function), none taught by this reel, none a link. Under the word limit.
3. **Gap hunt.** The syllabus line's three clauses are each mapped to multiple steps
   (`coverage.json`); no clause left uncovered. Two sources' contents are mapped item by item; a
   few items (other matroid examples, the scheduling matroid, the canonical-coin positive case)
   are marked `out` with a stated reason each, never a syllabus clause. The expert list (12 items,
   independent of the syllabus line) is fully mapped.
4. **Expert reader.** One finding, already caught before this pass and fixed at the source: the
   chapter plan's own knapsack instance (capacity 10, items (6,30)/(5,24)/(4,18)) does not actually
   defeat greedy-by-ratio once the real algorithm is run honestly — greedy reaches the same value
   as the true optimum on those numbers. Caught in `FACT-CHECK.md`'s red-team pass, not by this
   review (see "Problem solving" there); re-confirmed here by re-running `examples.py` cold and
   checking both the planned instance (asserted to *not* fail, on purpose, as a record of the
   mistake) and the corrected instance (A/B/C = (6,30)/(5,21)/(5,21), which does fail: 30 vs 42).
5. **Engagement.** Hook on step 1 (the stuck flow and Kruskal's tree, a real contrast with real
   numbers reused from Chapters 19–20); two predictions (step 2, within the first four steps; step
   7, immediately before the coin counter-example); a surprising number (step 9: 12 units of value
   — more than a third of the true optimum — left on the table by the "obviously sensible" greedy
   rule); three takeaways (steps 3, 5, 6, plus step 8's caption), none more than one per step; a
   recap (step 10) that both restates the one-check idea and hands off to Huffman.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no line reads the
   step's own `body` caption; `node scripts/narration-teaches.mjs` reports 0% description overlap
   on every step.

No other findings. The knapsack correction (#4) was the only substantive issue, and it was a
genuine, checked finding about the chapter plan itself, not a drafting slip in this topic's files.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step and the predict
question frame) against `DESIGN.md` → "The looks review checks."

1. **Finding (fixed): the Opening step's closing label clipped on desktop.** `always reaches 11 —
   the true optimum`, centered at x=450 at font size 14, ran past the 600-unit canvas's right edge
   on the wide (desktop) aspect ratio, reading "...the true optimu" with the final glyph cut off.
   Evidence: `desktop-exchange-arguments-matroids-01.png` (first render, not kept). Fix: moved the
   label to x=420, reduced to size 13, and split it onto two lines ("reaches 11 —" / "the true
   optimum"). Re-rendered and confirmed clean in the re-run screenshot.
2. **Finding (fixed): the MatroidDefinition step's exchange-axiom line ran outside the drawing on
   phone.** The reel smoke test caught this directly: `phone … step 4: text "exchange — a smaller
   one can borrow from" runs outside the drawing`. The axiom line was one long string at size 14
   starting near the canvas edge. Fix: split all three axiom lines onto two lines each, gave the
   block more vertical room (canvas height 360 → 410), and re-checked spacing so no two lines land
   closer than 20 units apart in the final frame. Re-ran `test:reels`: passed on both sizes.
3. **No other finding.** Every step's final frame teaches on its own (the stuck-flow bar and
   Kruskal's tree, the swapped-edge tree, the ground-set/independent-set diagram, the graphic
   matroid's accept/reject edges, the generic-rule box, the coin and knapsack comparisons, the
   three-case recap all stand without the caption); nothing is crowded, clipped or small at either
   screen size after the two fixes above; colour is used only where it means something (`caramel`
   for the safe/optimal side, `cherry`/`cherryText` for the stuck flow and a rejected edge,
   `cinnamon` only for the greedy path that turns out worse in the two counter-examples); the
   caption matches the picture on every step checked.

Both reel-test re-runs after these fixes passed: `node scripts/check-all.mjs --skip narration
--only reels --topic exchange-arguments-matroids` → "Reel smoke test passed: 1 live reel(s) at
desktop and phone sizes."

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
