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

## Coverage review record

`coverage.json` → `gapReview`: `{ "date": "2026-12-01", "by": "self-review", "open": [] }` —
recorded below in the same file, no open items after this review.
