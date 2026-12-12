# REVIEW.md — dsa.testing-algorithms-properties-oracles

## Content review, self-review, 2026-12-12

No independent reviewer ran this review; it is a self-review, re-reading the finished files cold
against the checklist in `.claude/skills/make-topic/SKILL.md` section 8, after first re-reading
topic 126's reel, Deep dive and `REVIEW.md`, and this topic's own next-topic syllabus line (128:
timed problem-solving and interview communication — clarify, state brute force, optimize by
pattern, code, test aloud).

1. **Flow.** Every concept this topic uses (`loop-invariant`, `edge-case-checklist`,
   `failure-mode-catalog` from topic 126; `from-scratch-build-discipline`, `benchmark-against-stdlib`
   from topic 125; `quickselect`, `lomuto-partition`, `binary-heap`, `lru-cache`, `hash-table-resize`
   from earlier chapters) was introduced before this topic, matching `CHAPTER.md`'s plan exactly.
   The bridge is topic 126's real handoff, verbatim; the handoff matches `CHAPTER.md`'s planned text
   for topic 128, verbatim. No gap found.
2. **Pre-notes.** All six terms (generator, shrinking, oracle, differential test, fuzzing, corpus)
   are genuinely assumed-or-newly-needed vocabulary the reel uses without re-deriving from scratch;
   none duplicates this topic's own `introduces` (`property-based-testing`, `brute-force-oracle`,
   `differential-testing`, `fuzz-pathological-input`), since the reel teaches the *technique*
   (what a property test does, step by step) while pre-notes only names the *word*.
3. **Gap hunt, and a real bug found during content review.** Re-reading `reel.tsx` cold against
   `OUTLINE.md`'s step 1 plan (`correct is the middle option`) found that the shipped file had
   `correct: true` on the *third* predict option instead of the second — a genuine mismatch between
   the predict's own `explain` text (which argues for the middle option) and its `correct` flag.
   Fixed by moving `correct: true` to the middle option. This is exactly the kind of error this
   review stage exists to catch, and it was caught by reading the file as a stranger would, not by
   trusting memory of having written it correctly. No other correct-flag mismatches found on steps
   4 or 6 (both checked line by line against their `explain` text and found consistent).
4. **Expert reader.** The hash-map bug's root cause (`delete` clearing a slot to `_EMPTY` instead of
   a tombstone) is stated identically in `reel.tsx`, `scenes.tsx`, `narration.json`, `FACT-CHECK.md`
   and `examples.py`'s own code comments — not a claim that drifted between files. The "a fuzzer
   would not have caught this" claim (step 6) is explicitly flagged in `FACT-CHECK.md` as reasoned,
   not independently run, and the reel's own narration states it the same way ("it needed a second
   implementation to disagree against") rather than presenting it as a separate measured result.
5. **Engagement.** Step 1 hooks on a real tension (two proven invariants, thrown at anyway); predicts
   land at steps 1, 4 and 6 (three, within the two-minimum); the surprising finding (step 4's real,
   shrunk bug) is genuinely surprising because steps 2–3 first establish that three structures pass
   clean, making the fourth's failure land as a real contrast rather than an expected "gotcha"; four
   takeaways (steps 3, 4, 5, 7); step 8 recaps all three techniques and all four chapter disciplines,
   handing off cleanly to timed problem-solving.
6. **Narration teaches.** Spot-checked every step's narration against its body/caption: narration
   adds reasoning beyond the picture in each case (e.g. step 3 narrates *why* checking only the end
   state can hide a bug, not just that the test checks every operation; step 5 narrates the
   distinction between "nothing was ever here" and "something was deleted," not just "it's fixed
   now"). None reads the description verbatim.

One correction made this pass (item 3 above); `coverage.json` → `gapReview.open` is `[]`.

## Looks review, self-review, 2026-12-12

Reviewed every screenshot in `site/test-results/{desktop,phone}-testing-algorithms-properties-oracles-*`
(all 8 steps, both sizes, plus the 3 question-state frames) against `DESIGN.md`'s looks-review
checklist, after the reel smoke test (`node scripts/check-all.mjs --only reels --topic
testing-algorithms-properties-oracles`) passed cleanly at both sizes.

1. Found (first pass, 4 layout bugs): step 1's six structure labels, laid out in a single row,
   crowded into each other on phone; step 2's two long lines (the equality statement, and the
   closing line) ran outside the drawing at both sizes; step 6's catches/misses labels overlapped
   each other and ran outside their cards; step 7's "checks:" label overlapped the "caught" column's
   text. Fixed by redoing step 1 as a two-by-three grid (matching the pattern already used
   elsewhere in this chapter for six-item layouts), splitting step 2's long lines into two shorter
   ones each, widening step 6's cards and giving catches/misses each their own line with more
   vertical spacing, and restructuring step 7's rows so the "caught" text sits on its own line below
   "checks" instead of beside it.
2. Found (second pass): several `s={13}` text elements, while passing on desktop, failed the phone
   minimum-readable-size check at exactly 8.0px due to floating-point rounding (the same pattern
   topics 125 and 126 already documented); fixed by raising every sub-14 font size in this file to
   `s={14}`.
3. Found (third pass): step 4's four shrunk-operation boxes (`insert 8`, `insert 0`, `delete 8`,
   `lookup 0`), spaced 90px apart, ran into each other on phone once their text was raised to
   `s={14}`. Fixed by widening the spacing to 130px and the boxes to 80px wide.
4. Re-ran the reel test after each fix (4 iterations total) until it passed cleanly at both sizes:
   `Reel smoke test passed: 1 live reel(s) at desktop and phone sizes.`
5. Each step's final frame teaches on its own: step 1's grid with one cherry-lit card among six
   reads as "one of these breaks" without narration; step 4's four boxes next to the red KeyError
   line make the shrinking result legible at a glance; step 6's three cards, each with a catches/
   misses pair, make the "different nets catch different things" point visually; step 7's three-row
   table and step 8's three-line recap both read cleanly.
6. Colour used meaningfully: cherry/cherryText reserved for the one real bug and its consequences
   (the hash map's card in step 1, the shrunk failing case in step 4, the delete bug's row in steps
   6–7) — never used on the three structures that pass clean. Cinnamon is not used in this topic
   (no second-series comparison that needs it); caramel marks the technique or number currently in
   focus throughout, consistent with the kit's grammar.

## Summary

Both reviews above are self-reviews; no independent reviewer ran either one. One real content bug
was found and fixed during this pass (a predict's `correct` flag on the wrong option — see item 3
above). Open items for a human: expert sign-off on `references.md` (currently "pending"); and
narration audio, which this session does not generate (GPU-only, per `CLAUDE.md` — the topic ships
`held` and its narration script is ready for the owner's own narration pass).
