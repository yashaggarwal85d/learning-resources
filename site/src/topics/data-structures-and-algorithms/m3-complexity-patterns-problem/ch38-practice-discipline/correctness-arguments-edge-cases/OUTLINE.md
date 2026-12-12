# OUTLINE.md — dsa.correctness-arguments-edge-cases

## Learning outcomes

- State and prove a loop invariant and a termination argument for quickselect's partition and for the hash map's resize trigger (both built in topic 125).
- Build an edge-case table (empty, one element, duplicates, sorted/reverse, overflow, maximal) for a given structure and predict, before running it, which cases a naive implementation is likely to fail.
- Name the failure mode a given structure's shape most invites, and say why that shape invites it.

## Engagement arc

- Hook: step 1, quickselect handed an all-duplicate array.
- Predicts: steps 1, 5, 6 (three, well within the two-minimum for a full topic).
- Surprising number: step 3's real finding (quickselect on all-duplicates takes 2,501 iterations vs. 19 on a random array of the same size, 132x more — the termination argument still holds, the algorithm is just visiting its own worst case) and step 6's (Dijkstra gives a silently *wrong* answer on one negative edge — no crash, no infinite loop, just wrong).
- Takeaways: steps 3, 4, 5, 7.
- Recap: step 8, closing with the handoff to testing (topic 127).

## Steps

### Step 1 — Hook / predict

**Title:** The from-scratch quickselect from the last topic is handed an array where every element is the same number.
**fig:** `DuplicateHandoff`
**Body:** Quickselect, built and benchmarked last topic, about to run on a worst-case shape nobody fed it before: all duplicates.
**Predict:**
- Finishes within the O(n) time its complexity promises
- Finishes, but visibly slower
- Never finishes — correct: **finishes, but slower** (it's a real measurement, not a trick: the predict exists to surface that "all duplicates" sounds like it *might* hang, and the honest answer is neither hang nor fast)

Actually offer three options matching the syllabus's own framing: "does it finish on time, finish slower, or fail to finish at all" — correct is "finishes, but far slower than the complexity promises."
**Visual idea:** the array as a strip of identical tiles; a progress counter ticking up far past where a random array's counter would have stopped.

### Step 2 — Quickselect's partition invariant

**Title:** The invariant that makes Lomuto's partition work, stated once and checked on both ends of the loop body.
**fig:** `PartitionInvariant`
**Body:** The exact loop from `examples.py`: `store` splits the scanned range into "known less than the pivot" and "not yet known"; the invariant holds at every check.
**Visual:** low pointer / store pointer / scan pointer on the array strip, the invariant stated as a pinned strip above it ("left of store: known < pivot. right of store, left of scan: known >= pivot."), re-confirming true on each beat.
**Narration point:** this is the *same* partition code from topic 125 — the invariant is read off real code, not invented for the slide.

### Step 3 — Termination argument, and the real duplicate result

**Title:** The measure that proves quickselect ends — and what it says about an array of all-duplicates.
**fig:** `TerminationAndDuplicates`
**Body:** The sub-array still being searched shrinks every iteration (bounded below by one element); on the all-duplicate array it still shrinks — by exactly one element each time, not by half, which is exactly what makes it slow rather than wrong.
**Real numbers (verified, see FACT-CHECK.md):** random array of 5,000, k = 2,500: 19 iterations. All-duplicate array of 5,000, same k: 2,501 iterations — 132x more iterations, matching the O(n) vs. O(n²) shapes.
**takeaway:** "A termination argument can hold and still describe an algorithm hitting its own worst case." (13 words)

### Step 4 — The hash map's resize invariant and why it matters

**Title:** The resize invariant again — and the one thing that would break without it.
**fig:** `ResizeInvariantMatters`
**Body:** Restate topic 125's invariant (load factor never exceeds two-thirds right after an insert) and its termination argument (resize count bounded by Chapter 1's amortised argument, reread as a termination fact: at most O(log n) resizes before capacity exceeds any fixed n). Then the "why": the probe loop in `_probe` only terminates because an empty slot is guaranteed to exist — which is exactly what the invariant promises. Without it, a full table would make the probe loop run forever.
**takeaway:** "A correctness argument isn't decoration: break the hash map's invariant and its own lookup loop can run forever." (18 words)

### Step 5 — The edge-case table, run for real

**Title:** The shared edge-case list, run against all six structures — three of them fail cases nobody tried before.
**fig:** `EdgeCaseTable`
**Body:** A 6×6 grid (six structures × empty / one element / duplicates / sorted-reverse / overflow / maximal), filled in by actually running each cell. Three real, verified crashes: quickselect on an empty array (`IndexError`, the pivot read reaches past the array), the binary heap's `pop()` on an empty heap (`IndexError`, same shape of mistake, different structure), and the LRU cache constructed with `capacity=0` (`AttributeError`, the sentinel-node invariant breaks before the first insert). Quickselect on all-duplicates is marked **pass, but slow** — step 3 already showed why that's not the same as a failure.
**Predict:** "Which of these three crashes do you think was never caught by topic 125's own tests?" (all three — topic 125's checks never called these structures with the degenerate input each one happens to mishandle).
**takeaway:** "An edge case not in the test suite is not a case that passed — it's a case nobody asked yet." (20 words)

### Step 6 — Dijkstra's silent wrong answer

**Title:** One negative edge, and Dijkstra doesn't crash, doesn't loop — it's just wrong.
**fig:** `DijkstraSilentWrongAnswer`
**Body:** A five-node graph with one negative edge; the from-scratch Dijkstra from topic 125 runs it next to the brute-force oracle from the same topic's `examples.py`.
**Predict:**
- It crashes
- It loops forever
- It returns a wrong number, with nothing to say so — **correct**
**Real numbers (verified):** oracle says node 3 is at distance −93; this Dijkstra says 6 — because node 1 was already marked visited, with a worse distance, before the negative edge from node 2 corrected it, and a visited node's outgoing edges are never re-explored.
**Narration point:** this is the single most dangerous failure mode in the whole catalogue, because literally nothing on screen, in a log, or in a stack trace says anything happened.

### Step 7 — The failure-mode catalogue

**Title:** Six structures, six shapes, six different ways to go wrong — each one earned, not assumed.
**fig:** `FailureModeCatalogue`
**Body:** Six cards, one structure each, naming the mode its own shape most invites:
- Hash map → **infinite loop**: break the invariant proved in step 4 (let the table fill completely) and the probe loop has nowhere to land.
- Binary heap → **crash on edge case**: `pop()` on an empty heap (verified in step 5).
- B-tree → **unbounded resource growth**: this B-tree has no delete; nodes split but never merge or shrink, so a caller who expects removal gets silent, unbounded growth instead.
- Dijkstra → **silent wrong answer**: one negative edge, verified in step 6.
- LRU cache → **off-by-one**: the eviction check (`len(self._map) >= self.capacity`) is the one line where `>` instead of `>=` would let one extra entry in before the first eviction — a single-character mistake with no visible symptom until the cache is one item over budget.
- Quickselect → **crash on edge case**: an empty array (verified in step 5) — the pivot read (`a[hi]`) assumes at least one element.
**takeaway:** "Two structures share 'crash on edge case' because the same mistake — reading before checking for empty — shows up twice." (19 words)

### Step 8 — Recap and handoff

**Title:** Six structures, built once, now argued correct on paper — and an argument is only as good as the cases its author imagined.
**fig:** `RecapAndHandoff`
**Body:** The two invariants, the two termination arguments, the three verified crashes, and the one silent wrong answer — all real, all run, none assumed.
**takeaway:** "An argument proved by hand is only as good as the cases its author thought to imagine." (16 words)

## Post-notes headings

- **Outcomes** — the three learning outcomes above, restated plainly.
- **Into the internals** — Floyd–Hoare logic's formal shape (the `{I∧C}` rule), and why "variant" is the formal name for a termination measure.
- **In the lab** — the exact verified numbers: iteration counts, the three crashes with their real tracebacks, the Dijkstra mismatch.
- **Where this breaks in production** — a corollary of step 6: any system that runs Dijkstra-shaped code on data that might include a negative "weight" (a discount, a refund, a correction) inherits this exact silent-failure risk.
- **Where the frontier is** — property-based testing and model checking as the industrial-strength version of the edge-case table (teed up for topic 127).
- **Where this goes next** — the handoff below, verbatim.

## Claims list (claim → source)

1. A loop invariant is a property true before and after every iteration, strong enough with the exit condition to imply the result. — Wikipedia, "Loop invariant".
2. A termination measure must strictly decrease each iteration and be bounded below (a "variant"). — Wikipedia, "Loop variant".
3. Off-by-one: an incorrect boundary value one above or below the intended one. — CWE-193.
4. Infinite loop: an exit condition that can never become true. — CWE-835.
5. Uncontrolled/unbounded resource consumption: allocation of a limited resource with no proper control. — CWE-400.
6. Quickselect's partition invariant and termination measure, read directly off topic 125's `examples.py`. — topic 125's own code.
7. Quickselect on an all-duplicate array of 5,000 elements takes 2,501 iterations vs. 19 for a random array of the same size (same k), 132x more. — measured in this topic's own `examples.py`.
8. `BinaryHeap.pop()` on an empty heap raises `IndexError`. — measured.
9. `quickselect([], k)` raises `IndexError`. — measured.
10. `LRUCache(0)` raises `AttributeError` on the first `put`. — measured.
11. Dijkstra on a graph with one negative edge returns a value that disagrees with the brute-force oracle, with no crash and no non-termination. — measured, both sides from topic 125's own code.

## Bridge / handoff / concept ledger

- **Bridge:** word for word, topic 125's handoff (quoted in `CHAPTER.md`).
- **Handoff:** word for word, `CHAPTER.md`'s planned handoff to topic 127 (testing, oracles, fuzzing).
- **Introduces:** `loop-invariant`, `termination-argument`, `edge-case-checklist`, `failure-mode-catalog`.
- **Uses:** `from-scratch-build-discipline` (125), `lomuto-partition`, `hoare-partition`, `quickselect` (Ch.16), `hash-table-resize`, `load-factor` (Ch.3), `amortized-cost`, `dynamic-array-doubling`, `big-o-theta-omega` (Ch.1), `lru-cache` (Ch.11), `recursion-tree` (Ch.16).

## Final step titles (locked)

1. The from-scratch quickselect from the last topic is handed an array where every element is the same number.
2. The invariant that makes Lomuto's partition work, stated once and checked on both ends of the loop body.
3. The measure that proves quickselect ends — and what it says about an array of all-duplicates.
4. The resize invariant again — and the one thing that would break without it.
5. The shared edge-case list, run against all six structures — three of them fail cases nobody tried before.
6. One negative edge, and Dijkstra doesn't crash, doesn't loop — it's just wrong.
7. Six structures, six shapes, six different ways to go wrong — each one earned, not assumed.
8. Six structures, built once, now argued correct on paper — and an argument is only as good as the cases its author imagined.

## Progress

Done: research, expert list, this outline, FACT-CHECK.md, coverage.json (syllabus/sources/expert all filled), every file built (examples.py, reel.tsx, scenes.tsx, pre-notes.md, post-notes.md, references.md, prerequisites.mdx, narration.json, registry entry), content review and looks review (REVIEW.md), reel smoke test green at desktop and phone. Remaining: ship held, commit, move to topic 127.
