# Review: dsa.diff-algorithms-myers-patience

## Content review, self-review, 2026-11-30

Read the previous topic (`dsa.edit-distance-lcs`)'s reel step titles and `REVIEW.md`, then this
topic's files in order (`reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`, `pre-notes.md`,
`prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`, `FACT-CHECK.md`), then the
next topic's syllabus line (ch22 topic 78, longest increasing subsequence).

1. **Flow.** No finding. `uses` (`dp-state-transition`, `edit-distance-dp`) are each introduced by
   an earlier live topic. `bridge` is topic 76's own handoff word for word. `handoff` matches
   `CHAPTER.md`'s entry for this topic in substance (both name the LIS bridge to next topic).
   `declared` (`longest-increasing-subsequence`) is the real next-topic id.
2. **Pre-notes.** Four terms (DAG, shortest-path problem, greedy algorithm, LCS), each genuinely
   assumed and not re-taught by this reel, each with a "where you meet it" clause, none a link,
   under the word limit (174 words).
3. **Gap hunt.** Both syllabus clauses are mapped in `coverage.json` to real step titles; no clause
   left uncovered. All three fetched sources' contents (Myers 1986, Bram Cohen's patience-diff
   post, git-diff docs) are mapped item by item, with no `out` items needed since every source
   item lands on a real step or post-notes heading. The thirteen-item expert list, written before
   planning per the skill's rule, is fully mapped to a step or post-notes heading.
4. **Expert reader.** No finding beyond the fact-check pass's own five red-team items (all resolved
   in `FACT-CHECK.md`: the forced diagonal-parity argument, the honest scoping of the O(ND)
   advantage claim to avoid overclaiming on the small toy example, the "git diff's default" claim's
   currency, the independent verification of Cohen's curly-brace failure mode via a hand-built
   example rather than taking his prose on faith, and the explicit distinction between Myers' D
   and ordinary substitution-allowed edit distance). Re-verified cold in this pass by re-running
   `python3 examples.py`, which still prints "All assertions passed."
5. **Engagement.** Hook on step 1 (the foo/bar/extra tangle, posed as "every pair looks matched —
   but is every pair right?"); an early prediction (step 2, within the first four steps: the exact
   non-diagonal move count, deliberately distinguished from ordinary edit distance); a second,
   later prediction (step 5: which algorithm `git diff` actually runs by default); five takeaways
   (steps 3, 4, 6, 7, 8 — above the three-minimum); a recap (step 9) that names all four ideas
   (edit graph, Myers' frontier, patience, histogram) and hands off to LIS by name.
6. **Narration teaches.** Checked step by step against the teacher-pass brief: no line in
   `narration.json` reads `reel.tsx`'s own `body` caption verbatim. Each step's narration adds the
   "why" beyond the picture — e.g. step 4 narrates the frontier's *shape* of growth ("last round's
   dot, plus one move, plus everything free after it") rather than just naming the picture; step 7
   narrates why the wrong match isn't a bug in the search ("it followed its own rule perfectly")
   where the caption only shows the crossed connector; step 8 names the LIS connection explicitly
   in spoken language before the takeaway states it.

No other findings.

## Looks review, self-review, 2026-11-30

Opened every screenshot in `test-results/` (desktop and phone, every step 01-09 and both predict
question frames, `-02-q`/`-05-q`) against `DESIGN.md` → "The looks review checks."

1. **No finding on the opening tangle (step 1).** The foo/bar/extra connectors cross visibly by
   the third line drawn, exactly as the storyboard intended, on both desktop and phone.
2. **No finding on the edit graph and frontier scenes (steps 3-4).** The lattice background reads
   faintly but legibly behind the diagonal match edges and the frontier dots; the final dashed
   D-path is clearly distinguishable in `caramel` against the grey frontier dots.
3. **No finding on the patience-motivation scene (step 7).** The wrong brace-to-brace connector in
   `cherryText` and the correct signature-to-signature connector in `caramel` are both legible and
   visually distinct on both screen sizes; this is the single most important visual fact in the
   reel (which match is wrong and why the other is forced correct), and it reads unambiguously at
   a glance, satisfying the house rule that color always carries real information.
4. **No finding, not a defect of this topic: the pre-existing phone step-1 title/body overlap.**
   On phone, step 1's long four-line title is clipped under the start of the body paragraph before
   the user advances past the open animation — the same `ReelPlayer`-layout quirk already
   documented in `dsa.huffman-coding`'s, `dsa.dp-state-design`'s, `dsa.knapsack-coin-change`'s, and
   `dsa.edit-distance-lcs`'s own `REVIEW.md` files, confirmed here by comparing directly against
   `edit-distance-lcs`'s own phone step-1 screenshot, which shows the identical glitch. Not
   introduced by this topic.
5. **No other finding.** Every step's final frame teaches on its own (the tangled connectors with
   the posed question; the predict frame's two labeled strings; the lit edit graph; the frontier
   dots with the traced D-path; the three-algorithm predict frame; the decoded pseudocode with its
   O(ND) caption; the wrong-vs-right brace connectors; the four-step recipe with the LIS anchor
   chain; the four-card recap) without the caption; nothing else is crowded, clipped, or runs under
   the 9px floor at either screen size; colour is used only where it means something (`caramel` for
   the correct/traced thing, `cherryText` for the wrong one). The caption matches the picture on
   every step checked.

Both fixes from the research/build stage (the Hirschberg-page-break quote split in `SOURCES.md`,
and the `naive_lcs_crosses_braces`/`patience_anchors_never_cross_braces` redesign in `examples.py`
after the first brace-crossing example didn't actually trigger the failure) were confirmed by
re-running `node scripts/check-all.mjs --only reels --topic diff-algorithms-myers-patience`, ending
with "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes."

No independent reviewer ran either pass; both are self-reviews, as this project's workflow is a
single session doing every stage.
