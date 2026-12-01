# OUTLINE — dsa.fast-slow-pointers

## Learning outcomes
1. State why a fast pointer moving twice as fast as a slow one, both starting at the same place, must meet the slow pointer inside a cycle if one exists — and derive this from the fact that their gap grows by exactly 1 each step.
2. Derive the cycle-start-finding trick (reset one pointer to the head, advance both by one) from the distance equation relating the tail length, the cycle length, and the meeting point.
3. Contrast Floyd's fixed 2x speed ratio with Brent's power-of-two-phased approach, and state Brent's own claimed speedup (~36% over Floyd's, ~24% for Pollard's rho).
4. Apply the identical two-pointer machinery to two different ends: finding a linked list's middle in one pass, and finding an array's duplicate value by treating the array as an implicit linked list.

## Concrete worked instances (hand-verified, will be re-verified in examples.py)

**Cycle list** `L1`: values `1, 2, 3, 4, 5, 6`, node 6's next pointer rewired back to node 3 (value 3). Tail length a=2 (nodes 1,2), cycle length L=4 (nodes 3,4,5,6).
- Phase 1 (slow+1/fast+2, both start at node 1): t1 slow=2,fast=3; t2 slow=3,fast=5; t3 slow=4,fast=3 (5→6→3); t4 slow=5,fast=5 — meet at node value 5, after 4 steps.
- Phase 2 (reset slow to node 1, both +1): t1 slow=2,fast=6; t2 slow=3,fast=3 — meet at node value 3, the cycle start, after 2 steps (= a).

**Middle-of-list**, reusing algo.monster's own two instances exactly: `1,2,3,4,5` → middle 3 (odd); `1,2,3,4,5,6` → middle 4, the second of the two middles (even).

**Duplicate number** `nums = [1, 3, 4, 2, 2]` (n=4, length 5, values in [1,4]). Implicit pointer chain from index 0: 0→1→3→2→4→2→4→... Tail a=3 (indices 0,1,3), cycle {2,4}, length L=2, duplicate = index 2 (two incoming edges, from indices 3 and 4, both holding value 2).
- Phase 1 (slow=nums[slow], fast=nums[nums[fast]], from index 0): t1 slow=1,fast=3; t2 slow=3,fast=4; t3 slow=2,fast=4; t4 slow=4,fast=4 — meet at index 4, after 4 steps.
- Phase 2 (reset slow to index 0, both step by nums[x]): t1 slow=1,fast=2; t2 slow=3,fast=4; t3 slow=2,fast=2 — meet at index 2 = duplicate value 2, after 3 steps (= a).

**Brent's variant**, run on the same `L1` cycle list for a direct side-by-side: powers-of-two phase schedule (lam doubles 1→2→4), finds λ=4 (the true cycle length) directly in its main phase, then a short second phase finds μ=2 — contrasted step-by-step against Floyd's phase 1 + phase 2 function-evaluation count on the identical list.

## Reel storyboard (fig names map 1:1 to scenes.tsx components)

1. **OpeningProblem** (hook) — title: "A linked list with a loop — and no second pass, no extra memory allowed." A row of 6 boxes (1-6) with arrows; box 6's arrow bends back under the row into box 3, drawn last so the loop reveal lands on its own beat. Caption: naive cycle detection needs a hash set of every visited node — O(n) extra memory. The challenge: do it in O(1) space. Final frame: the full loop visible, hash-set idea crossed out.

2. **PredictMeeting** (predict, early) — title: "A slow marker and a fast marker both start at node 1. Will they ever land on the same node at the same time?" Options: Yes — they must (correct); No, the fast one just loops forever missing the slow one; Only if the cycle length is even; Can't tell without knowing where the cycle starts. Explain: the gap between them grows by exactly 1 every step, and since the gap lives inside a cycle of finite length, it must return to 0 (mod cycle length) — they are forced to collide, regardless of the particular lengths.

3. **FloydPhase1** — title: "The slow marker takes one step, the fast one takes two, until they land on the same node." Full 4-step trace of `L1` phase 1 (slow/fast table drawn, 2 tokens moving, the loop portion of the row highlighted once fast enters it). Takeaway: "The meeting point can be anywhere inside the cycle — it is almost never the cycle's start." Final frame: both markers on node 5, inside the cycle, clearly not at node 3.

4. **PredictCycleStart** (predict) — title: "Reset one marker to node 1. Move both one step at a time. Where will they meet now?" Options: At the cycle's start, node 3 (correct); Back where they just met, node 5; At node 1 again; Nowhere — they'll drift apart. Explain informally: the distance from the start to the cycle entrance and the distance still owed from the meeting point back around to the entrance are forced into step by the same modular relationship that made them meet in phase 1.

5. **FloydPhase2** — title: "Reset, then walk together: both markers land on the cycle's entrance at the same time." Full 2-step trace of phase 2 on `L1`, ending with both markers on node 3. Takeaway: "The same gap-growth argument that forced the first meeting also forces this one — onto the exact start of the cycle." Final frame: both markers on node 3, the arrow into the cycle highlighted.

6. **BrentVariant** — title: "Brent's variant finds the same answer with a different rhythm: hold, then leap in doubling blocks." Side-by-side on `L1`: Floyd's phase-1-then-phase-2 token count (20 function calls, hand-verified) vs. Brent's powers-of-two schedule (tortoise frozen at the start of each block of length 1, 2, 4,... while the hare runs ahead; tortoise jumps to the hare the moment the block ends; 15 function calls, hand-verified) — both landing on the same λ=4, μ=2. This one instance is shown only as a concrete illustration (fewer calls here), not as proof of a general percentage. Surprising number, stated as Brent's own average-case claim: his 1980 paper reports about 36% fewer steps than Floyd's on average, and about 24% faster factorization via Pollard's rho. Takeaway: "Same guarantee, fewer calls per step during the search phase — the 2x speed ratio was never the only way to force a meeting."

7. **MiddleOfList** — title: "The same two markers, now hunting a middle instead of a cycle." Reuse the slow+1/fast+2 shape on a 5-node list with no cycle; fast runs off the end, slow lands on node 3. Immediately show the 6-node case landing on node 4. Takeaway: "No separate counting pass needed — when the fast marker runs out of list, the slow one is already standing at the middle." Final frame: both instances side by side, slow marker on the correct middle in each.

8. **ImplicitLinkedList** — title: "An array can be its own linked list — and the same two markers find its one duplicate value." Draw `nums = [1,3,4,2,2]` as index boxes 0-4, each with an arrow to the index named by its value; the two incoming arrows into index 2 drawn in a highlight color once revealed. Run phase 1 (meet at index 4) then phase 2 (meet at index 2) exactly as in `L1`'s trace, same two-step shape. Takeaway: "No sorting, no hash set, no modifying the array — the identical cycle machinery, pointed at a different kind of 'next'." Final frame: both markers on index 2, labeled "duplicate = 2".

9. **Recap** — title: "One meeting-forced-by-a-growing-gap idea, four different payoffs." Four short cards: "detect a cycle" / "find where it starts" / "find a list's middle" / "find an array's one duplicate" (each label kept under 25 characters). Caption/handoff: "two pointers at fixed, different speeds found a cycle — next: two pointers that bound a window instead."

## Engagement arc
- Hook: step 1, the loop reveal with the O(n)-memory naive approach crossed out.
- Predicts: step 2 (within the first four steps) and step 4 — two predicts, required for a full topic.
- Surprising number: step 6, Brent's own ~36%/~24% claim.
- Takeaways: steps 3, 5, 6, 7, 8 (five, well past the minimum of three).
- Recap: step 9, pulling all four payoffs under one invariant.

## Narrator's line of thought (per step, beyond the on-screen description)
1. Why a hash set is the obvious first idea, and exactly which resource it spends that the fast/slow trick will refuse to spend.
2. Poses the question before revealing the answer; after the predict, explains the gap-growth argument in words ("every step, fast gets one node closer to lapping slow — and inside a finite cycle, 'closer' eventually means 'on top of'").
3. Flags the common wrong intuition directly: the meeting point feels like it should be special, but the walked trace shows it's just wherever the modular arithmetic happens to land them — node 5, not node 3.
4. Before the reveal, has the audience feel the symmetry: the fast pointer is already most of the way around another lap when it stops to wait for the reset pointer, and that "most of the way around" is exactly what the reset pointer still owes before the entrance.
5. Names the gap-growth argument's second use: the same logic, run from a different start, forces the second meeting onto the entrance specifically, not just onto the cycle generally.
6. Draws the contrast explicitly: Floyd's ratio is fixed and simple to state but wasteful; Brent trades a slightly fiddlier bookkeeping rule for fewer calls to the one thing that's actually expensive — evaluating the "next" function — and names where that payoff showed up historically (factoring large numbers).
7. Points out this is the first time in the topic the two pointers are not hunting a cycle at all — same shape, opposite goal: here running off the end is the win condition, not the problem.
8. Makes the reader see the array literally as a graph with one outgoing edge per node before running the identical machinery — the "aha" is noticing the implicit structure, not the algorithm itself, which hasn't changed since step 5.
9. Closes by naming the one thing that was constant across all four payoffs (forced collision from a fixed speed gap) and the one thing about to change (the next topic's two pointers won't have fixed speeds or a fixed gap at all).

## Post-notes headings
- **Internals**: the full distance-equation derivation of the cycle-start proof (`a = (y-2x)L - b`), worked symbolically, with `L1` plugged in as a check.
- **Lab**: run Floyd's, Brent's, and the duplicate-number variant against the hand-built instances in `examples.py`, and extend to a longer randomly generated cyclic list to confirm both algorithms report the same λ and μ.
- **Production**: cycle detection in real pointer-chasing code (object graphs with reference cycles, state machines that must not loop forever) and in `isinstance`-free Python `id()`-based cycle guards.
- **Frontier**: Pollard's rho (named, declared forward to Chapter 26) as the reason Brent's variant exists at all — a pseudorandom sequence modulo N, with a faster cycle-finder directly shortening a factorization attempt.
- **Where this goes next**: the next topic keeps two pointers but drops the fixed-speed, fixed-gap assumption entirely — a window with two independently moving ends.

## Examples to execute (examples.py)
- `has_cycle` / `find_cycle_start` (Floyd's, two-phase) run on `L1` (cycle) and on an acyclic 5-node list, asserting against the hand-derived trace above.
- `brent_cycle` run on the same `L1`, asserting it reports the identical λ=4, μ=2 as Floyd's, plus a function-evaluation counter compared against Floyd's count on the same instance.
- `middle_of_list` run on the 5-node and 6-node instances, asserting node values 3 and 4 respectively, cross-checked against a brute-force length-then-index approach.
- `find_duplicate` (implicit-linked-list Floyd's) run on `nums = [1, 3, 4, 2, 2]`, asserting duplicate = 2, cross-checked against a brute-force O(n^2) scan and against 20-30 randomly generated valid instances (length n+1, values in [1,n], exactly one value repeated).

## Bridge and handoff
- **Bridge** (from topic 81's handoff, verbatim): "Opposite ends and same-direction pointers both moved at the same speed; the next topic's two pointers move at different speeds on purpose."
- **Handoff** (to topic 83, per CHAPTER.md): "two pointers moving at different fixed speeds found a cycle; the next topic's two pointers bound a window that grows and shrinks instead."

## Concept ledger
- `introduces`: `floyd-cycle-detection`, `brent-cycle-detection`, `implicit-linked-list-cycle`.
- `uses`: `two-pointers-same-direction` (topic 81).
- `declared`: `pollard-rho` (Chapter 26 — named only, not built here).

## Claims list (claim → source)
1. Slow+1/fast+2 from the same start must meet inside a cycle if one exists → cp-algorithms "Tortoise and Hare Algorithm" (Step 1 + "Why does it work").
2. Resetting one pointer to the head and advancing both by 1 meets at the cycle's start → cp-algorithms (Step 2 + "Why does it work", the `a=(y-2x)L-b` derivation).
3. Brent's variant searches successive powers of two instead of a fixed 2x ratio, finds λ directly, and uses one function evaluation per step instead of three → Wikipedia "Cycle detection" § Brent's algorithm.
4. Brent's own paper claims ~36% faster than Floyd's on average and ~24% faster for Pollard's rho → Brent (1980) abstract; restated, same numbers, in Wikipedia "Cycle detection" § Brent's algorithm.
5. The same fast/slow shape finds a linked list's middle in one pass, landing on the second middle for even-length lists → algo.monster "876. Middle of the Linked List".
6. An array with n+1 values in [1,n] can be read as an implicit linked list via f(i)=nums[i], forced into a cycle whose entry is the duplicate value, solvable by the identical two-phase algorithm in O(n) time / O(1) space → AlgoMaster.io "Find the Duplicate Number", Approach 3.

## Changes from the chapter plan
None — this topic's scope, bridge, handoff, and concept ledger all match CHAPTER.md's entry for `dsa.fast-slow-pointers` exactly.

## Progress
- Research: done (5 sources fetched and verified via `sources.mjs check`; expert list of 12 items committed to `coverage.json`).
- Content plan: done (this file).
- Next: fact-check and red team (section 5), then complete `coverage.json`'s syllabus/sources/gapReview sections (section 6), then build every file (section 7).
