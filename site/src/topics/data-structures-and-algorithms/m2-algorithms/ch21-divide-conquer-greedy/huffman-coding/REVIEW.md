# Review: dsa.huffman-coding

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.exchange-arguments-matroids`)'s reel and Deep dive, then this
topic's files in order (`reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`), then the
next topic's syllabus line (`dsa.external-memory-i-o`).

1. **Flow.** No finding. `uses` (`exchange-argument`, `matroid`, `big-o-theta-omega`,
   `binary-heap`) are each introduced by an earlier live topic — `exchange-argument` and `matroid`
   by topic 72 itself, `binary-heap` by `dsa.binary-heaps-heapify` (checked against its own
   `introduces` in `registry.ts`, not assumed from memory). The bridge is topic 72's own handoff
   word for word; the handoff matches `CHAPTER.md`'s entry for this topic verbatim (this was a
   genuine drafting mistake caught earlier in the session — an invented DP-flavored handoff — and
   fixed against `CHAPTER.md` directly before this review, see `OUTLINE.md`).
2. **Pre-notes.** Four terms (binary tree, leaf, expected value, bit string), each genuinely
   assumed and not taught by this reel, each with a "where you meet it" clause, none a link, under
   the word limit.
3. **Gap hunt.** Both syllabus clauses are mapped in `coverage.json` to multiple steps each; no
   clause is left uncovered. Both sources' contents (RFC 1951, RFC 8878) are mapped item by item;
   one item from each is marked `out` with a stated reason (DEFLATE's block-format bit layout;
   zstd's bitstream-direction mechanics) — neither is a syllabus clause. The 13-item expert list is
   fully mapped to a step or a post-notes heading.
4. **Expert reader.** No finding beyond the two numeric corrections already caught and fixed in
   `examples.py`/`FACT-CHECK.md` during the research and fact-check stages (the 5-symbol brute-force
   cross-check's true cost is 61, not an initially-assumed 50; the red-team instance's true cost is
   120, not an initially-assumed 110) — both re-verified cold in this pass by re-running
   `python3 examples.py`, which still prints "All assertions passed."
5. **Engagement.** Hook on step 1 (the real 300-vs-220-bit contrast, reusing the running
   8-symbol example); two predictions (step 2, within the first four steps, asking whether last
   topic's matroid theorem covers this greedy rule — it doesn't; step 7, asking whether the
   sibling trick generalizes by induction — it does); a surprising number (step 4: H's six-merge
   depth costs 6 bits against A's 1, for a combined 220-vs-300 total, 80 bits under the fixed
   code); four takeaways (steps 3, 5, 6, 8), one per step, none exceeding 20 words; a recap (step
   10) that restates the build/proof/ship arc and hands off to the next chapter's first topic
   word for word.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no line reads the
   step's own `body` caption. `node scripts/narration-teaches.mjs` reports 0-2% overlap on every
   step (the small overlap is shared technical vocabulary like "merge" and "lightest", not
   paraphrase).

No other findings.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step 01-10 and both predict
question frames, `-02-q`/`-07-q`) against `DESIGN.md` → "The looks review checks."

1. **Finding (fixed): `BuildTree`'s merge-node weight labels sliced through by their own
   connecting lines.** Lines were drawn from exact node-center to exact node-center, so a line
   passing through a parent node (itself a child of a still-higher merge) ran straight through
   that node's centered weight label — "18" rendered close enough to "16" to misread at a glance.
   Evidence: an early `desktop-huffman-coding-03.png` render (not kept). Fix: added a reusable
   `edgeToEdge` helper that pulls each line's endpoints back by the drawn circle's own radius
   along the line's direction vector, and applied it to every merge-line `Draw` call in
   `BuildTree`. Re-rendered: every weight label (100, 50, 30, 12, 7, 3, 18) reads cleanly at both
   screen sizes (confirmed in the current `desktop-huffman-coding-03.png` and
   `phone-huffman-coding-03.png`).
2. **Finding (fixed): `ExchangeIntoSiblings` never actually showed the swap.** The scene drew
   H and alpha fading out together and a separate H/alpha pair fading in at swapped positions, but
   the "in" pair's alpha circle sat at the same position as the "out" pair's H circle without a
   visible line connecting old-alpha to its new slot, so by the final frame it read as H simply
   appearing twice rather than the two symbols trading places. Fix: added a horizontal `Draw` line
   from alpha's old slot to its new one (H's vacated slot), grouped the "before" and "after" states
   so both symbols' opacities move together, and confirmed in the re-rendered
   `desktop/phone-huffman-coding-06.png` that H now visibly moves to the top slot and alpha visibly
   moves into the bottom slot H vacated.
3. **Finding (fixed): the word "alpha" overflowed its small circle and collided with the new swap
   line.** The fix above's connecting line technically terminated at the circle's mathematical
   edge, but "alpha" (five characters at font size 13) is wider than an r=11 circle, so the line
   still visually ran into the label's glyphs. Fix: replaced the word "alpha" with the single
   Greek-letter glyph "α" inside all four circle labels in this scene (the word "alpha" stays in
   the surrounding prose captions, which aren't constrained to fit inside a circle) — matching how
   the existing single-letter "H" labels already fit cleanly. Re-rendered and confirmed clean at
   both screen sizes.
4. **No other finding.** Every other step's final frame teaches on its own (the frequency bars and
   two totals, the matroid-vs-merge-trees question, the full merge cascade, the root-to-leaf path
   plot, the full-tree lemma's two-vs-one-child diagram, the induction question, the
   collapse-and-expand diagram, the canonical-code table) without the caption; nothing else is
   crowded, clipped, or runs under the 9px floor at either screen size; colour is used only where
   it means something (`cherry`/`cherryText` for the fixed 300-bit cost, `caramel` for the greedy
   220-bit cost and the symbols being tracked); the caption matches the picture on every step
   checked. One pre-existing artifact was noticed but is not a finding against this topic: step 1's
   eyebrow text on phone screen width renders with a visual glitch after "01" — reproduced
   identically in the already-live `phone-exchange-arguments-matroids-01.png`, so it is a shared
   `ReelPlayer`-layout quirk on step 1 specifically, not something introduced here, and not fixable
   without an Unlock on shared, locked code.

All three fixes above were confirmed by re-running `node scripts/check-all.mjs --skip narration
--only reels --topic huffman-coding` after each round of changes: "Reel smoke test passed: 1 live
reel(s) at desktop and phone sizes."

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
