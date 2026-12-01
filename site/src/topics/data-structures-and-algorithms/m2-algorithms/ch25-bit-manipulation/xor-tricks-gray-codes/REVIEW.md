# REVIEW — dsa.xor-tricks-gray-codes

## Content review, self-review, 2026-12-01

Role: a sceptical senior engineer and teacher who has not seen this topic before, reading the
previous topic (`masks-two-s-complement`)'s reel and Deep dive cold, then this topic's files in
order, then the next syllabus line (hardware POPCNT/TZCNT/LZCNT and SWAR popcount).

1. **Flow.** The bridge from `masks-two-s-complement`'s handoff ("the next topic's XOR exploits a
   different, whole-word property: applying it twice undoes it") lands as this topic's premise
   directly: step 1 opens on exactly that property. No concept is used before it is introduced:
   `xor-self-inverse` is established in steps 1-3 before `xor-swap-aliasing-trap` (steps 4-6) and
   `gray-code` (step 7) build on it. `uses: ['bit-mask-ops', 'twos-complement-negation']` are both
   live from the immediately preceding topic.
2. **Pre-notes.** All four bullets are vocabulary the reel assumes rather than teaches: XOR itself
   (assumed from the previous topic, not re-taught), AND/OR (needed only to evaluate the step-2
   predict's wrong options), storage-location-vs-value (needed to follow why aliasing is a distinct
   fact from value equality), and Hamming distance (the formal name for "differs in exactly one
   bit," used once in pre-notes to connect the reel's plain phrasing to the standard term).
3. **Gap hunt.** Checked all three syllabus clauses against the final reel and coverage.json:
   single-number problems (steps 1-3), XOR swap and its aliasing trap (steps 4-6), Gray codes and
   single-bit transitions (step 7). All 11 expert items and every source item in coverage.json map
   to a step title or a named post-notes heading (`internals`, `production`, `lab`); none left
   unplaced.
4. **Expert reader.** FACT-CHECK.md's claim 4 (fold order independence) is marked "confirmed,
   independently derived" rather than implied to be a direct quote, since neither source states
   the general argument as its own sentence — the honest status, matching the pattern used in the
   previous topic's claim 7. The aliasing-trap explanation names the actual mechanism (the first
   XOR computes a value XORed with itself, which is zero, and overwrites the only copy) rather than
   a vague "it doesn't work."
5. **Engagement.** Step 1 hooks on a concrete fold, not an abstract description. The first predict
   lands at step 2, within the first four steps; a second predict lands at step 5, meeting the
   full-topic minimum of two. Both predict's wrong options are real near-misses per FACT-CHECK.md's
   red-team section, not arbitrary distractors. Takeaways land on steps 4, 6, 7 — three, deliberately
   moved off step 3 (see finding below). The recap (step 8) pulls all three techniques into the
   shared "one XOR fact, three directions" framing.
6. **Narration teaches.** Re-read each of the 8 narration steps against its matching reel step's
   body text: none reads the description back. `narration-teaches.mjs` reported 0-18% overlap on
   every step with no flags, on the version already committed.

**Finding — takeaway placement moved off step 3.** The original storyboard put this topic's first
takeaway on step 3, the reel's "from" step for the automated phone swipe check (the first
non-predict step after the opening predict, per QUALITY.md #64/#59: a `takeaway` there fails that
check's timing margin regardless of content correctness). Fixed by moving the takeaway to step 4
(`XorSwapTrace`) with its own fitting text, rather than reusing step 3's original wording out of
context; step 3's teaching point stays in its body text.

No other open findings. `coverage.json` → `gapReview` recorded as `{ "date": "2026-12-01", "by":
"self-review", "open": [] }`.

## Checks and looks review, self-review, 2026-12-01

**Checks run, this session, in order:**
- `node scripts/sources.mjs check <folder>` — 42/42 quotes found word for word.
- `python3 -I examples.py` — all assertions passed.
- `npm run build` (from `site/`) — passed clean, after two fixes made along the way (noted below).
- `node scripts/narration-teaches.mjs <folder>` — all 8 steps 0-18% overlap, no flags.
- `node scripts/check-all.mjs --only reels --topic xor-tricks-gray-codes` — failed on its first run
  with a phone swipe-test failure plus a crowded, overlapping step 7 (noted below); fixed across
  three more rounds (noted below); the final run passed clean: "Reel smoke test passed: 1 live
  reel(s) at desktop and phone sizes." The same run's separate `test:editor` failure ("a save did
  not open a new GitHub issue") is a known pre-existing sandbox limitation that reproduces
  identically against an unmodified live topic — not caused by this topic's content.
- `node scripts/check-all.mjs --skip reels,links,narration --topic xor-tricks-gray-codes` —
  `locked`, `docs`, `sources`, `build` all passed.

**Two build fixes made along the way:** a coverage.json `{"step": ...}` reference had to match the
reel step's title exactly, not the step's takeaway text, which it was pointing at on its first
pass (three entries, corrected); a takeaway's word count had to be trimmed to 20 words or fewer.

**Layout bugs found by the reel test and fixed, across four rounds:**
1. Phone: a swipe-test failure on step 3 ("swipe from the caption on step 3 went to 3"). Step 3
   was the reel's "from" step for that check and carried the topic's first `takeaway`, the known
   pattern from QUALITY.md #64/#59. Fixed by moving the takeaway to step 4 (see the content-review
   finding above).
2. Phone: step 7's "2-bit list" caption rendered at exactly the 9px floor, and every bit cell in the
   final 8-codeword row overlapped its neighbor — the codeword's own bit cells were spaced closer
   together than their drawn width, and the full 8-codeword row didn't fit the available width at
   a legible size. Fixed by rewriting the shared `Bit` helper so its `w` parameter sets both the
   cell's width and the spacing between cells (eliminating the overlap), and by splitting the final
   8-codeword list into two rows of four.
3. After that fix, every caption in the same step (including ones already at a previously-safe
   font size) rendered at 8px, because the scene's increased height (raised to fit the two-row
   split) caused the whole drawing to be scaled down further to fit the player's drawing area. Fixed
   by returning the scene to a height in the normal range for this topic's other steps and
   compacting the vertical spacing between its rows instead of growing the canvas.
4. One remaining caption line in the same step then measured exactly 9.0px, the floor itself.
   Bumped that one line from font size 13 to 14.

Screenshots for all 8 steps (desktop and phone) and the two predict frames are in
`site/test-results/`, named `desktop-xor-tricks-gray-codes-NN[.-q].png` and
`phone-xor-tricks-gray-codes-NN[.-q].png`.
