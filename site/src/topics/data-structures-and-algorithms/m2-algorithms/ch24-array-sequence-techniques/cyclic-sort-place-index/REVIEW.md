# REVIEW — dsa.cyclic-sort-place-index

## Content review, self-review, 2026-12-01

Role: a sceptical senior engineer and teacher who has not seen this topic before, reading the
previous topic (`kadane-s-maximum-subarray`)'s reel and Deep dive cold, then this topic's files in
order, then the next chapter's opening line.

1. **Flow.** The bridge ("Kadane's invariant assumed nothing about the array's values beyond being
   numbers; the chapter's last topic assumes something very specific about them.") lands correctly
   as this topic's step 1 premise — the hook array is exactly a 1..n permutation, the specific
   assumption promised. No concept is used before it is introduced: `in-place-partition` (used) is
   live from `dsa.two-pointers`; `big-o-theta-omega` (used) is live from Chapter 11. Clean.
2. **Pre-notes.** All four bullets are vocabulary the reel assumes rather than teaches: "a
   permutation of 1..n" (used from step 1 on, never defined in-reel), in-place partition (named by
   analogy in post-notes but assumed understood), amortized cost (assumed in step 4's argument),
   and negative numbers as a free bit (assumed in step 7). None duplicates something the reel
   itself teaches. Clean.
3. **Gap hunt.** Checked both syllabus clauses against the final reel: "placing value v at index v
   for 1..n inputs" is covered by steps 3-6 (the invariant, the amortized-cost argument, the
   precise swap condition, and the two-value final-scan reveal); "sign marking and modular encoding
   to find missing and duplicate numbers in O(1) extra space" is covered by steps 7-8. Checked
   against the expert list (coverage.json): all 10 items map to a step or a named post-notes
   heading, none left unplaced. No gap found.
4. **Expert reader.** The step-5 wrong-vs-right comparison is precise rather than hand-wavy —
   it names the actual failure mode (infinite loop on a self-referencing duplicate) rather than a
   vague "it doesn't work," verified by direct execution rather than asserted. The modular-encoding
   step states its own derivation status plainly rather than implying it's quoted. Depth matches
   the plan's layer expectations for a full topic (an amortized-cost argument, a red-team example,
   a working alternative technique, and a derived generalization).
5. **Engagement.** Step 1 hooks on a concrete, verified puzzle instance. Predicts land at steps 2
   and 6, both within reasonable reach of the hook and each with a genuinely tempting wrong option
   (sorting and hashing both *work*, which is a stronger distractor than a plainly wrong answer; the
   "needs two scans" option in step 6 sounds plausible until traced). Takeaways land on steps 4, 5,
   7, 8 — four, over the three-minimum. The surprising number is explicit ("one broken slot reports
   two facts"). The recap pulls all three techniques into one frame with a shared cost framing.
6. **Narration teaches.** Re-read each narration step against its description: none reads the
   description back. `narration-teaches.mjs` initially flagged step 9 at 50% description overlap
   (the first draft repeated "cyclic sort swaps... sign-marking negates... modular encoding
   packs..." almost verbatim from the body); rewritten to instead have the narrator ask what each
   technique actually *costs* rather than re-list what each one does, which cleared the flag on
   re-run.

No open findings. `coverage.json` → `gapReview` recorded as `{ "date": "2026-12-01", "by":
"self-review", "open": [] }`.

## Checks and looks review, self-review, 2026-12-01

**Checks run, this session, in order:**
- `node scripts/sources.mjs check <folder>` — 6/6 quotes found word for word.
- `python3 -I examples.py` — all assertions passed.
- `npm run build` (from `site/`) — passed clean, after two fixes made along the way (noted below).
- `node scripts/narration-teaches.mjs <folder>` — no flags, after a step-9 rewrite (noted below).
- `node scripts/check-all.mjs --only reels --topic cyclic-sort-place-index` — failed on its first
  run with three real layout bugs (noted below), fixed, then re-run twice more and passed clean
  both times: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes." The same run's
  separate `test:editor` failure ("a save did not open a new GitHub issue") is a known pre-existing
  sandbox limitation that reproduces identically against an unmodified live topic — not caused by
  this topic's content.

**Two build fixes made along the way:** the registry's `syllabusTitle` had to match the syllabus
line exactly ("Cyclic sort and in-place index tricks," not "place-index tricks"); a `coverage.json`
expert item's `{ "deep": ... }` reference had to name an actual post-notes.md heading, not a
`data-section` id.

**Narration fix made along the way:** `narration-teaches.mjs` flagged step 9 at 50% description
overlap on the first draft (it repeated the body's "cyclic sort swaps... sign-marking negates...
modular encoding packs..." almost verbatim). Rewritten so the narrator asks what each technique
actually costs instead of re-listing what each one does — 0% overlap after the rewrite.

**Three layout bugs found by the reel test and fixed:**
1. Step 5 (`SwapConditionCompare`): the wrong-condition and right-condition labels and their
   explanations sat in two side-by-side columns at matching y-coordinates; the long, center-anchored
   explanation strings overlapped the equation labels on both desktop and phone. Fixed by stacking
   all four lines vertically in one column and pushing the final takeaway line down.
2. Step 1 (`ShuffledHome`): the index-ruler labels (0-6) rendered at exactly 9.0px tall on phone,
   the enforced minimum. Fixed by bumping their font size from `s=11` to `s=13`.
3. Step 7 (`SignMarking`): the reveal caption was too long for the viewBox at its font size and ran
   outside the drawing on phone. Shortened to fit the house's confirmed-safe ~54-character
   convention for this font size.

**Looks review:** screenshots for all 9 steps (desktop and phone) and the two predict frames are
in `site/test-results/`, named `desktop-cyclic-sort-place-index-NN[.-q].png` and
`phone-cyclic-sort-place-index-NN[.-q].png`.
