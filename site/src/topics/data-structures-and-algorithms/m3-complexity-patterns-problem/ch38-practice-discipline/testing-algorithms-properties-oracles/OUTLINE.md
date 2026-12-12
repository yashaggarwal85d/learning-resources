# OUTLINE.md — dsa.testing-algorithms-properties-oracles

## Learning outcomes

- Write a property-based test with a generator and an oracle for a given structure, and read a shrunk failing case.
- Run a differential test between a from-scratch structure and its standard-library counterpart (or a brute-force oracle) on a random operation sequence, and identify the first disagreeing operation.
- Explain the difference between a property test, a differential test and a fuzzer, and which of the three would have caught a given bug.

## Engagement arc

- Hook: step 1 — running thousands of generated operations against all six structures from topics 125/126, after two of them were just proven correct on paper.
- Predicts: steps 1, 4, 6 (three).
- Surprising number / finding: step 4's real finding — a genuine, previously-unexercised bug in the from-scratch hash map's `delete`, found by Hypothesis and shrunk from a long random sequence to a 4-operation minimal failing case.
- Takeaways: steps 3, 4, 5, 7.
- Recap: step 8, closing the entire DSA practice-discipline chapter and handing off to timed problem-solving (topic 128, the course's last topic).

## Changes from the chapter plan

`CHAPTER.md`'s suggested hook ("quickselect ... on array ten thousand and four it disagrees") does not
hold: directly measured in `examples.py`, a 300-example Hypothesis property test of quickselect against
`sorted(arr)[k]` finds **zero** disagreements (quickselect's Lomuto partition is simply correct; nothing
in topics 125 or 126 suggested otherwise, and this topic should not manufacture a bug that isn't real).
The chapter's own required result — "finds at least one real disagreement or crash that 126's table did
not already catch" — **is still satisfied**, by a different and, after measurement, more interesting
finding: a genuine, previously-unexercised bug in the from-scratch hash map's `delete` method (it clears
a slot to `_EMPTY` instead of a tombstone, which breaks the open-addressing probe chain for any key that
was inserted after a colliding key that gets deleted later). This was found by a differential test with
keys deliberately chosen to collide (multiples of 8, so they land in the same initial bucket under the
table's starting size), not by uniform-random keys (which rarely collide with a key range much larger
than the table) — itself a teaching point about adversarial input choice (step 6). Hypothesis's own
shrinking reduced the first failing case (dozens of random operations) to the minimal four-operation
sequence: `insert(8, 0)`, `insert(0, 0)`, `delete(8)`, `lookup(0)` → raises `KeyError` though key `0` is
still present. Verified fix: a `_DELETED` tombstone distinct from `_EMPTY`, so probing continues past a
deleted slot instead of stopping there (full re-run of the same adversarial test, 1,000 examples, passes
cleanly after the fix). This is recorded as a correction in `FACT-CHECK.md`; the hook, step 4 and the
registry's claims are all built around the real finding, not the chapter plan's presumed one.

## Steps

### Step 1 — Hook / predict

**Title:** Two invariants were just proved on paper. Now a generator throws thousands of operations at all six structures anyway.
**fig:** `ThousandsOfOperations`
**Body:** Quickselect's partition and the hash map's resize both have a proven invariant and a proven termination argument from last topic. Does automated, generated testing find anything a human-written proof and a human-written edge-case table missed?
**Predict:**
- No — the structures were already proven correct, there's nothing left to find
- Yes, but only in a structure topic 126's edge-case table didn't cover carefully
- Yes, and it breaks one of the two invariants topic 126 just proved — **correct is the middle option**
**Visual idea:** six structures as icons, a stream of generated inputs/operations flowing past each; five settle calm, one lights up in cherry.

### Step 2 — Property-based testing, mechanics

**Title:** A property test states what must hold for every input of a shape, and a generator tries thousands.
**fig:** `PropertyAndOracle`
**Body:** `@given(st.lists(...), ...)` generates random arrays; the property is `quickselect(arr, k) == sorted(arr)[k]`, checked against `sorted()` as the oracle. 300 generated arrays, zero disagreements.
**Narration point:** this is a genuinely clean result, not an anticlimax — it is topic 125 and 126's own correctness argument for quickselect, now confirmed on cases nobody hand-picked, not refuted by one.

### Step 3 — Differential testing, mechanics

**Title:** A differential test replays the same operations on two implementations and flags the first disagreement, not just a final mismatch.
**fig:** `DifferentialFirstDisagreement`
**Body:** The hash map and a plain `dict`, doing the identical sequence of inserts, lookups and deletes, checked after every single operation, not only at the end.
**takeaway:** "Checking only a final state can hide a bug an earlier operation caused and a later one happens to paper over."
**Visual idea:** two parallel operation logs ticking forward in lockstep.

### Step 4 — The found bug

**Title:** With keys chosen to collide, Hypothesis finds a real disagreement — and shrinks it to four operations.
**fig:** `FoundAndShrunk`
**Body:** Keys drawn only from multiples of 8 (so they collide in the same initial bucket); across 500 generated operation sequences, the bug is not rare — and Hypothesis's shrinking reduces every failing sequence down to the same exactly-four operations: insert 8, insert 0, delete 8, lookup 0 — and the from-scratch map raises `KeyError` for a key that is still there.
**Predict:**
- A bug in the hash function
- A bug in the resize threshold
- A bug in delete — **correct**
**Real numbers (verified in examples.py):** minimal failing case has exactly 4 operations; the bug is reproducible every run (not flaky) because the keys and operations are deterministic once shrunk.
**takeaway:** "Shrinking turns an unreadable random failure into the smallest case that still shows the bug."

### Step 5 — Found and fixed

**Title:** The fix: a tombstone, not an empty slot — and the same adversarial test, re-run, now passes clean.
**fig:** `TombstoneFix`
**Body:** `delete` marks the slot `_DELETED` instead of `_EMPTY`; `lookup` and future inserts both now distinguish "nothing was ever here" (stop probing) from "something was deleted" (keep probing, but a new insert may reuse the slot). Re-running the exact same adversarial generator, 1,000 operations, passes.
**takeaway:** "A found bug that is only logged, not fixed, is half of this topic's discipline — a property test should end at a passing re-run, not a bug report."

### Step 6 — Fuzzing, and what it would and wouldn't have caught

**Title:** A fuzzer only checks for a crash or a hang — it would never have caught this bug, because nothing crashed.
**fig:** `WhatFuzzingCatches`
**Body:** Fuzzing quickselect with an adversarial, duplicate-heavy array (topic 126's own finding: slow, not wrong) crashes nothing and hangs nothing — a fuzzer reports this as fine, correctly, since the answer is still right. The hash map's delete bug, by contrast, never crashes either — it just returns a wrong exception where a value was expected.
**Predict:**
- A fuzzer would have caught the hash map's delete bug, since it tests hostile input too
- A fuzzer would not have caught it — it checks only for a crash or a hang, not a wrong answer — **correct**
- A fuzzer and a property test catch exactly the same bugs
**Visual idea:** the three techniques as three different nets, each one shown catching a different shaped object and letting the other two through.

### Step 7 — Recap table: three techniques, three different catches

**Title:** A property test checks against a rule, a differential test checks two sides agree, a fuzzer checks nothing crashes — three different catches, one chapter's example.
**fig:** `ThreeTechniquesCaught`
**takeaway:** "Property, differential and fuzz testing catch three different shapes of bug; running only one leaves the other two shapes uncovered."

### Step 8 — Recap and handoff

**Title:** Built once, argued correct, now tested by machine — and the chapter's practice discipline is complete except for doing it under a clock.
**fig:** `PracticeDisciplineComplete`
**Body:** Built (125), argued correct (126), tested by generated and adversarial input (127) — a chain of four disciplines, each catching what the one before it could not.
**takeaway:** "Four disciplines in sequence catch what any one alone would miss: a build, an argument, a test, and now, speed under pressure."

## Post-notes headings

- **Outcomes** — the three learning outcomes above.
- **Into the internals** — Hypothesis's shrinking algorithm at a conceptual level (ddmin-style delta debugging); why a differential test on a stateful structure needs per-operation checking.
- **In the lab** — the exact verified numbers: the minimal 4-operation failing case, the fix, the re-run count.
- **In production** — the real-world versions: differential testing a new storage engine against an old one at a company (shadow traffic), fuzzing as a continuous CI process (OSS-Fuzz), property-based testing in industrial Erlang/Haskell systems (QuickCheck's own home domain, named once).
- **At the frontier** — coverage-guided fuzzing (AFL-style), teed up explicitly for Rust Systems Engineering Chapter 42.
- **Where this goes next** — the handoff below, verbatim.

## Claims list (claim → source)

1. `@given` plus a strategy generates random inputs of a described shape and passes them to the test function. — Hypothesis, "Quickstart".
2. By default Hypothesis tries 100 examples per run (adjustable via `max_examples`). — Hypothesis, "Quickstart".
3. Shrinking converges on and reports the minimal failing test case. — Hypothesis, "Glossary".
4. Fuzzing identifies bugs by automatically providing unexpected, malformed or semi-malformed input, and checks only that nothing crashes or behaves unexpectedly. — OWASP, "Fuzzing".
5. Quickselect's output matches `sorted(arr)[k]` for every one of 300 generated arrays (including duplicate-heavy ones) and every valid k. — measured in this topic's own `examples.py`.
6. The from-scratch hash map's `delete` has a real, reproducible bug: deleting a key that shares a probe chain with a later-inserted, still-present key makes that later key unreachable (`KeyError` on lookup). Minimal failing case: `insert(8,0)`, `insert(0,0)`, `delete(8)`, `lookup(0)`. — measured and shrunk by Hypothesis in this topic's own `examples.py`.
7. A tombstone marker (`_DELETED`, distinct from `_EMPTY`) fixes the bug: re-running the identical adversarial generator for 1,000 examples finds no further disagreement. — measured in this topic's own `examples.py`.
8. The from-scratch binary heap's pop order matches `sorted()` for 500 generated arrays, and the from-scratch B-tree's `range_query` matches a brute-force filter for 500 generated (values, lo, hi) triples. — measured in this topic's own `examples.py`.

## Bridge / handoff / concept ledger

- **Bridge:** word for word, topic 126's handoff (quoted in `CHAPTER.md`).
- **Handoff:** word for word, `CHAPTER.md`'s planned handoff to topic 128 (the course's last topic).
- **Introduces:** `property-based-testing`, `brute-force-oracle`, `differential-testing`, `fuzz-pathological-input`.
- **Uses:** `loop-invariant`, `edge-case-checklist`, `failure-mode-catalog` (126), `from-scratch-build-discipline`, `benchmark-against-stdlib` (125), `quickselect`, `lomuto-partition` (Ch.16), `binary-heap` (Ch.6), `lru-cache` (Ch.11), `hash-table-resize` (Ch.3).

## Final step titles (locked)

1. Two invariants were just proved on paper. Now a generator throws thousands of operations at all six structures anyway.
2. A property test states what must hold for every input of a shape, and a generator tries thousands.
3. A differential test replays the same operations on two implementations and flags the first disagreement, not just a final mismatch.
4. With keys chosen to collide, Hypothesis finds a real disagreement — and shrinks it to four operations.
5. The fix: a tombstone, not an empty slot — and the same adversarial test, re-run, now passes clean.
6. A fuzzer only checks for a crash or a hang — it would never have caught this bug, because nothing crashed.
7. A property test checks against a rule, a differential test checks two sides agree, a fuzzer checks nothing crashes — three different catches, one chapter's example.
8. Built once, argued correct, now tested by machine — and the chapter's practice discipline is complete except for doing it under a clock.

## Progress

Research, expert list and this outline done (including one chapter-plan correction, recorded above). Next: FACT-CHECK.md, coverage.json's syllabus/sources blocks, then build.
