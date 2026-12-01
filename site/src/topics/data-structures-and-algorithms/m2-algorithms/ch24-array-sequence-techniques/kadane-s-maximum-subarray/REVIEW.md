# Review — dsa.kadane-s-maximum-subarray

No independent reviewer ran. Both passes below are self-review, done by re-reading the committed
files cold against the checklists in `.claude/skills/make-topic/SKILL.md` and `QUALITY.md`, not
from memory of writing them.

## Content review, self-review, 2026-12-01

Read cold, in order: `dsa.prefix-sums-difference-arrays`'s reel step titles and post-notes
(previous topic), this topic's `reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`,
`pre-notes.md`, `prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`,
`FACT-CHECK.md`, and `dsa.cyclic-sort-place-index`'s syllabus line and `CHAPTER.md` entry (next
topic).

1. **Flow.** Topic 84's handoff ("a prefix sum answers a range query; the next topic asks a harder
   question about a range: not its sum, but the best sum any subarray inside it can reach") lands
   exactly on step 1's hook (the naive check-every-subarray cost) and this topic's bridge text,
   copied verbatim. Topic 86 uses `in-place-partition` (topic 81, live) and nothing this topic
   introduces, so there's no forward dependency to check; this topic's own `uses` — `dp-state-
   transition` (Chapter 22, live) and `prefix-sum-1d` (topic 84) — are both already built before
   this topic in syllabus order. No finding.
2. **Pre-notes.** All four terms (subarray vs. subsequence, DP state/transition, prefix sum,
   associative merge) are genuine prerequisites the reel assumes rather than teaches; none
   duplicates something this reel defines on screen itself. No finding.
3. **Gap hunt.** Checked against the syllabus line's three clauses (the DP view; circular and 2D
   variants; the segment-tree generalization) and the expert list in `coverage.json`: all three
   appear as dedicated steps or a declared-not-rebuilt step, and every expert item maps to a step,
   a post-notes heading, or an explicit out-of-scope pointer (the length-constrained variant). No
   finding.
4. **Expert reader.** The restart argument in post-notes (`## Into the internals`) states the
   inequality `S + X < X` for `S < 0` precisely, not just by example; the segment-tree node's four
   fields are derived explicitly from the already-live topic's own stated generalization to other
   associative merge operations, flagged as a derived claim rather than presented as directly
   sourced. No finding.
5. **Engagement.** Step 1 hooks on the naive re-summing cost; predicts at steps 2 and 5 (DP state
   minimality, circular reduction) both land within the first half of a nine-step topic; takeaways
   at steps 4, 6, 7 (three, at the floor); recap at step 9 pulls all four variants together and
   hands off to topic 86. No finding.
6. **Narration teaches.** `node scripts/narration-teaches.mjs <folder>` shows zero to twelve
   percent description overlap on every step and no line over thirty-five words, comfortably under
   the fifty-word build limit. Spot-read against the professor persona: every step's narration
   explains the why (why one stored value suffices, why a negative run can be dropped, why the
   wrapped case reduces to a minimum, why a segment tree node needs four fields) rather than
   reading the on-screen caption. No finding.

No corrections needed this pass.

## Checks and looks review, self-review, 2026-12-01

`npm run build` (from `site/`) passed clean on the first run (587 pages, no errors). The reel smoke
test initially **failed** with two real layout bugs, both from the same bug classes already seen on
this chapter's earlier topics:

1. Phone: swipe from the caption on step 3 (`KadaneTrace`) went to step 3 instead of advancing —
   the reel-level-`takeaway`-squeezes-the-phone-Visual-pane bug (hit on `dsa.sliding-windows` and
   again on `dsa.prefix-sums-difference-arrays`). Fixed by removing step 3's reel-level `takeaway`
   (its content — keep only the best subarray ending here, extend or restart, whichever wins — was
   already fully shown in-SVG via the running-best trace and the final-answer line), not by
   rewording or relocating it.
2. Phone: step 9 (`Recap`)'s closing caption ran outside the drawing — too wide for the six-
   hundred-unit viewBox at its font size, the same class of bug hit on `dsa.prefix-sums-difference-
   arrays`'s own recap step. Shortened from "one running choice, four jobs — next: a very different
   assumption" to "one running choice, four jobs — next: a new assumption," matched in length to
   the previous topic's own recap caption that was already confirmed to fit.

A separate, unrelated build failure was also caught and fixed before the reel test could even run:
the file-header comment in `reel.tsx` listed the traced arrays with tight comma formatting (for
example `[2,3,-8,7,-1,2,3]`), which the build's digit-pinning check parses as single multi-digit
tokens (`2,3,` read as the number 23) rather than as separate numbers — a genuine parsing gotcha,
not a real missing-verification issue, since every individual number was already asserted in
`examples.py`. Fixed by adding a space after each comma, matching the safe convention already used
in the earlier ch24 topics' own header comments.

Rebuilt and re-ran `node scripts/check-all.mjs --only reels --topic
data-structures-and-algorithms/m2-algorithms/ch24-array-sequence-techniques/kadane-s-maximum-
subarray`: reel smoke test passed clean at both desktop and phone sizes. The run's only remaining
failure was `test:editor`, the pre-existing sandbox-only popup-handling limitation unrelated to any
topic's own content.

Looks review: opened every step's screenshot in `site/test-results/` for this topic, desktop and
phone, against `DESIGN.md`'s looks-review checks, with particular attention to the two fixed steps
(3 and 9) and to step 4 and step 7 (the topic's two surviving takeaway steps, to confirm their
phone layout isn't squeezed the way step 3's was). All render cleanly: the Kadane trace, the
restart-argument comparison, the circular reduction's two side-by-side traces, the two-dimensional
matrix with its highlighted row range and column-sum collapse, and the segment-tree node schematic
all land on a final frame that teaches, with no clipped, overlapping, or sub-nine-pixel text found
on any step, desktop or phone. No further findings.
