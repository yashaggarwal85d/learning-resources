# Review: dsa.regular-expressions-automata-vs

## Content review, self-review, 2026-12-11

Read cold against the previous topic's reel/notes (`dsa.rabin-karp-rolling-hashes`), this topic's
own files in order (`OUTLINE.md`, `SOURCES.md`, `coverage.json`, `examples.py`, `reel.tsx`,
`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`, `prerequisites.mdx`, the registry
entry), and the next topic's syllabus line (`dsa.interval-merging-scheduling`, Chapter 28).

1. **Flow.** The bridge is topic 91's handoff, verbatim (confirmed by diffing the two registry
   entries directly). The handoff is also verbatim what topic 91's `CHAPTER.md` entry specifies
   for the chapter's close, and matches the next chapter's actual first topic
   (`dsa.interval-merging-scheduling`, confirmed via `next-topic.mjs`). No concept in `uses` is
   needed — `CHAPTER.md` itself says this topic uses none beyond the chapter's own running
   vocabulary, and the reel doesn't lean on anything from outside this chapter beyond
   already-live material (recursion, call stack, Big-O). No issue found.
2. **Pre-notes.** All seven terms (alternation, Kleene star, one-or-more, optional, anchored
   match, recursive call, Big-O) are genuinely assumed, not taught, by the reel; the last two point
   at already-live chapters rather than re-teaching them. No issue found.
3. **Gap hunt.** Every clause of the syllabus line maps to a reel step or a Deep dive heading in
   `coverage.json` (confirmed by the build's own coverage check, which is green). The expert list's
   two `out` items (memoization mitigations, POSIX vs. Perl matching semantics) are correctly
   scoped out — neither is named in the syllabus line, and post-notes' production section names
   the memoization point in one sentence without building it, which matches "named, not built."
   Aho-Corasick and Unicode normalization are each correctly marked out with a reason tied to
   `CHAPTER.md` or the fetched source itself, not asserted without support. No gap found.
4. **Expert reader.** The O(mn) and O(2ⁿ) bounds are each derived from the construction (pattern
   length → number of states; 2ⁿ independent `?` resolutions), not just stated as facts to
   memorize — post-notes' internals section gives the same derivation in prose. The
   backreference-breaks-automata argument is this topic's own reasoning (flagged as such in
   `FACT-CHECK.md`'s red team), stated precisely (path identity vs. state reachability) rather than
   hand-waved as "backreferences are just unsupported." No issue found.
5. **Engagement.** Step 1 hooks with a real, measured contrast (163,864 calls vs. 14 steps) rather
   than an abstract claim. Two predict questions (steps 3 and 7), the first within the required
   first four steps, each with a real wrong-model foil tied to how a learner would actually guess
   wrong (the backtracking engine's own strategy; "it's the same automaton either way"). Five
   takeaways (steps 4, 5, 6, 8, 9), well past the minimum of three. The recap (step 11) names all
   four ideas and the next chapter's actual subject by name. No issue found.
6. **Narration teaches.** `node scripts/narration-teaches.mjs` (re-run for this topic) reports
   description-overlap between 0% and 9% on every one of the 11 steps, no step flagged. Spot-checked
   step 5 (the complexity bound, the topic's central technical claim) and step 9 (the evil-regex
   reveal, its central hook payoff): neither narration line restates the step's `body` text — step
   5's narration poses "now put a number on it" before giving the bound, and step 9 lets the two
   measured numbers (78, then over five million) do the persuading before naming the mechanism,
   matching `OUTLINE.md`'s own planned narrator's line of thought for both steps.

**One real finding, caught and fixed before this review, not after it:** the original step 8
(lazy DFA cache) used "aab" against `ab|a` as its worked example and claimed the second
character was a cache hit. Re-running the code (not just reading the description) showed this was
false — every transition on that short, non-looping input is genuinely new (3 states built for 3
characters, not 2). Replaced with `(ab)*` against ten repeated "ab"s, independently confirmed to
produce real cache hits (3 states built, 17 of 20 characters served from cache). See
`FACT-CHECK.md`'s row 5 and red-team item 3, and the fix commit on this branch. Every other file
touched by the fix (`examples.py`, `reel.tsx`, `scenes.tsx`, `narration.json`, `OUTLINE.md`,
`post-notes.md`, `coverage.json`) was updated together and re-verified, not patched piecemeal.

No further corrections required. `coverage.json` → `gapReview` recorded (self-review, 2026-12-11,
`open: []`).

## Checks and looks review, self-review, 2026-12-11

`node scripts/sources.mjs check` (26/26 quotes word for word), `python3 examples.py` (re-run from
scratch after the lazy-DFA fix, every assertion including the 300-case cross-check passes),
`node scripts/narration-teaches.mjs` (no flagged step), `npx tsc --noEmit` (no errors in this
topic's files or `registry.ts`), and `node scripts/check-all.mjs --skip narration --changed`: locked,
docs, sources, build (coverage check green) and links all pass; the reel smoke test passes at
desktop and phone sizes for both this topic and `dsa.backtracking-pruning`
("Reel smoke test passed: 2 live reel(s) at desktop and phone sizes"). The run's own `FAIL reels`
summary line is `test:editor` failing to open a GitHub issue in this sandbox — the same
pre-existing, environment-only failure already recorded against an unmodified `main` for other
topics' reviews, unrelated to this topic. The one link flagged ("title mismatch") is
`norvig.com/sudoku.html` on the unrelated `backtracking-pruning` topic (a bot-check page served to
this sandbox's fetcher, not a broken or wrong link), also pre-existing and unrelated to this topic.

A build-check finding, fixed before this pass was clean: four takeaways (steps 4, 5, 8 and 9)
exceeded the 20-word limit by 1–4 words; each was shortened without losing its claim (verified by
re-reading each against the step it summarizes after the edit).

Looks review: all 11 steps' screenshots (desktop and phone, including both predict-question
frames) read clean — the point visible at a glance (the 163,864-vs-14 contrast in step 1, the
78-vs-over-five-million contrast in step 9), every step moves using the kit's drawn graphs, growth
bars and state-set traces rather than a static frame, nothing crowded or clipped at either size,
colour used only where `CHAPTER.md`'s own visual-language section calls for it (caramel for the
thing being compared, cherryText for the evil-regex's call counts, cinnamon for the second,
contrasted engine), and every caption matches its picture. No additional fixes were needed beyond
the takeaway-length and lazy-DFA corrections already recorded above.

## Conclusion

This topic holds up to a real, adversarial fact-check and content/looks review: one real error
(the lazy-DFA example) was found by re-running the code rather than trusting the written
description, and fixed end-to-end rather than patched in place. Every other claim traces to a
quoted primary source or an independently re-executed measurement in `examples.py`. No flow, gap,
engagement or narration problem was found. Ships `status: 'held'`, behind the Chapter 23 cursor,
narration queued once it can run on the owner's GPU. Reviews recorded here are self-reviews; no
independent reviewer ran.
