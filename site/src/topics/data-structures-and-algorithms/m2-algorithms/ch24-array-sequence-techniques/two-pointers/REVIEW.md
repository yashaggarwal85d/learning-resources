# Review: dsa.two-pointers

## Content review, self-review, 2026-12-01

Read cold against the previous topic's reel/handoff (`dsa.backtracking-pruning`), this topic's own
files in order (reel, scenes, coverage.json, FACT-CHECK.md, pre-notes, post-notes, prerequisites,
registry entry), and the next topic's syllabus line (`dsa.fast-slow-pointers`).

1. **Flow.** The bridge is topic 80's own `handoff` field, copied verbatim, and step 1's hook
   ("arrays where the obvious program tries every pair") lands exactly on it before any pointer
   appears. `dynamic-array-doubling` and `big-o-theta-omega` are both already live (Chapter 1/2)
   before this topic uses them. No forward dependency found.
2. **Pre-notes.** All four terms (sorted array, in-place, O(1) extra space, invariant) are assumed
   by the reel, not redefined inside a step. No issue found.
3. **Gap hunt.** All four syllabus clauses ("opposite-end scans... pair sums", "container
   problems", "same-direction partitioning and in-place deduplication", "the invariant each
   pointer maintains") map to reel steps in `coverage.json`, confirmed by the build's own coverage
   check passing. All four sources' item lists are each mapped to a step or a `deep` heading. The
   two forward declarations (fast/slow pointers, sliding windows) point at the real syllabus titles
   of topics 82 and 83, each with a quote from their own syllabus line proving the pointer is real.
   No gap found.
4. **Expert reader.** Checked that the two correctness proofs (opposite-ends target-sum vs.
   opposite-ends maximum) are presented as genuinely different arguments, not "the same proof
   reused" — both `OUTLINE.md`'s claims list and the post-notes "Internals" section state this
   explicitly, matching FACT-CHECK.md finding 1. The BST-style overreach risk from the previous
   topic doesn't recur here: step 8's 3Sum claim is scoped to "fixing one index and two-pointering
   the rest," not to a general k-sum complexity claim, matching FACT-CHECK.md finding 6. No issue
   found.
5. **Engagement.** Step 1 hooks with the naive nested-loop count (10 comparisons) made concrete
   before any pointer appears, then struck through once the two markers land. Two predict questions
   (steps 2 and 5), each matched to a real misconception (moving the "smaller-looking" pointer;
   moving the taller container wall because it looks like the bigger number). Four takeaways
   (steps 3, 4, 6, 8) — one fewer than `OUTLINE.md`'s original storyboard sketched (which folded
   step 7's point into step 6's takeaway rather than stating it twice), still above the plan's
   three-takeaway floor. The recap (step 9) names all three invariant shapes plus the nesting
   generalization, and hands off by naming the next topic's real subject (fixed-ratio to
   variable-speed pointers). No issue found.
6. **Narration teaches.** Spot-checked step 3 and step 8, the two steps with the densest mechanism:
   step 3's narration states the elimination argument ("that doesn't just rule out the one pair you
   just checked... it rules out every pair the right marker could still have formed") rather than
   reading the step's body text; step 8 frames the 3Sum generalization as "the same idea, used
   twice" before describing the mechanism, rather than just reading the takeaway. No issue found.

No corrections required. `coverage.json` → `gapReview` recorded (self-review, 2026-12-01,
`open: []`).

## Checks and looks review, self-review, 2026-12-01

`python3 examples.py`, `npm run build` (coverage and topic-file checks), and `PREVIEW_HELD=1 node
tests/reels.mjs <preview-url> two-pointers` (run directly against a manually started preview
server with `PREVIEW_HELD=1` so the held topic's page exists to test, per project precedent for
avoiding this sandbox's unrelated `test:editor` hang): build, coverage, topic-file checks, and the
reel smoke test (desktop and phone) all pass.

Findings, fixed before this pass was clean:
1. **Coverage check, round 1**: `coverage.json` was missing the required top-level `"topic"` key,
   referenced a reel step title that didn't byte-match `reel.tsx` (an earlier draft phrase, not the
   shipped title), referenced the two forward-declared topics by their topic id
   (`dsa.fast-slow-pointers`) instead of their syllabus title (`Fast and slow pointers`), and had
   only 8 expert items against the required minimum of 10. Fixed: added `"topic"`, corrected the
   step-title string to match `reel.tsx` exactly, switched the two `topic` references to the real
   syllabus titles with a quoted phrase from each one's own syllabus line, and added two more
   expert items (the brute-force baseline complexity and why dedup specifically needs sortedness).
2. **Topic-file check**: `reel.tsx`'s own top comment wrote several arrays as comma-joined digit
   lists with no space after each comma (e.g. `[1,8,6,2,5,4,8,3,7]`), which the digit checker reads
   as one giant concatenated number with no matching literal in `examples.py`. Fixed by adding a
   space after every comma in those lists.
3. **Reel smoke test, round 1** (desktop + phone): step 5's `i`/`j` pointer labels overlapped the
   `height[i] = 2, height[j] = 8` caption beneath them (12px gap between a bottom-anchored pointer
   label and a wrapped caption — ~34px is needed once accounting for triangle, label, and the
   caption's own height); step 7's table header (`read`/`write`/`action`) sat only 12px above its
   first data row; step 9's recap cards used labels 35-45 characters long, which `boxWidth`'s
   per-character estimate underestimates for long strings, so two cards' rendered text ran past
   their box edges into the neighboring card's text; step 1's and step 6's `L`/`R`/`write` pointer
   labels measured exactly 9.0px tall on phone (the 9px floor), one unit short with the shared
   `Pointer` helper's `s={11}` font. Root cause common to all four: this topic's shared `Pointer`
   helper and several captions were sized for desktop's looser scaling, not phone's. Fixed by
   bumping `Pointer`'s label font from 11 to 13 (matching the project's "13 is the real floor, not
   11 or 12" convention), widening the vertical gap between pointer labels and the captions below
   them in `ContainerWithWater`, `PredictContainerMove`, `SameDirectionPartition`, and
   `Reconstruction` (and raising each affected `Svg h` to fit), and shortening every recap card
   label to under 25 characters.
4. **Reel smoke test, round 2** (after the first fix pass): step 5's phone caption
   ("to possibly find a bigger container?") still ran outside the drawing as a separate line, and
   step 7's phone caption ran outside similarly. Fixed by merging each into a single, shorter
   caption line under 50 characters, matching the project's phone-caption-length convention.

After these fixes, every screenshot in `test-results/` (each step, desktop and phone, and both
predict question frames) was read against `DESIGN.md`'s looks-review checklist: the point of each
step is visible at a glance (the ten-versus-four comparison count in step 1, the highlighted
matched pair in step 3, the shaded winning rectangle in step 4, the read/write markers and their
trace in steps 6-7), every step moves and lands on a final frame that teaches on its own, nothing
is crowded or clipped at either size, colour is used only where it means something (caramel for the
pointer or pair being read, cinnamon for the fixed index in step 8), and captions match the
picture. No further findings.
