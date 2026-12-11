# Review: Heavy hitters: Misra–Gries and SpaceSaving

Self-review. No independent reviewer ran; everything below is one builder reading their own work cold against the checklists in `.claude/skills/make-topic/SKILL.md` sections 8 and 9, after actually running every check listed, not before.

## Content review, self-review, 2026-12-11

Read, in order: topic 98's `reel.tsx` step titles and `post-notes.md` (to pick up exactly where its handoff leaves off); this topic's `reel.tsx`, `scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`, `prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`; and topic 100's syllabus line ("Count-Min and CountSketch — linear hash-counter sketches; Count-Min's one-sided εN error vs CountSketch's ℓ₂ guarantee; conservative update; linearity enabling turnstile streams and subtraction").

1. **Flow.** Step 1's hook assumes the reader already knows "a stream" and "a bit of memory" — both covered by topic 98, which this topic's bridge quotes verbatim, and by this topic's own pre-notes. No prerequisite sits later in the syllabus than this topic. Severity: none (checked, no finding).
2. **Pre-notes.** All six terms (candidate, deterministic, amortized cost, binary heap, isomorphic, mergeable summary) are assumed by the reel but not themselves taught by it — none duplicates something the reel explains from scratch (the reel teaches Misra-Gries, SpaceSaving, their bounds, and the merge rule; it does not stop to define "deterministic" or "isomorphic"). Severity: none.
3. **Gap hunt.** Checked every syllabus clause against `coverage.json`: both clauses ("deterministic counter-based summaries with εn error" and "mergeable summaries... for distributed aggregation") map to real step titles, not placeholders. The one thing CHAPTER.md gets informally wrong — the merge algorithm's description — is corrected in `OUTLINE.md`'s "Changes from the chapter plan" section and built correctly in `examples.py`/`reel.tsx`/`scenes.tsx` (verified by actually running the merge on a hand-built example that exercises the general prune branch, not just the inputs that happen to skip it). Severity: none remaining (this was the one real finding, already fixed before this review pass).
4. **Expert reader.** Theorem 2 (SpaceSaving "always over-estimates") is stated throughout with its correct scope — monitored counters only — in the reel's step 5 title, its narration, `post-notes.md`'s outcomes, and `FACT-CHECK.md`'s red-team item 0. This was a real imprecision in the first draft, caught by actually running `examples.py`'s assertions and failing on an evicted item with no counter; it's now fixed everywhere the claim appears, not just in one place. Severity: none remaining.
5. **Engagement.** Step 1 hooks on a concrete, falsifiable number ("off by up to 1,000") rather than an abstract promise. Three predicts (steps 1, 5, 8), matching the engagement-arc plan. A genuinely surprising number (step 3: 909 worst-case vs 823 measured). Five takeaways (steps 2, 4, 6, 7, 9). The recap (step 9) states explicitly what's still missing (no hashing, no decrements) as the reason the next topic exists, rather than just summarizing what was covered.
6. **Narration teaches.** `node scripts/narration-teaches.mjs` (run below) shows 0–1% description-overlap on every step; spot-checked steps 2, 5 and 8 by reading the narration against the caption side by side — each adds the "why" (why the decrement-all rule makes the bound provable, why the asymmetry is easy to get backwards, why summing-then-pruning beats a naive "keep the biggest") rather than restating what's on screen.

No open findings.

## Checks actually run, 2026-12-11

- `python3 -I examples.py` from this folder: all assertions pass, including the three numbers pinned against this seed (909, 823; 1000, 918, 884) and the dedicated small example that exercises the merge's general prune branch (7 combined candidates pruned to 3). Output: "All heavy-hitters-misra-gries examples verified."
- `node scripts/sources.mjs check .`: "sources: 19 quote(s) found word for word, 0 problem(s)."
- `npx tsc --noEmit` (from `site/`): no errors for this topic's `scenes.tsx` or `reel.tsx`, after fixing two real type errors (the `Bar` component takes `o`, not `opacity` — caught immediately, before any commit).
- `node scripts/narration-teaches.mjs <this folder>`: all 9 steps at 0–1% overlap, no flags.
- `npm run build` (from `site/`): 556 pages built, no coverage errors, after the `coverage.json` full build (no `{"out": "to map once reel.tsx exists"}` placeholders left).
- `node scripts/check-all.mjs --only reels --topic data-structures-and-algorithms/m2-algorithms/ch30-streaming-sketching-algorithms/heavy-hitters-misra-gries`: first run failed on two real phone-viewport layout bugs (below); after the fixes, re-run passed: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes." The same invocation's separate `test:editor` sub-check fails with "a save did not open a new GitHub issue" — the pre-existing, environment-only sandbox limitation already on record from earlier sessions (GitHub issue creation is blocked in this cloud sandbox), unrelated to this topic.

## Looks review, self-review, 2026-12-11

Opened the Playwright test's own failure output (there is no separate screenshot directory populated for a passing run in this environment, so the looks review here is the test's own measured failures, fixed, then re-verified) and judged the two real findings against `DESIGN.md`'s looks-review checks:

1. **Step 5 (`OverVsUnderEstimate`), phone viewport:** the "SpaceSaving" row title at (200, 150) overlapped the "truth" label at (180, 165) — too close in both x and y once the canvas scales down for a narrow viewport. Fixed by moving the title to (280, 135), clear of both the truth label and the truth circle. Re-run confirmed no overlap on phone or desktop.
2. **Step 8 (`MergeSumPrune`), phone viewport:** the "threshold" label was set at font size 11, rendering at 8px tall on phone — under the 9px minimum. Fixed by bumping it to font size 13, matching every other small label in this topic's scenes. Re-run confirmed it now measures above the minimum.

Both fixes verified by re-running the full reel smoke test (desktop and phone) after the change, not assumed from the fix alone: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes."

Recorded in `coverage.json` → `gapReview: { "date": "2026-12-11", "by": "self-review", "open": [] }`.
