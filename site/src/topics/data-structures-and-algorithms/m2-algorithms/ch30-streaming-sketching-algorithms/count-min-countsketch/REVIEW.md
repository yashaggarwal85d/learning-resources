# Review: Count-Min and CountSketch

Self-review. No independent reviewer ran; everything below is one builder reading their own work cold against the checklists in `.claude/skills/make-topic/SKILL.md` sections 8 and 9, after actually running every check listed, not before.

## Content review, self-review, 2026-12-11

Read, in order: topic 99's `reel.tsx` step titles and `post-notes.md` (to pick up exactly where its handoff leaves off); this topic's `reel.tsx`, `scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`, `prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`; and topic 101's syllabus line ("From Flajolet–Martin to HyperLogLog — probabilistic counting via leading zeros, LogLog, HyperLogLog's harmonic mean...").

1. **Flow.** Step 1's hook assumes "a stream," "a bit of memory" and "hashing" — all covered by topics 98 and 99, quoted verbatim in this topic's bridge. No prerequisite sits later in the syllabus. Severity: none.
2. **Pre-notes.** All four terms (multiset, union bound, Markov's inequality, pairwise-independent hash family) are assumed, not re-taught by the reel — the reel teaches the structures and their proofs, not these supporting vocabulary items. Severity: none.
3. **Gap hunt.** All five syllabus clauses map to real step titles in `coverage.json`, not placeholders. The one connection this topic states that neither source states directly — "linearity enables turnstile support, which topic 99's identity-indexed structures cannot do" — is flagged honestly in `FACT-CHECK.md` (claim 7) and `coverage.json`'s expert list as the builder's own, checked directly against both topics' own update rules rather than asserted on authority. Severity: none remaining.
4. **Expert reader.** CountSketch's guarantee is stated throughout as two-sided and tied to a variance/ℓ₂ quantity, never conflated with Count-Min's one-sided ℓ₁ bound — checked specifically because an earlier draft risk (caught before any file was written, not after) would have been to describe CountSketch as "just a more accurate Count-Min," which the sources do not support (it is a different kind of guarantee, and on the measured stream in `examples.py` it is in fact *less* accurate here — reported honestly in `post-notes.md`'s lab section rather than smoothed over).
5. **Engagement.** Step 1 hooks on a concrete, falsifiable predict (can it ever under-count?). Three predicts (steps 1, 5, 7), matching the planned arc. A genuinely surprising number (step 4: 200 worst-case vs 88 measured). Five takeaways (steps 2, 4, 6, 8, 9). The recap (step 9) names the next question as a different kind of question, not a harder version of this one, which is itself the real content of the handoff.
6. **Narration teaches.** `node scripts/narration-teaches.mjs` (run below) shows 0–3% description-overlap on every step; spot-checked steps 3, 5 and 7 by reading the narration against the caption — each builds the "why" (why a collision can only raise a cell, why linearity makes a decrement safe, why a single bad row corrupts a mean but not a median) rather than restating the picture.

No open findings.

## Checks actually run, 2026-12-11

- `python3 -I examples.py` from this folder: all assertions pass, including the exact numbers pinned against this seed (200, 88; 50; the turnstile example's 3 → 8 → 3). Output: "All count-min-countsketch examples verified." A real bug was found and fixed mid-build: Python's built-in `hash()` for strings is randomized per process (not fixed by `PYTHONHASHSEED` by default), which made the hash-table cell assignment itself non-deterministic between runs of the exact same script — replaced with a stable sha256-based hash so the pinned numbers are reproducible.
- `node scripts/sources.mjs check .`: "sources: 17 quote(s) found word for word, 0 problem(s)."
- `npx tsc --noEmit` (from `site/`): no errors for this topic's `scenes.tsx`, `reel.tsx` or the registry entry.
- `node scripts/narration-teaches.mjs <this folder>`: all 9 steps at 0–3% overlap, no flags.
- `npm run build` (from `site/`): 556 pages built, no coverage errors, after fixing a real gap — the build's number-provenance check requires every number shown in `reel.tsx` to be a literal in `examples.py`, not merely a runtime-computed value; pinned 88 and 50 as explicit asserted literals.
- `node scripts/check-all.mjs --only reels --topic data-structures-and-algorithms/m2-algorithms/ch30-streaming-sketching-algorithms/count-min-countsketch`: first run failed on four real layout bugs (below); after the fixes, re-run passed: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes." The same invocation's `test:editor` sub-check fails with "a save did not open a new GitHub issue" — the pre-existing, environment-only sandbox limitation already on record from earlier sessions, unrelated to this topic.

## Looks review, self-review, 2026-12-11

Judged the Playwright test's own four measured failures against `DESIGN.md`'s looks-review checks, fixed each, then re-verified by re-running the full test rather than assuming the fix worked:

1. **Step 1 (`CountMinHook`), desktop:** the caption "a stream of a million URLs, a few kilobytes of counters" ran outside the drawing at font size 13, centred. Fixed by shortening it to "a million URLs, a few kilobytes" — the same point, fewer words.
2. **Step 2 (`GridUpdate`), desktop and phone:** the third row's "+1" label (at y=216) overlapped the bottom caption "one item, three rows, three cells -- no eviction" (at y=230) — only 14px apart. Fixed by moving the caption down to y=280, within the canvas's available height.
3. **Step 3 (`MinNeverUnder`), phone:** the caption "the smallest reading is still at least the truth" ran outside the drawing on the narrower phone viewport. Fixed by shortening it to "the smallest is still at least true."

Re-run confirmed all three fixes, on both viewports: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes."

Recorded in `coverage.json` → `gapReview: { "date": "2026-12-11", "by": "self-review", "open": [] }`.
