# REVIEW — dsa.sliding-windows

## Content review, self-review, 2026-12-01

Read cold, in order: `dsa.fast-slow-pointers`'s reel step titles and post-notes headings (the
previous topic), then this topic's `reel.tsx`/`scenes.tsx`, `narration.json`, `post-notes.md`,
`pre-notes.md`, `prerequisites.mdx`, the registry entry, `coverage.json`, `SOURCES.md`,
`FACT-CHECK.md`, and the next topic's syllabus line (`dsa.prefix-sums-difference-arrays`).

1. **Flow.** The bridge from `dsa.fast-slow-pointers` is reused verbatim from that topic's own
   `handoff` field, so the reel's opening frame ("the pointers stop moving at a fixed speed
   difference") lines up with what the previous topic actually said last. No prerequisite sits
   later in the syllabus: the monotonic deque (Ch.2, already live) is the only real dependency,
   and it's linked rather than re-taught. No finding.
2. **Pre-notes.** All 5 terms (subarray/substring, window, invariant, amortized cost, monotonic
   deque) are vocabulary the reel assumes rather than teaches — none of them is itself a step's
   payoff. No finding.
3. **Gap hunt.** Checked every syllabus clause, source item, and expert item in `coverage.json`
   against the reel and post-notes; all map to a real step or heading, none left `out` without a
   reason (none needed to be). The one gap worth naming and closing: the first draft of
   `coverage.json` left the "sum is invertible, max isn't" explanation un-sourced (it's not a
   direct quote from either fetched source) — fixed by stating it explicitly in `FACT-CHECK.md`
   as a derived (not quoted) claim, separated from the two primary-source claims it builds on, so
   it isn't mistaken for a cited fact.
4. **Expert reader.** The post-notes "In the lab" section initially only restated the two sources'
   own brute-force complexity figures without naming *why* both baselines degrade the same way
   (throwing away the overlap between consecutive windows) — added that sentence explicitly so an
   expert reader sees the shared root cause, not just two separate O(n²)/O(n·k) facts.
5. **Engagement.** Step 1 hooks on a visibly wasteful recomputation; step 2 (within the first four
   steps) and step 5 are both predicts; step 7's 2n-pointer-movement bound is the surprising
   number (a nested while-inside-for loop that still runs in linear time); takeaways land on
   steps 3, 6, 7, and 8 (four); step 9 recaps all three ideas. No finding.
6. **Narration teaches.** `narration-teaches.mjs` (run as part of `npm run build`) initially
   flagged step 6 for speaking the description's "right expands the window one character at a
   time" almost verbatim — fixed by removing that restated sentence from `narration.json`,
   leaving only the professor's own framing of what to watch. Also fixed in the same build pass:
   step 7's single 63-word line (over the 50-word limit) was split into three shorter lines, and
   the reel-level takeaway on step 7 was trimmed from 21 to 16 words. Re-ran `npm run build`
   after both fixes — clean.

All findings fixed. Recorded in `coverage.json` → `gapReview` (2026-12-01, self-review, `open: []`).

## Checks and looks review, self-review, 2026-12-01

`node scripts/check-all.mjs --skip narration --changed` initially failed `reels`: the phone swipe
test on step 3 went to step 3 instead of advancing, the same known gotcha seen in other topics in
this chapter (a reel-level `takeaway` on that step squeezes the phone Visual pane via flexbox
reflow). Fixed by removing the `takeaway` field from step 3 entirely (its content was already shown
as an in-SVG caption in `FixedWindowTrace`, so nothing was lost). Re-ran the reel test after the fix
for just this topic and it passed cleanly at both sizes.

Looks review: opened every screenshot in `site/test-results/` for both desktop and phone sizes
(all 9 steps, plus the 2 predict-question frames). Checked specifically for the bug class found in
`dsa.fast-slow-pointers` (a caption or label visually hidden behind a shape even when the automated
text-overlap checker doesn't flag it) — none found here. The two overlapping window-span brackets
on step 4 render correctly as an intentional comparison (valid "ece" window vs. invalid "eceb"
window, both visible at once in different colors) and stay legible. Pointer labels ("left"/"right")
have clear separation from the boxes they mark on every step that uses them. The pointer-movement
plot (step 7) and the window-maximum two-row layout (step 8) both read clearly at phone width. No
findings.
