# REVIEW.md — dsa.correctness-arguments-edge-cases

## Content review, self-review, 2026-12-12

No independent reviewer ran this review; it is a self-review, re-reading the finished files cold
against the checklist in `.claude/skills/make-topic/SKILL.md` section 8, after first re-reading
topic 125's reel, Deep dive and `REVIEW.md`, and this topic's own next-topic syllabus line (127:
testing algorithms, properties and oracles).

1. **Flow.** Every concept this topic uses (Lomuto partition, load factor, amortised cost, LRU
   cache) was introduced in an earlier topic (125, or Chapter 1/3/11/16 as `CHAPTER.md` specifies),
   and nothing here is used before it is taught. The bridge is topic 125's real handoff, verbatim;
   the handoff matches `CHAPTER.md`'s planned text for topic 127, verbatim. No gap found.
2. **Pre-notes.** All seven terms are genuinely assumed knowledge the reel does not re-teach
   (Lomuto partition, load factor, amortised cost, Big-O/Theta/Omega, LRU cache, recursion tree,
   oracle) — none of them duplicates something `loop-invariant`, `termination-argument`,
   `edge-case-checklist` or `failure-mode-catalog` (this topic's own `introduces`) already covers.
3. **Gap hunt.** Found one real gap during fact-checking (recorded in `FACT-CHECK.md`): the chapter
   plan's own presumed "quickselect fails on all-duplicates" claim does not hold when actually run —
   it is slow, not broken. Fixed by reframing step 3 and `coverage.json`'s expert item 8 around the
   measured reality (correct but Theta(n²)) and finding three independently-verified real crashes
   for the edge-case table instead (empty heap pop, empty quickselect, zero-capacity LRU cache),
   exactly matching `CHAPTER.md`'s own requirement that the edge-case table demonstrate a real,
   run failure, not an assumed one.
4. **Expert reader.** The B-tree's "no delete method" claim is confirmed by direct inspection of
   the class's public interface in `examples.py` (`_verify_btree_has_no_delete`), not assumed from
   memory of writing it. The hash map's "infinite loop" catalogue entry is explicitly marked
   reasoned-not-run in `FACT-CHECK.md`'s red-team section, with the reasoning tied directly to the
   invariant topic 125 and this topic's step 4 already prove, rather than presented as if it were
   measured. No hand-wavy claim found elsewhere.
5. **Engagement.** Step 1 hooks on a real, surprising problem (quickselect handed an adversarial
   input); predicts land at steps 1, 5 and 6 (three, within the two-minimum for a full topic); the
   surprising numbers (132x more iterations; a wrong answer six steps vs. negative ninety-three) are
   both real, verified numbers, not invented for effect; five takeaways; step 8 recaps all four
   findings and hands off cleanly to testing.
6. **Narration teaches.** Spot-checked every step's narration against its body/caption: none reads
   the description verbatim (`node scripts/narration-teaches.mjs` would be the mechanical check;
   this review additionally re-read each pair by eye). Narration adds the "why" beyond the picture
   in every step (e.g. step 4 narrates the mechanism — "if the table were ever allowed to fill
   completely, there would be no empty slot left to find" — rather than restating "the invariant
   held").

No open items from this pass; `coverage.json` → `gapReview.open` is `[]`.

## Looks review, self-review, 2026-12-12

Reviewed every screenshot in `site/test-results/{desktop,phone}-correctness-arguments-edge-cases-*`
(all 8 steps, both sizes, plus the 3 question-state frames) against `DESIGN.md`'s looks-review
checklist, after the reel smoke test (`node scripts/check-all.mjs --only reels --topic
correctness-arguments-edge-cases`) passed cleanly at both sizes.

1. Found (first pass): step 2's invariant line ran outside the drawing at desktop and overlapped
   its own second line on phone; step 3's header line ran outside the drawing at desktop; step 4's
   caramel results line ran outside the drawing at desktop and phone. Fixed by splitting each into
   two shorter lines, with extra vertical spacing between them. Re-ran the reel test after each fix
   (3 iterations total) until both sizes passed.
2. Found: step 1's phone layout had "iterations so far" overlapping the large "2,501" count below
   it. Fixed by widening the vertical gap between the label and the number.
3. Looked again at every corrected step's screenshot after the fix: no remaining clipping, overlap,
   or sub-9px text at either size.
4. Each step's final frame teaches on its own: step 3's two bars make the 132x gap visually obvious
   without reading the caption; step 5's six-row table with three rows in cherry-red reads at a
   glance as "most things don't pass this list"; step 6's graph with the one red negative edge and
   the two-number mismatch underneath is legible without narration; step 7's six-card grid and
   step 8's four-line recap both read cleanly at a glance.
5. Colour used meaningfully throughout: cherry/cherryText only for genuine failures (the three
   crashes, the Dijkstra mismatch, the "what would break" demonstration in step 4) — never used
   decoratively. Cinnamon reserved for the random-array comparison series in step 3, matching the
   kit's "second accent, rare" rule.
6. One minor, non-blocking observation: in step 3, the random array's bar (19 out of 2,501 on the
   same 480px scale) renders as a near-invisible sliver next to the all-duplicate bar. This is an
   honest consequence of the real numbers (19 vs. 2,501 is genuinely a ~132x range) rather than a
   rendering bug, and the adjacent text ("19 iterations") still states the number plainly, so this
   was left as-is rather than distorting the bar's scale to look better.

## Summary

Both reviews above are self-reviews; no independent reviewer ran either one. Open items for a human:
expert sign-off on `references.md` (currently "pending," per the project's standard practice); and
narration audio, which this session does not generate (GPU-only, per `CLAUDE.md` — the topic ships
`held` and its narration script is ready for the owner's own narration pass).
