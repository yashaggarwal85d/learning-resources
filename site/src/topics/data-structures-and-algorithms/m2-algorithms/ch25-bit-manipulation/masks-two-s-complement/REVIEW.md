# REVIEW — dsa.masks-two-s-complement

## Content review, self-review, 2026-12-01

Role: a sceptical senior engineer and teacher who has not seen this topic before, reading the
previous topic (`cyclic-sort-place-index`)'s reel and Deep dive cold, then this topic's files in
order, then the next syllabus line (XOR tricks and Gray codes).

1. **Flow.** This is the chapter's first topic, so there is no chapter-internal bridge to check
   against a prior handoff; the cross-chapter bridge from `cyclic-sort-place-index` ("places a
   value by treating the array itself as the answer" → a chapter opening on single-bit tricks) is
   a clean module-level transition, not a claimed continuation of a specific invariant. No concept
   is used before it is introduced within this topic: `twos-complement-negation` is introduced in
   step 4 and not relied on before then (steps 1-3 use only shifted masks and subtraction);
   `arithmetic-vs-logical-shift` is introduced in step 5, not referenced earlier. `uses:
   ['binary-numbers', 'word-ram']` are both live concepts from earlier chapters.
2. **Pre-notes.** All four bullets are vocabulary the reel assumes rather than teaches:
   two's-complement representation (the reel derives `x & -x` from it directly, per pre-notes'
   own "where you meet it" note, rather than re-explaining what two's complement is), the four
   bitwise operators, a fixed-width machine word, and bit indexing from the LSB. None duplicates
   something the reel itself teaches.
3. **Gap hunt.** Checked all four syllabus clauses against the final reel and coverage.json: the
   four single-bit operations (step 1), clearing/isolating the lowest set bit (steps 2, 4), the
   power-of-two check (step 3's predict), and the shift/sign-extension cluster (steps 5-6). All 10
   expert items and all source items in coverage.json map to a step title or a named post-notes
   heading (`internals`, `production`); none left unplaced.
4. **Expert reader.** The `x & -x` derivation (step 4, post-notes `internals`) is traced through
   the actual carry mechanics rather than asserted as a fact — FACT-CHECK.md's claim 7 records
   that neither source states this derivation directly, and marks it "confirmed, independently
   derived" rather than implying it's quoted, which is the honest status. The signed/unsigned `>>`
   production note names the actual rule (operator behavior follows the operand's declared type)
   rather than a vague "shifts can be tricky."
5. **Engagement.** Step 1 hooks on four concrete single-bit tricks traced live rather than listed.
   The predict lands at step 3, within the first four steps as a refresher requires, and both wrong
   options (evenness, exactly-two-set-bits) are real near-misses rather than arbitrary distractors,
   per FACT-CHECK.md's red-team section. Takeaways land on steps 2, 4, 5 — three, meeting the
   refresher minimum. The recap (step 7) names all four technique clusters in one frame.
6. **Narration teaches.** Re-read each of the 7 narration steps against its matching reel step's
   body text: none reads the description back. `narration-teaches.mjs` reported 0-14% overlap on
   every step with no flags, on the version already committed.

No open findings. `coverage.json` → `gapReview` recorded as `{ "date": "2026-12-01", "by":
"self-review", "open": [] }`.

## Checks and looks review, self-review, 2026-12-01

**Checks run, this session, in order:**
- `node scripts/sources.mjs check <folder>` — 19/19 quotes found word for word.
- `python3 -I examples.py` — all assertions passed.
- `npm run build` (from `site/`) — passed clean, after one fix made along the way (noted below).
- `node scripts/narration-teaches.mjs <folder>` — all 7 steps 0-14% overlap, no flags.
- `node scripts/check-all.mjs --only reels --topic masks-two-s-complement` — failed on its first
  run with two real layout bugs on phone (noted below); fixed; re-run found a new layout bug on
  both desktop and phone introduced by the first fix (noted below); fixed again; re-run after that
  passed clean: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes." The same run's
  separate `test:editor` failure ("a save did not open a new GitHub issue") is a known pre-existing
  sandbox limitation that reproduces identically against an unmodified live topic — not caused by
  this topic's content.
- `node scripts/check-all.mjs --skip reels,links,narration --topic masks-two-s-complement` —
  `locked`, `docs`, `sources`, `build` all passed.
- `node scripts/check-all.mjs --only links,narration --topic masks-two-s-complement` — `links`
  reported its usual pre-existing, site-wide, topic-independent set of title mismatches (all in
  `rust-systems-engineering/*`, none referencing this topic); `narration` reported this topic among
  the held-topics-without-audio backlog, which is expected for a topic shipping before narration
  (section 10 of the make-topic skill; its id is already in `renarration.json`).

**Build fix made along the way:** `pre-notes.md` had 3 term bullets; the build's check requires
4-14. Added a fourth bullet on bit indexing counted from the least significant bit.

**Three layout bugs found by the reel test and fixed, in two rounds:**
1. Step 5 (`ShiftSignFill`): the reveal caption ("arithmetic: still -1. logical: 127 — the same
   bits, a different number") ran outside the drawing on phone. Shortened to "same bits, different
   number: still -1, versus 127".
2. Step 6 (`SignExtend`): the "16 bits" row label, positioned beside its row the way every other
   `BitRow` label was, sat past the right edge of the drawing on phone once the row itself (16
   cells wide) pushed the label's anchor point off the visible area. Fixed by changing the shared
   `BitRow` helper to center every row's label above the row instead of beside it.
3. That fix's second-order effect, found by the next reel-test run: moving every label from
   beside-row to above-row shrank the vertical gap between a row and the label of the row below it
   in step 4 (`IsolateLowestSetBit`, which stacks four rows at a 42px pitch), so the bit-value text
   of one row started overlapping the label text of the next. Fixed by widening that scene's row
   pitch from 42px to 58px and growing the scene's own height to match.

Screenshots for all 7 steps (desktop and phone) and the one predict frame are in
`site/test-results/`, named `desktop-masks-two-s-complement-NN[.-q].png` and
`phone-masks-two-s-complement-NN[.-q].png`.
