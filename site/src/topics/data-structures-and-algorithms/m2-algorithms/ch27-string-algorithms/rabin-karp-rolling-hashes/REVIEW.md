# Content review, self-review, 2026-12-01

No independent reviewer ran this review; it is a self-review, re-reading the topic's own files
cold against the checklist in `.claude/skills/make-topic/SKILL.md` section 8, after building
them.

Read in order: topic 90's reel step titles and `REVIEW.md` handoff; this topic's `SOURCES.md`,
`FACT-CHECK.md`, `coverage.json`, `OUTLINE.md`; `reel.tsx` and `scenes.tsx`; `narration.json`;
`post-notes.md`; `pre-notes.md`; `prerequisites.mdx`; the registry entry; the next topic's
(`dsa.regular-expressions-automata-vs`) syllabus line in `CHAPTER.md`.

**Flow.** Step 1 opens on the naive hash's wasted re-reads (text "abracadabra", window 3: 27
reads vs. an optimal 11), matching topic 90's handoff promise of a mechanism that gives up
structural guarantees for a numeric shortcut. The bridge text on the registry entry restates this
explicitly. `hashdos` (introduced in `dsa.practical-hash-functions-hashdos`) is used, not
retaught, in step 5 and named in pre-notes; nothing here is used before its chapter.

**Pre-notes.** 4 bullets: modular arithmetic, amortized/O(1)-update shape, HashDoS (by name,
pointing back at its own topic), and the additive-not-multiplicative shape of O(n+km). None of
these is itself taught by this reel; all four are assumed by at least one step.

**Gap hunt.** Checked `coverage.json` against `CHAPTER.md`'s four scope clauses and both sources'
content items: every clause and every source item maps to a step title or a post-notes heading,
none marked `out`. The `expert` list's 10 items all map the same way. No syllabus clause is
double-covered or uncovered.

**Expert reader.** The rolling-update arithmetic (step 3) is the source's own worked numbers
(Wikipedia's hash("abr")=4 → hash("bra")=30, base 256, mod 101), not an invented example — every
intermediate value (base_pow=88, after_subtract=53, after_multiply=34, after_add=30) is asserted
in `examples.py` and independently re-derived by hand in `FACT-CHECK.md`. The collision pair in
steps 2 and 5 ("babaaaa"/"aaaaaba") is a genuine brute-force find (mod 97, base 31), not a staged
example, and the second modulus (89) really doesn't share it (84 ≠ 16) — this was checked by
direct execution, not asserted from memory of how double hashing is supposed to behave.

**Engagement.** Step 1 hooks on a real inefficiency (wasted re-reads); predicts at steps 2 and 4
(within the first four, as the full-topic rule requires at least two); takeaways at steps 4, 5,
and 6 (none on step 3, the reel's "from" step, per QUALITY.md's rule that a takeaway there fails
the phone swipe-test's timing margin); recap at step 8 pulls all four ideas together and hands off
to the next topic's reframe (a pattern describing a language, not a literal string).

**Narration teaches.** Checked step by step against `.claude/skills/narrate/teacher-pass.md`: each
line asks a question before the reveal (step 1: "watch what the naive hash does"; step 4: "now do
that same comparison a million times and ask what changes") rather than reading the description.
`node scripts/narration-teaches.mjs` was not run in this cloud session since narration audio
itself is deferred to the PC (section 10); the script text was read directly instead and matches
the teacher-pass brief.

**Problem found and fixed during this review cycle:** `poly_hash` was first implemented using
cp-algorithms' own stated LSB-first convention (`s[0] + s[1]*p + ...`), which is the correct
convention for *that* source's hashing scheme but does not reproduce Wikipedia's own worked
numbers for "abr"/"bra" (hash("abr")=4, base 256, mod 101) — that worked example is Horner's-rule
(MSB-first). Manually computing Wikipedia's quoted formula by hand confirmed Horner's rule is what
produces 4 and 30; `poly_hash` was rewritten to match, and the discrepancy is noted in
`FACT-CHECK.md`. This is a reminder that reproducing a specific source's own worked numbers
requires that source's exact convention, not a generically "equivalent" one — two conventions for
the same kind of hash can produce different numbers for the same string.

**Second problem found and fixed:** the first attempt at a small-modulus collision
(`find_small_modulus_collision(mod=97, length=4)`) found none, because 16 possible 4-character
strings over mod 97 gives no pigeonhole guarantee. Fixed by raising `length` to 7 (128 possible
strings, exceeding the 97 hash values), which found one on the first run.

Coverage review recorded in `coverage.json` → `gapReview` (2026-12-01, self-review, `open: []`).

# Looks review, self-review, 2026-12-01

Ran `node scripts/check-all.mjs --only reels --topic rabin-karp-rolling-hashes` to completion
and opened every screenshot in `site/test-results/` for this topic (8 steps × 2 sizes, plus the
`-q` pre-answer frames for steps 2 and 4).

**Problem found and fixed:** step 3 (`RollingUpdateTrace`) originally rendered "abr" and the rest
of "abracadabra" as two separate `CharRow` calls, each positioned at a `cellX(...)` offset meant
for a single continuous 11-cell row. Because `CharRow` re-centers its own cells around whatever
`x` it is given, using its own `chars.length` (3 for "abr", 8 for the remainder) rather than the
full row's length, the two pieces did not land in the same cell grid and overlapped at phone
width (reported as "text 'a' runs into 'c'" etc. across six character pairs). Fixed by replacing
both calls with a single `CharRow` over the full 11-character string, colouring the first three
cells `caramel` and the rest `taupe` — the same one-row-one-call pattern every other step in this
topic already uses. Re-ran the reel test after the fix: the overlap is gone at both sizes.
`cellX`, now unused anywhere in the file, was deleted.

**Problem found and fixed:** two captions overflowed at phone width — step 7's "the row-hash
column then rolls down — matches the pattern's full shape" and step 8's "next: a pattern that
describes a whole language, not a literal string". Both were shortened by a few words ("then
rolls down" → "rolls down"; "describes a whole language" → "describes a language") and the reel
test passed clean on the next run.

After both fixes, `node scripts/check-all.mjs --only reels --topic rabin-karp-rolling-hashes`
reported: "Reel smoke test passed: 1 live reel(s) at desktop and phone sizes." The only remaining
failure in that same run is `test:editor`, a fixed, topic-independent check that fails identically
against an unmodified live topic in this cloud sandbox (documented pre-existing environment
limitation, not caused by this topic's files).

Every screenshot was then read directly: step 1's character-read counter and final "27 reads
total" line match `examples.py`'s `naive_match_count_reads(11, 3) == 27`; step 2's collision pair
and "first character alone" line match the brute-force pair and its hash values; step 3's four
intermediate numbers (88, 53, 34, 30) match the hand-derived arithmetic exactly; step 4's three
bars and their `≈ 10⁻⁹ / ≈ 10⁻³ / ≈ 1` labels match `collision_probability`'s three computed
values; step 5's two hash lines (31=31 under mod 97, 84≠16 under mod 89) match the same pair under
the second modulus; step 6's three found indices (0, 4, 7) and step 7's grid match at (row 1,
column 2) match `multi_pattern_search` and `grid_search`'s own outputs. No step's final frame
relies on a number not independently asserted in `examples.py`.

# Checks (2026-12-01)

- `node scripts/sources.mjs check rabin-karp-rolling-hashes`: 13 quotes found word for word, 0
  problems.
- `python3 -I examples.py`: all assertions passed.
- `npx tsc --noEmit -p .` (from `site/`): zero errors in this topic's files (pre-existing,
  unrelated errors remain in `src/lib/*.ts` — a missing `@types/node` — and in one other topic's
  `scenes.tsx`; neither touches this topic).
- `node scripts/check-all.mjs --skip reels,links,narration --topic rabin-karp-rolling-hashes`:
  locked, docs, sources, build all pass.
- `node scripts/check-all.mjs --only links,narration --topic rabin-karp-rolling-hashes`:
  `narration` fails as expected (audio not yet generated; the topic's id is in
  `renarration.json`); `links` fails only on pre-existing, unrelated title-mismatch and
  blocked-URL warnings across other topics, none involving this one.
- `node scripts/check-all.mjs --only reels --topic rabin-karp-rolling-hashes`: passed after the
  two fixes above ("Reel smoke test passed: 1 live reel(s) at desktop and phone sizes").

Expert sign-off: pending (self-review only; no independent reviewer ran).
