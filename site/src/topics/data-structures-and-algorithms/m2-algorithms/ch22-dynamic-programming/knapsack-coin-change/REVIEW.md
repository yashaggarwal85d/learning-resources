# Review: dsa.knapsack-coin-change

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.dp-state-design`)'s reel step titles and handoff, then this topic's
files in order (`reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`), then the
next topic's syllabus line (ch22 topic 76, edit distance and LCS).

1. **Flow.** No finding. `uses` (`dp-state-transition`, `memoization-vs-tabulation`,
   `rolling-array`, `pseudo-polynomial`, `exchange-argument`) are each introduced by an earlier
   live topic (checked against their own `introduces` in `registry.ts`). `bridge` is
   `dsa.dp-state-design`'s own handoff word for word. `handoff` matches `CHAPTER.md`'s entry for
   this topic in substance (both name that the next table leaves one sequence behind and lines up
   two against each other).
2. **Pre-notes.** Four terms (topic 72's counter-example, value density, a two-index table,
   pseudo-polynomial), each genuinely assumed and not re-taught by this reel, each with a "where
   you meet it" clause, none a link, under the word limit (191 words).
3. **Gap hunt.** All 3 syllabus clauses are mapped in `coverage.json` to real step titles; no
   clause left uncovered. Both fetched sources' (cp-algorithms.com, Wikipedia) contents are
   mapped item by item; the one `out` item (a second decision matrix for coin-change
   reconstruction) carries a stated reason — already taught in general in topic 74. The 10-item
   expert list, written before planning per the skill's rule, is fully mapped to a step or a
   post-notes heading.
4. **Expert reader.** No finding beyond the fact-check pass's own four red-team items (all
   resolved in `FACT-CHECK.md`: the direction-flip claim's generality, the loop-order claim's
   verification method, the bounded-knapsack distractor, and the pseudo-polynomial scope).
   Re-verified cold in this pass by re-running `python3 examples.py`, which still prints "All
   assertions passed."
5. **Engagement.** Hook on step 1 (reopening topic 72's own unsolved instance, with 42 appearing
   unexplained); an early prediction (step 2, within the first four steps: does the table actually
   reach 42); a second, later prediction (step 5: does flipping one loop direction change the
   algorithm); a surprising number (one line flipped changes 21 to 24); five takeaways (steps 3,
   4, 6, 7, 8 — above the three-minimum); a recap (step 9) that names all four variants and hands
   off.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no line in
   `narration.json` reads `reel.tsx`'s own `body` caption verbatim. Each step's narration adds the
   "why" beyond the picture — e.g. step 5 explicitly frames the direction flip as "an entirely
   different algorithm," which the on-screen caption only poses as an open question; step 8 names
   the loop-order mechanism ("counting ordered sequences instead of combinations") the caption
   only gestures at.

No other findings.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step 01-09 and both predict
question frames, `-02-q`/`-05-q`) against `DESIGN.md` → "The looks review checks." The automated
reel test caught one real problem on the first run, fixed and re-confirmed by actually reading the
rendered screenshots, not just the pass/fail line.

1. **Finding (fixed): `Recap`'s pseudo-polynomial caption ran outside the drawing on phone.** The
   text was centered at `x=480` — close enough to the 600-unit canvas's right edge that a
   36-character line at that center point extended past the viewBox even at desktop scale, and
   failed outright at phone scale. Fix: recentered both lines to `x=300` (the canvas midpoint) and
   moved them below the four-row list instead of beside it, increasing the drawing's height from
   320 to 360 units to give the relocated preview grid room without colliding with the rows above
   it. Re-rendered and confirmed clean at both screen sizes.
2. **Pre-emptive fix, not test-caught: `CoinChangeTwoWays`'s loop-order caption.** While fixing
   finding 1, noticed this step's caption ("coin outer, amount inner — or it counts sequences, not
   combinations," 70 characters centered at `x=300`) was long enough to risk the same class of
   overflow at phone scale even though the automated test hadn't yet flagged it on this run. Split
   it into two shorter lines before re-testing, rather than waiting for a failure to force the
   same fix later.
3. **No other finding.** Every step's final frame teaches on its own (the three-item hook with
   greedy's thirty and the unexplained forty-two; the two-number state diagram; the full final
   row reaching forty-two with B and C traced back; the rolled code with its direction
   unresolved; the backward-twenty-one-vs-forward-twenty-four side by side, with the reused item
   visibly doubled; the per-item count enumeration locking in at eleven; the minimum-coins/
   number-of-ways/wrong-order three-way comparison; the four-variant recap) without the caption;
   nothing else is crowded, clipped, or runs under the 9px floor at either screen size; colour is
   used only where it means something (`caramel` for the thing being highlighted or the correct
   answer, `cherryText` for the wrong/overcounted result); the caption matches the picture on
   every step checked. One pre-existing artifact was noticed but is not a finding against this
   topic: step 1's eyebrow text on phone screen width renders with the same visual glitch after the
   step number documented in `dsa.huffman-coding`'s own `REVIEW.md` and reconfirmed on
   `dsa.dp-state-design` — a shared `ReelPlayer`-layout quirk, not something introduced here.

Both fixes above were confirmed by re-running `node scripts/check-all.mjs --skip narration --only
reels --topic knapsack-coin-change` after the round of changes, ending with "Reel smoke test
passed: 1 live reel(s) at desktop and phone sizes."

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
