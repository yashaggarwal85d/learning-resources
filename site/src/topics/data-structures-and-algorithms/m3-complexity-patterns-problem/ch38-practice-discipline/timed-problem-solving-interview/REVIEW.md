# REVIEW.md — dsa.timed-problem-solving-interview

## Content review, self-review, 2026-12-12

No independent reviewer ran this review; it is a self-review, re-reading the finished files cold
against the checklist in `.claude/skills/make-topic/SKILL.md` section 8, after first re-reading
topic 127's reel, Deep dive and `REVIEW.md`. This topic is the last of the DSA syllabus — there is
no next-topic syllabus line to check against.

1. **Flow.** Every concept this topic uses (`pattern-catalogue`, `recognition-procedure`,
   `near-miss-pattern`, `constraint-budget`, `signal-word-recognition`, `structure-dispatch-table`
   from chapter 36; `loop-invariant`, `edge-case-checklist`, `failure-mode-catalog` from topic 126;
   `brute-force-oracle` from topic 127; `from-scratch-build-discipline` from topic 125) was
   introduced before this topic. The bridge is topic 127's real handoff, verbatim; the handoff
   matches `CHAPTER.md`'s planned closing text for the whole domain, verbatim. No gap found.
2. **Pre-notes.** Checked all four terms against the reel: three were fine as written. The fourth,
   "time budget," originally claimed "the five-segment timer this topic's reel runs throughout" —
   but the shipped reel only uses a two-bar timer race in step 1, not a persistent five-segment
   timer running through every step (`CHAPTER.md`'s literal visual plan, which this build realised
   instead as five separate reel steps, one per sub-step of the loop — clarify, brute force,
   pattern, code, test). Fixed `pre-notes.md` to describe what the reel actually shows, and recorded
   the visual-structure decision in `OUTLINE.md` → "Changes from the chapter plan," which had
   omitted it. This is the one real finding of this review pass.
3. **Gap hunt.** Re-read `reel.tsx`'s three predicts (steps 1, 4, 7) against `OUTLINE.md`'s locked
   answers line by line: each `correct: true` flag matches its own `explain` text and matches
   `OUTLINE.md`'s plan (step 1: costs time; step 4: does not fit; step 7: growing interval). No
   flag mismatch found this time (topic 127's review caught one; this topic's predicts were checked
   specifically because of that precedent, and are consistent).
4. **Expert reader.** The two problems' difficulty is appropriately modest by design — `CHAPTER.md`
   itself asks for room to demonstrate all five loop steps on each problem, not for a hard problem
   that would crowd out the process being taught. The near-miss falsifier (sum budget with negative
   numbers) is the textbook near-miss for sliding windows, not a strawman invented for this topic —
   `FACT-CHECK.md`'s red-team section defends this directly. The FSRS/spacing citation is scoped
   narrowly to the DSR model's shape and the general retention-efficiency result, never claiming
   FSRS itself ran on this topic's own pattern data.
5. **Engagement.** Step 1 hooks on a concrete, relatable failure (typing in the first thirty
   seconds); a predict lands at step 1 (within the first four); two more predicts at steps 4 and 7
   (three total, exceeding the two-minimum for a full topic); the surprising finding is step 1's own
   measured result (skipping ahead costs time, not saves it) and step 4's falsifier; four takeaways
   (steps 3, 4, 6, 8); step 8 recaps all four practice-discipline chapters and closes the entire
   38-chapter domain without a "next topic" card, matching `CHAPTER.md`'s explicit request for a
   still closing frame rather than a next-topic prompt.
6. **Narration teaches.** `node scripts/narration-teaches.mjs` flagged one verbatim overlap on first
   run (step 2's narration echoed the body's quoted problem statement almost word for word); fixed
   by rewording the narration to describe the edge cases being asked about rather than re-reading
   the quoted problem text, and spot-checked every other step's narration against its body/caption
   to confirm none reads the description. The tool now reports no flags on any step.

One correction made this pass (item 2 above, plus the narration overlap in item 6);
`coverage.json` → `gapReview.open` is `[]`.

## Looks review, self-review, 2026-12-12

Reviewed every screenshot in `site/test-results/{desktop,phone}-timed-problem-solving-interview-*`
(all 8 steps, both sizes, plus the 3 question-state frames) against `DESIGN.md`'s looks-review
checklist, after the reel smoke test (`node scripts/check-all.mjs --only reels --topic
timed-problem-solving-interview`) passed cleanly at both sizes.

1. Found (first pass, 3 layout bugs, phone only): step 4's two window-sum lines
   (`window [1,1]: sum = -100` and `window [1,2]: sum = -95`), placed side by side, ran into each
   other; step 5's invariant statement (`the window is always valid, or has just been shrunk until
   it is`) ran outside the drawing on one line; step 6's case label (`duplicate at the end`) ran
   into the `traced` label beside it. Fixed by stacking the two window sums vertically instead of
   side by side, splitting the invariant statement across two centred lines, and restacking each
   edge case's label and its `traced` mark vertically instead of side by side with more row spacing.
2. Scenes were written at `s={14}` or higher from the start this time (the sub-14px phone-minimum
   failure topics 125–127 each hit and fixed reactively), and the re-run confirmed no text-size
   failures of that kind on this topic.
3. Re-ran the reel test after the fix (one iteration): `Reel smoke test passed: 1 live reel(s) at
   desktop and phone sizes.`
4. Each step's final frame teaches on its own: step 1's two timer bars with the backtrack wedge in
   cherry make "skipping ahead costs time" legible without narration; step 4's monotonic-vs-not
   comparison reads as a clear contrast between the two problems; step 7's three growing-interval
   boxes (day 1, day 3, day 7) read as a schedule at a glance; step 8's three milestone lines and
   closing statement read as a genuine close, not a generic recap.
5. Colour used meaningfully: cherry/cherryText reserved for the cost of skipping ahead (step 1's
   backtrack wedge) and the near-miss problem that fails the recognition test (step 4) — never used
   on the two problems that are actually solved correctly. Cinnamon marks the contrasting "skip
   ahead" run in step 1 only, consistent with its use elsewhere in this chapter as the second,
   contrasting series. Caramel marks the structure or number currently in focus throughout.
6. `test:editor` failed in the same run with an unrelated, pre-existing sandbox issue (a save not
   opening a GitHub issue) — confirmed via prior-session memory as a known environment limitation
   that reproduces on a clean, unmodified `main`, not a regression from this topic.

## Summary

Both reviews above are self-reviews; no independent reviewer ran either one. Two real findings were
made and fixed this pass: a `pre-notes.md` claim describing a visual element the reel doesn't
actually have (item 2 of the content review, with the underlying visual-structure decision now
recorded in `OUTLINE.md`), and a narration line that echoed the body text closely enough to flag as
reading the screen (item 6 of the content review). Open items for a human: expert sign-off on
`references.md` (currently "pending"); narration audio, which this session does not generate
(GPU-only, per `CLAUDE.md` — the topic ships `held` with its narration script ready for the owner's
own narration pass). This is the last topic of the DSA domain: once narrated and flipped live in
syllabus order, `node scripts/next-topic.mjs dsa` will report the domain complete.
