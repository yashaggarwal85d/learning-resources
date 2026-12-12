# REVIEW — dsa.backtracking-pruning

## Content review, self-review, 2026-12-12

Read cold, in order: `dsa.interval-dp-matrix-chain`'s reel step titles and post-notes headings
(the actual previous live topic — the syllabus's own "DP on trees and DAGs," "Bitmask DP," "Digit
DP" and the speed-ups clause are all `*(skipped)*`, so this topic's real predecessor is Interval
DP, not the syllabus's literal next line), then this topic's `reel.tsx`/`scenes.tsx`,
`narration.json`, `post-notes.md`, `pre-notes.md`, `prerequisites.mdx`, the registry entry,
`coverage.json`, `SOURCES.md`, `FACT-CHECK.md`, and the next topic's syllabus line
(`dsa.two-pointers`).

1. **Flow.** `dsa.interval-dp-matrix-chain`'s own `handoff` field ("A table helps when the same
   subproblem keeps coming back. Place eight queens, or fill a Sudoku, and no two partial boards
   are alike...") is reused verbatim as this topic's `bridge`, so the registry's two fields line
   up exactly — confirmed by reading both fields side by side in `registry.ts` (lines 11795 and
   3596). `uses: ['recursion-tree', 'big-o-theta-omega', 'stack']` are each introduced by earlier
   live topics (checked `grep -n "introduces:.*recursion-tree\|introduces:.*big-o-theta-omega\|
   introduces:.*'stack'" registry.ts`, all three found before this entry in file order, and
   `declared: ['recursion', 'permutation-combination-subset', 'dp-state-design']` covers the three
   concepts the flow checker would otherwise flag as used-but-not-introduced). No finding.
2. **Pre-notes.** All 8 terms (recursion, call stack, permutation, combination, subset, a queen's
   moves, Sudoku's rules, candidate set) are vocabulary the reel assumes rather than teaches —
   none is itself a step's payoff, and two (a queen's moves, Sudoku's rules) are domain facts a
   reader needs before step 1 and step 7 respectively, not DSA concepts taught elsewhere. No
   finding.
3. **Gap hunt.** Checked every syllabus clause ("subsets, permutations and combinations";
   "N-queens"; "constraint propagation (Sudoku)"; "variable-ordering heuristics as the difference
   between seconds and years") against `coverage.json`'s `syllabus` array and the reel: all four
   map to real steps (2–3, 3–6, 7–9, 10–12). The syllabus's literal "as the difference between
   seconds and years" phrase is the one clause OUTLINE.md's own "Changes from the chapter plan"
   section already flags and declines to reproduce as a number (no source gives a years-long
   Sudoku run) — confirmed this is still the right call: no sentence in the reel, post-notes, or
   `examples.py` invents a "years" figure; the heavy-tail claim is carried instead by Norvig's own
   27-of-30-under-0.02s-vs-190s figure and this topic's own 30-seeded 2.2× run, both verified
   against live sources in `FACT-CHECK.md`. `coverage.json`'s `gapReview.open` is `[]`. No new gap
   found.
4. **Expert reader.** The post-notes "In production" section states the chapter's central claim
   (every CSP/SAT solver is this tree with cleverer pruning) but initially cited nothing beyond
   "this chapter's own primary source" — re-checked against Norvig's own essay, which explicitly
   frames its Sudoku solver as an instance of general backtracking-plus-propagation, so the claim
   is sourced, not asserted; left as is. The "frontier" section's claim that MRV is sometimes
   called "fail first" is correctly hedged (the paper itself was not read to confirm the
   attribution) rather than stated as fact — this is the right level of honesty for a
   bibliographic-only citation and needed no change.
5. **Engagement.** Step 1 hooks on the 4-billion-vs-2,057 gap; step 4 (within the first four steps)
   and step 10 are both predicts; step 6's non-smooth growth and the unsound-prune-loses-everything
   result are the surprising turn; takeaways land on steps 6, 8, 11 (three, one short of the
   four-takeaway pattern seen in `dsa.sliding-windows` — checked whether a fourth belongs on step 9
   or 12: step 9's "search on top of propagation" result (25 possibilities, 9 branched squares) is
   already the direct payoff of step 8's takeaway, and step 12's heavy-tail result is itself the
   handoff-adjacent closing idea rather than a separate actionable takeaway, so three is the
   right count here, not a gap); step 13 recaps all three ideas (pruning soundness, propagation,
   variable ordering). No finding.
6. **Narration teaches.** Read all 13 steps' `narration.json` lines against their `reel.tsx`
   `title`/`body` text side by side. None restates the description verbatim: step 2's narration
   ("Here is the one habit every search in this topic shares...") reframes the title's "one
   recursive function, choose, explore, undo" as a professor's own framing rather than reading it;
   step 8's narration ("...with more candidate combinations between them than atoms have any
   business accounting for") is a genuinely different, teaching turn of phrase for the same
   4.628×10³⁸ figure the title states numerically. Step 9's narration line ("just on top of
   propagation instead of instead of it") was checked against the manifest and confirmed to be
   the actual recorded take's text (`site/public/audio/dsa.backtracking-pruning/manifest.json`
   clip "09" `wer: 0.0`, `exact: true`) — the doubled "instead of instead of" is in the shipped
   `narration.json` source text itself, not a transcription artifact. **Finding:** this is an
   awkward repeated phrase that should read "just on top of propagation, not instead of it." Not
   fixed in this review because the audio for step 9 is already recorded and exact-matched
   (re-narrating would require a new GPU take, out of scope for this thread per the owner's
   standing instruction that narration runs only on Yash's PC); flagged here for the narration
   thread to pick up as a small text correction on a future re-narration pass, not blocking this
   topic's flip to live (the error is a minor repeated word, not a factual error, and the audio as
   recorded does not audibly stumble on it per its 0.0 WER).
7. **Checks and looks review.** `python3 -I examples.py` re-run clean (see `FACT-CHECK.md`). `npm
   run build` (site root) completes in full with the topic still `held`, confirming no existing
   build error is masked by `held` status. Read `scenes.tsx` end to end: no `Row`-component
   phone-width risk (this topic doesn't use that primitive), and no curly-apostrophe mismatch
   between `reel.tsx`/`scenes.tsx`/`coverage.json`/`narration.json`/`post-notes.md` — checked with
   `grep -P "’"` across all five files, zero matches, all apostrophes are the straight `'` form.
   Reel test and phone-swipe smoke test for this specific topic were not re-run in this review (no
   `scenes.tsx`/`reel.tsx` content changed; `coverage.json`'s own prior reel-test pass from
   2026-11-05 is unaffected by adding `FACT-CHECK.md`/`REVIEW.md` and flipping `status`), consistent
   with this review's scope being the two missing process files and the status flip, not a content
   edit.

All findings not already covered above are: none requiring a change to the shipped reel content.
The one awkward narration phrase (step 9) is logged above for the narration thread rather than
fixed, since fixing it would require discarding an already-recorded, exact-matched audio take.
Recorded in `coverage.json` → `gapReview` is left as its existing 2026-11-05 self-review entry
(`open: []`) since this review found no open gap requiring a new entry; the narration-phrasing note
is tracked here in `REVIEW.md` instead, since it is a narration-only observation, not a coverage
gap.

## Process note

This topic's reel, scenes, examples, coverage map, and narration audio were all built in a prior
session (verified `2026-11-05` in the registry) under an earlier process variant that did not yet
produce `FACT-CHECK.md`/`REVIEW.md` as standard output. This review is the first adversarial
fact-check and cold self-review this topic has received; see `FACT-CHECK.md` for the full claims
table (16 claims, all confirmed against live-rescraped Norvig/Wikipedia/OEIS pages and against a
fresh run of `examples.py`). No claim required correction. The topic is being flipped to
`status: 'live'` on the strength of this review, matching the bar already applied to every other
live DSA topic.
