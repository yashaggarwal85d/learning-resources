# OUTLINE — dsa.rabin-karp-rolling-hashes

## Learning outcomes

1. Implement a polynomial rolling hash with O(1) window updates (not recomputed from scratch).
2. State the collision probability bound and explain which quantities it depends on, including how it scales with the number of comparisons made.
3. Explain how the same rolling-hash technique extends to multiple patterns and to 2D matching, without re-deriving the rolling update each time.
4. Explain concretely why a single fixed hash function is unsafe against an adversarial input, and how double hashing closes that gap.

## Reel — 8 steps

### Step 1 — Hook
**Title:** "The window slides by one character. The naive hash recomputes all of them anyway."
**fig:** `NaiveRehashHook`
**Visual:** text "abracadabra", a 3-character window sliding one position at a time; each shift, the naive hash re-reads and re-sums all 3 characters from scratch (visibly re-touching cells it just touched).
**Final frame:** a counter showing how many character-reads the naive approach has already spent versus how many it needed to.
**Caption:** the window only changed by one character — the hash recomputed three.

### Step 2 — Predict (within first 4)
**Title:** "If a window's hash equals the pattern's hash, does that prove the text matches?"
**fig:** `HashMatchProofPredict`
**predict options:**
- "Yes — equal hashes mean equal strings" (tempting, the thing a hash table user might assume)
- "No — different strings can share a hash; the hash match only earns a direct character check" (correct)
- "No — hash functions never actually produce equal values for different inputs"
- "Only if the modulus is prime"
**explain:** A hash is a many-to-one map (many strings, few hash values), so two different windows can land on the same number — a genuine collision, demonstrated here with a small deliberately-chosen modulus. Rabin-Karp treats a hash match as a candidate, never a verdict: it always runs the O(m) character comparison before reporting a match.
**Visual:** two different short strings, shown colliding under a small toy modulus (verified by direct search in examples.py), followed by the character-by-character check that correctly rejects one of them.

### Step 3 — Trace (no takeaway: the "from" step)
**Title:** "Sliding the window by one character updates the hash in O(1) — never a full recompute."
**fig:** `RollingUpdateTrace`
**Visual:** the source's own worked example: text "abracadabra", base 256, modulus 101. hash("abr") = 4. Sliding to "bra": subtract the old leading term, multiply by the base, add the new trailing term, mod 101 → 30.
**Moves:** `Eq` assembling the update formula term by term; the subtracted/multiplied/added pieces highlighted as they're used.
**Final frame:** hash("bra") = 30, reached without touching "b" or "r" a second time.
**Caption:** every piece of this update came from the previous hash — nothing was re-read.

### Step 4 — Predict + takeaway: collision probability scales with comparisons
**Title:** "One comparison collides about 1 in a billion times. How about a million comparisons?"
**fig:** `CollisionScalingPredict`
**takeaway:** "A tiny per-comparison collision chance stops being tiny once you make enough comparisons — a million strings compared pairwise makes a collision almost certain."
**predict options:**
- "Still about 1 in a billion — the chance per comparison doesn't change" (tempting: confuses per-comparison odds with cumulative odds)
- "About 1 in a thousand" (correct, for a million single comparisons against one fixed string)
- "Exactly 1 in a billion times a million" (overcorrects into the wrong direction/formula)
- "Zero — a well-chosen modulus prevents all collisions"
**explain:** With collision chance ≈1/m per comparison and m≈10^9, k independent comparisons push the chance of at least one collision toward 1 − (1 − 1/m)^k ≈ k/m. At k=10^6 that's ≈10^-3; comparing 10^6 strings pairwise (≈10^12 pairs) pushes it to ≈1 — collision becomes the likely outcome, not the rare one.
**Visual:** three bars (k=1, k=10^6, k≈10^12 pairs) showing the computed probability climbing from ≈10^-9 to ≈10^-3 to ≈1.

### Step 5 — Takeaway: a fixed hash is unsafe against an adversary; double hashing closes the gap
**Title:** "An attacker who knows your hash's base and modulus can build strings that collide on purpose."
**fig:** `AdversarialDoubleHash`
**takeaway:** "A single fixed hash is a known target; two independent hashes, both required to agree, multiply the two escape routes' probabilities together."
**Visual:** a pair of distinct short strings, found by direct search to collide under one small toy modulus (hash1) but not under a second, independently-chosen modulus (hash2) — demonstrating that the pair defeats hash1 alone but not the pair (hash1, hash2) together.
**Caption:** the same threat model as HashDoS (Chapter 3) — an attacker who knows the parameters chooses the input; the defense is not caring about just one number.

### Step 6 — Takeaway: multi-pattern search reuses the same rolling hash
**Title:** "Hash every pattern into a set once. One pass over the text checks against all of them."
**fig:** `MultiPatternSearch`
**takeaway:** "Searching for k patterns together costs O(n + km) — not k separate O(n + m) passes."
**Visual:** 3 patterns hashed into a set; a single rolling scan over the text flags each window whose hash lands in that set, verified against a direct patterns found list.
**Caption:** the rolling hash didn't change — only what it's compared against did.

### Step 7 — 2D matching: the same update, rolled twice
**Title:** "Roll a hash across each row. Then roll a second hash down the column of row-hashes."
**fig:** `TwoDMatching`
**Visual:** a small text grid and a smaller pattern grid; each row of the text gets a rolling hash of the pattern's width, producing one row-hash column; that column itself gets rolled vertically by the pattern's height, and a match is flagged where the final value matches the pattern's own two-stage hash.
**Caption:** no new machinery — the same O(1) update, applied once across and once down.

### Step 8 — Recap
**Title:** "One number standing in for a string, updated for the price of one character, always double-checked."
**fig:** `Recap`
**Visual:** four labelled lines: the rolling update itself, the collision bound and its scaling, the adversarial gap double hashing closes, and the multi-pattern/2D reuse — with a line forward to the next topic's different kind of pattern.

## Engagement arc

- Hook: step 1 (naive recompute visibly wasting work the rolling update avoids).
- Predicts: step 2 (does a hash match prove a match) and step 4 (collision scaling) — both in the first half.
- Takeaways: steps 4, 5, 6 (never step 3, the reel test's "from" step — QUALITY.md #64/#59).
- Surprising number: a collision chance of ≈10^-9 per comparison is not what "safe" feels like once enough comparisons are made — it climbs to ≈10^-3, then ≈1, purely from doing more comparisons, with no change to the hash itself.
- Recap: step 8, naming all four pieces and bridging to the next topic's different kind of pattern (a language, not a literal string).

## Narrator's line of thought, per step

1. Names the concrete waste (3 re-reads for 1 new character) rather than asserting "it's slow" abstractly.
2. Poses the real question before the mechanism: a hash match is evidence, never proof — why, and what closes the gap.
3. Walks the rolling update as a fact purely about arithmetic (subtract, multiply, add) — emphasizes that no character is re-read, which is the entire point of choosing this particular hash form.
4. Turns the collision bound adversarial-feeling without an adversary yet present: plain bad luck, at scale, is enough to make collisions likely.
5. Introduces the actual adversary: someone who knows the hash's parameters and can choose inputs on purpose — and shows concretely what stops them.
6. Treats multi-pattern search as reusing the same rolling hash against a bigger target set, not a new algorithm.
7. Treats 2D matching as the same update mechanism applied twice, in two different directions, rather than a new algorithm.
8. Recaps by naming all four ideas plainly and naming what's different about the next topic (a whole language of matches, not a literal string).

## Post-notes headings (Deep dive)

- **Outcomes** — the four learning outcomes above, restated for after-the-reel review.
- **Internals** — Rabin-Karp's O(mn) worst case vs. O(n+m) expected case, and why a well-chosen hash makes the worst case vanishingly unlikely in practice (not impossible, just not worth the paranoia it would take to guard against); the exact derivation of the 2D row-then-column rolling update's total cost.
- **Lab** — run examples.py: the polynomial hash and its O(1) rolling update cross-checked against recomputing from scratch; the collision-probability formula computed directly and compared to the source's own `10^-9`/`10^-3`/`≈1` scaling; a brute-force search for a genuine small-modulus collision pair, and confirmation that an independently-chosen second modulus doesn't share it; the multi-pattern and 2D search algorithms cross-checked against brute force on random inputs.
- **Production** — plagiarism/near-duplicate detection via substring fingerprinting (the source's own named application); where real systems actually use rolling hashes (content-defined chunking in deduplicating storage systems, e.g. rsync's and many backup tools' variable-length chunk boundaries, which is a different use of the same rolling-update idea: finding boundaries, not matches).
- **Where this goes next** — the handoff to regex automata: Rabin-Karp still searches for literal strings by a numeric shortcut; the next topic breaks the "pattern is a fixed string" assumption entirely.

## Examples to execute (examples.py)

- `poly_hash(s, base, mod)`: the polynomial hash definition; cross-check that recomputing from scratch and the O(1) rolling update give identical results across a sliding window over a random text.
- Reproduce the source's own worked example exactly: hash("abr", 256, 101) == 4, then roll to hash("bra", 256, 101) == 30, both by the rolling formula and by direct recomputation.
- `collision_probability(m, k)`: compute 1 - (1 - 1/m)**k; assert it's ≈10^-9 at k=1, ≈10^-3 at k=10^6, and ≈1 at k≈10^12 (or the nearest feasible proxy), matching the source's own stated scaling.
- Brute-force search over short strings for a genuine collision pair under a small toy modulus; assert the pair truly differs as strings, truly collides under hash1, and truly does *not* collide under an independently-chosen hash2 — demonstrating double hashing closes the single-hash gap.
- `multi_pattern_search(text, patterns)`: hash every pattern into a set, scan once; assert it finds exactly the same occurrences as a brute-force per-pattern search, on random text/pattern sets.
- `grid_search(text_grid, pattern_grid)`: the row-then-column rolling hash; assert it finds exactly the same occurrences as a brute-force 2D scan, on random grids.

## Bridge (from topic 90's handoff, verbatim)

"KMP's failure links give an exact, deterministic answer with a hard worst-case guarantee, built entirely from the pattern's own internal structure. The next topic throws that structural insight away on purpose, in exchange for a different kind of flexibility."

## Handoff (to topic 92, `dsa.regular-expressions-automata-vs`, per CHAPTER.md)

Rabin-Karp still searches for one or several literal strings, just by a numeric shortcut instead of a structural one. The next topic breaks the "pattern is a fixed string" assumption entirely: a pattern that describes a whole language of possible matches needs a fundamentally different kind of machine.

## Concept ledger

- `introduces`: `rolling-hash`, `polynomial-hash-collision-bound`, `multi-pattern-2d-hash-matching`.
- `uses`: `hashdos` (Chapter 3, already live — named, not re-taught).

## Claims list (source for each)

1. A polynomial rolling hash: hash(s) = sum(s[i] * p^i) mod m, p prime and roughly alphabet-sized. — cp-algorithms-string-hashing.txt.
2. Collision probability ≈1/m per comparison; grows toward 1 as comparison count grows (10^-9 → 10^-3 → ≈1 scaling example). — cp-algorithms-string-hashing.txt.
3. Double hashing (two independent p/m pairs, both must match) reduces the effective collision probability roughly to the product of the two. — cp-algorithms-string-hashing.txt.
4. The rolling update computes the next window's hash from the previous one in O(1), without recomputing from scratch — demonstrated on "abracadabra" (hash("abr")=4 → hash("bra")=30, base 256, mod 101). — wiki-rabin-karp.txt.
5. A hash match is only a candidate; Rabin-Karp always verifies with a direct character comparison. — wiki-rabin-karp.txt.
6. Multi-pattern search: hash every pattern into a set once, one text pass, O(n + km) instead of O((n+m)k). — wiki-rabin-karp.txt.
7. The same threat model as HashDoS (Chapter 3, already live) applies to a fixed, publicly-known rolling-hash parameter choice. — conceptual bridge to the already-sourced hashdos topic, verified by the double-hash demonstration in examples.py rather than re-citing HashDoS's own sources.

## Progress

Research (SOURCES.md, 13/13 quotes verified), expert list (coverage.json, 10 items), and content plan (this file) written. Next: fact-check (section 5), then finalize coverage.json's syllabus/sources maps once reel.tsx exists.
