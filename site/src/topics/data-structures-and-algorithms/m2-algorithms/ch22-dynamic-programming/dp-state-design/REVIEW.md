# Review: dsa.dp-state-design

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.huffman-coding`)'s reel step titles and handoff, then this topic's
files in order (`reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`), then the
next topic's syllabus line (ch22 topic 75, knapsack and coin change).

1. **Flow.** No finding. `uses` (`recurrence-relations`, `recursion-tree`, `big-o-theta-omega`)
   are each introduced by an earlier live topic (checked against their own `introduces` in
   `registry.ts`, not assumed from memory). `bridge` is `dsa.huffman-coding`'s own handoff word for
   word. `handoff` matches `CHAPTER.md`'s entry for this topic in substance (both name knapsack as
   the very next topic and both point at the chapter's own counter-example — a knapsack instance
   where the best-ratio item is not part of any optimal answer).
2. **Pre-notes.** Four terms (recursion/call stack, array indexed by position, Big-O, exponential-
   vs-polynomial growth), each genuinely assumed and not taught by this reel, each with a "where
   you meet it" clause, none a link, under the word limit.
3. **Gap hunt.** All 5 syllabus clauses are mapped in `coverage.json` to one or two steps each; no
   clause is left uncovered. Both fetched sources' (Erickson CS473, MIT 6.006 L19) contents are
   mapped item by item; the one `out` item (Erickson's rod-cutting running example, since this
   topic uses house-robber instead — see `OUTLINE.md` → "Changes from the chapter plan") carries a
   stated reason. The 11-item expert list, written before planning per the skill's rule, is fully
   mapped to a step or a post-notes heading; nothing on it is orphaned.
4. **Expert reader.** No finding beyond the one numeric error already caught and fixed in
   `examples.py`/`FACT-CHECK.md` during the research and fact-check stages (an initially-assumed
   wrong optimal value of 23 was replaced with the actually-computed 30, re-verified cold in this
   pass by re-running `python3 examples.py`, which still prints "naive recursion: 67 calls for n=8
   houses (answer 30) ... All assertions passed").
5. **Engagement.** Hook on step 1 (the real 67-calls-for-8-houses blowup, naming that the
   67th call could have been free); a prediction within the first four steps (step 2: does caching
   collapse the tree to one pass over 8 states — yes, with three plausible-but-wrong distractors
   about branching factor, staleness, and partial help); a second prediction later (step 7: can the
   rolled two-cell version still reconstruct which houses were chosen — no, with distractors about
   sortedness and the total itself going missing); a surprising number (67 calls against only 8
   distinct subproblems); two takeaways (step 4's four-decisions summary, step 5's memo-vs-tab
   trade-off, step 6's rolling-window summary — three in total, each under 20 words); a recap (step
   9) that restates the four-decision discipline and previews the next topic's 2D table.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no line in
   `narration.json` reads `reel.tsx`'s own `body` caption verbatim. Each step's narration adds the
   "why" beyond the picture — e.g. step 3 names overlapping subproblems and optimal substructure by
   those terms, which the on-screen caption never does; step 5 states the top-down/bottom-up
   trade-off in the narrator's own words, not the caption's "no call stack" phrasing.

No other findings.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step 01-09 and both predict
question frames, `-02-q`/`-07-q`) against `DESIGN.md` → "The looks review checks." Found and fixed
four real problems, all caught from the automated reel test and confirmed by reading the actual
rendered pixels, not just the pass/fail line.

1. **Finding (fixed): every `Box` label wider than its box, clipped by the box's own border.**
   `NaiveBlowup`'s recursion-tree nodes ("best(5)", "best(7)", etc.) and `StateTransition`'s
   "best(i-2)"/"best(i-1)" boxes were all drawn at a fixed `BOX_W = 54`, narrower than the label
   text at its font size — the first and last characters of every multi-digit/multi-character
   label sat behind the rounded rect's stroke instead of inside it (confirmed by cropping and
   zooming the raw screenshot pixels: "best(5)" rendered as a 'b' bleeding into the left border and
   a ')' bleeding into the right one). Fix: added a `boxWidth(label, s)` helper that sizes each
   box to its own label and font size (never narrower than the old fixed `BOX_W`), used it in both
   `Box` and a rewritten `boxEdge` (which now takes each box's real half-width so a connecting line
   still exits cleanly past a wider box, computed as a correct ray/rectangle exit distance rather
   than the previous ad hoc pull-back). Re-cropped the re-rendered screenshot: every label now sits
   fully inside its box at both screen sizes.
2. **Finding (fixed): three long captions ran outside the drawing on phone** (the reel smoke
   test's own output: `PredictMemoize` step 2, `MemoVsTab` step 5, `Recap` step 9's preview
   caption). Fix: split each into two shorter `<T>` lines instead of one long line.
3. **Finding (fixed): `Reconstruction`'s repeated "skipped" labels ran into each other** at phone
   width (adjacent cells 65 units apart, each label word too wide for the gap). Fix: shortened the
   non-taken label to a single "·", keeping "taken" only for the houses actually chosen — matching
   the dot convention already used elsewhere in this same reel for "not yet filled."
4. **Finding (fixed): `Recap`'s two-column row layout overlapped at phone width** (`evaluation
   order` colliding with its own value text `what keeps it all already true`), and separately a
   phone-only swipe-from-caption failure was traced to `StateTransition`'s `takeaway` squeezing the
   phone Visual pane's flexbox layout (the project's own accumulated gotcha for this exact failure
   mode). Fix: restructured `Recap`'s rows to stack each key above its value (vertically, not
   side by side) with more row spacing, shortened the longest value text, and moved
   `StateTransition`'s takeaway to the next step (`FillTable`), which has no takeaway of its own
   and isn't on the step the swipe test flagged.

All four fixes were confirmed by re-running `node scripts/check-all.mjs --skip narration --only
reels --topic dp-state-design` after each round of changes, ending with "Reel smoke test passed: 1
live reel(s) at desktop and phone sizes," and by re-opening the resulting screenshots (both sizes,
every step) to confirm the fix visually rather than trusting the pass/fail line alone.

**No other finding.** Every other step's final frame teaches on its own (the eight-house bar
chart with the blown-up call tree, the memoize predict question, the state/transition/base-case
diagram, the left-to-right table fill with its rejected-option line, the top-down-vs-bottom-up
side-by-side, the sliding two-cell window, the reconstruction predict question, the full traceback,
the four-decision recap) without the caption; nothing else is crowded, clipped, or runs under the
9px floor at either screen size; colour is used only where it means something (`caramel` for the
transition being read, `cinnamon` for the rejected option, `cherryText` for a dropped/rolled-away
cell); the caption matches the picture on every step checked. One pre-existing artifact was noticed
but is not a finding against this topic: step 1's eyebrow text on phone screen width renders with
the same visual glitch after the step number documented in `dsa.huffman-coding`'s own
`REVIEW.md` — a shared `ReelPlayer`-layout quirk, not something introduced here.

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
