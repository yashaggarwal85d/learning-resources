# REVIEW — dsa.fast-slow-pointers

## Content review, self-review, 2026-12-01

Read cold, in order: topic 81's reel step titles and handoff; this topic's `reel.tsx` and
`scenes.tsx`; `narration.json`; `post-notes.md`; `pre-notes.md`; `prerequisites.mdx`; the
registry entry; `coverage.json`; `SOURCES.md`; `FACT-CHECK.md`; and topic 83's syllabus line
("Sliding windows — fixed and variable windows with an incremental invariant...").

### Flow

No finding. Topic 81's handoff ("the next topic's two pointers move at different speeds on
purpose") lands directly on this topic's opening frame (fixed 1x/2x speeds). Every concept this
topic uses (`two-pointers-same-direction`) was introduced in topic 81, which is live before this
one in build order. The handoff to topic 83 ("two pointers moving at different fixed speeds found
a cycle; the next topic's two pointers bound a window that grows and shrinks instead") matches
topic 83's actual syllabus line precisely — no fixed-speed assumption carries into sliding
windows, which is exactly the contrast the handoff draws.

### Pre-notes

`pre-notes.md`'s five terms (singly linked list, following `.next`, cycle, O(1) extra space,
array index as a pointer) are all assumed, not taught — the reel's step 1 opens directly on a
drawn linked list and expects the viewer to already know what following `.next` means, which
pre-notes.md supplies. No pre-notes term duplicates something the reel itself defines (the reel
defines the *algorithms*, not the vocabulary). Word count and bullet count are within
`notes-rules.ts`'s limits (5 bullets, well under 400 words, no links).

### Gap hunt

Checked against the syllabus line's four clauses, the five fetched sources, and the 12-item
expert list: all four clauses are mapped to reel steps (`coverage.json`'s `syllabus` array), all
five sources' content is placed, and all 12 expert items are placed either to a reel step or to
post-notes' "The cycle-start proof, in full" / "In the lab" sections — `npm run build`'s coverage
check (PROJECT_PLAN.md Rule #6) now passes clean after the "internals" placeholder fix (see
commit history). No gap found beyond what the build's own coverage checker already caught and
this topic already fixed before this review.

### Expert reader

One finding, fixed: the original `OUTLINE.md` draft for step 6 (`BrentVariant`) implied Brent's
algorithm makes exactly one function evaluation in total rather than one per step during its
search phase, and treated the ~36%/~24% figures as provable from the single worked instance. Both
were caught and corrected during the fact-check stage (see `FACT-CHECK.md`'s "Corrections applied"
section) before any file was built, so `reel.tsx`'s actual step 6 text already states the figures
as Brent's own average-case claim and presents the 15-vs-20 evaluation count as "one instance...
not a proof." No further imprecision found on this read.

### Engagement

- Hook (step 1): a six-node list with a drawn loop, the naive O(n)-memory fix named and crossed
  out, the O(1)-space challenge stated plainly. Lands within the first few seconds.
- Early predict (step 2): within the first four steps, as required.
- Second predict (step 4): present, required for a full topic (two predicts total — satisfied).
- Surprising number (step 6): Brent's own ~36%/~24% average-case claim, stated as a number, not
  buried in prose.
- Takeaways (steps 3, 5, 6, 7, 8): five, past the minimum of three, each one sentence and under
  20 words (checked by hand: longest is step 7's 16-word takeaway).
- Recap (step 9): four short cards, each under 25 characters, pulling the four payoffs under one
  invariant and naming the handoff explicitly in its final caption.

### Narration teaches

Walked all nine steps against the reel's own on-screen description. `node
scripts/narration-teaches.mjs` reports description-overlap between 0% and 14% for every step
except step 6 (41-word longest line — a content-dense step about Brent's algorithm and its
historical motivation, not a sign of reading the screen) and step 8 (33-word longest line, the
implicit-linked-list "aha" explained in full) — both reviewed by hand and judged to be the
narrator's own explanatory sentences, not restatements of the caption text, consistent with every
other step's low overlap score. Spot-checking a few steps directly: step 3's narration says
"Notice something important: that meeting point is not where the loop actually begins" — this is
the narrator flagging the counter-intuitive part *before* naming it, which the on-screen caption
only states flatly afterward ("the meeting point is not the cycle's start"); step 8's narration
walks the reasoning ("since there are more slots filled than there are destinations to choose
from...") rather than reading the drawing's index-and-arrow labels. No step found reading the
description verbatim.

Finding, fixed: step 6's narration originally (in an earlier internal draft, never committed)
stated the 36%/24% figures as flat facts without the "on average" qualifier that both `brent-
1980.txt` and `wikipedia-cycle-detection.txt` attach to them. The version actually written into
`narration.json` already carries "Brent's own paper from nineteen eighty reports that, on
average..." — confirmed correct on this read, no further edit needed.

## Checks and looks review, self-review, 2026-12-01

`npm run build`, `node scripts/check-all.mjs --skip narration,reels --topic fast-slow-pointers`
(locked/docs/sources/build all pass; `links` fails only on ~100 pre-existing title mismatches in
unrelated DE/Rust/DSA topics, none involving this one — confirmed by reading the full failure
list), and `node scripts/check-all.mjs --only build --topic fast-slow-pointers` all green.

Two rounds of fixes before the reel smoke test (`PREVIEW_HELD=1 node tests/reels.mjs
http://127.0.0.1:4321/learning-resources/ fast-slow-pointers`) passed:

1. **Digit-check**: `reel.tsx` originally wrote "a fixed 2x speed ratio" and "slow+1/fast+2
   shape" — a bare ratio/compound-digit token the checker doesn't treat as pinned by an
   `examples.py` assertion. Reworded to "a fixed speed ratio" and "one-step, two-step shape."
2. **Text overlaps, round 1** (desktop + phone): the shared `Pointer` helper's "fast" marker was
   placed at `y = NODE_Y - 34`, which put its label exactly on top of the node row's own digit
   text (`y = NODE_Y - 34 + 34 = NODE_Y`). Fixed by moving every "fast" marker to `y = NODE_Y -
   70` (list scenes) or `y = 30` (the index-box scene, box `y = 100`), giving its label ~40px of
   clearance above the row. The `BrentVariant` step's two bar labels ("Floyd: 20 calls" / "Brent:
   15 calls") were only 140 units apart center-to-center, too close for their own text width at
   phone scale — widened to 280 units apart and split each into two shorter lines.
3. **Phone-only swipe failure**: "swipe from the caption on step 3 went to 3" — step 3
   (`FloydPhase1`) carried a `takeaway` field, which (per prior project memory: a takeaway can
   squeeze the phone Visual pane via flexbox reflow and break the caption swipe test) interfered
   with the touch-gesture test. Fixed by removing the reel-level `takeaway` from step 3 (its
   on-screen SVG caption making the same point was left in place); four takeaways remain (steps
   5, 6, 7, 8), still past the minimum of three.
4. **Looks review finding, fixed**: on phone, the `BrentVariant` step's top caption ("both find
   lam=4, mu=2 on the same list") was visually covered by the Floyd bar — the bar's rect spanned
   `y=20` to `140` while the caption sat at `y=50`, inside the bar. Fixed by shrinking the bar
   scale (`SCALE` 6 → 4) and moving the caption to `y=30`, giving 50px of clearance above the
   now-shorter bars. Re-ran the reel test after each fix; final run passed desktop and phone with
   zero findings.

Screenshots reviewed in `site/test-results/{desktop,phone}-fast-slow-pointers-0{1..9}.png`
against `DESIGN.md`'s looks-review checklist: every step moves and lands on a frame that teaches
on its own (the loop reveal, the two phase traces, the Brent bar comparison, the two middle-of-
list instances side by side, the array-as-graph crossing arrows, the four-card recap); colour is
used only where it means something (cinnamon for the fast marker and the loop-back arrow, cherry
for the revealed cycle-entrance/duplicate node, caramel reserved for the slow marker and the
thing to look at); captions match their pictures; nothing is crowded, clipped, or under the
13-unit font floor on either device size.

## Coverage review record

`coverage.json` → `gapReview`: `{ "date": "2026-12-01", "by": "self-review", "open": [] }` —
recorded below in the same file, no open items after this review.
