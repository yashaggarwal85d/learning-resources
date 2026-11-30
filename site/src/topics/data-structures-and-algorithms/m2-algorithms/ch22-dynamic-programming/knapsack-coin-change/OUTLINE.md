# Outline: dsa.knapsack-coin-change

## Changes from the chapter plan

None. This topic follows `CHAPTER.md`'s entry for topic 75 exactly: it reopens topic 72's own
counter-example (items A/B/C weight 6/5/5, value 30/21/21, capacity 10) as the hook, teaches 0/1,
unbounded, and bounded knapsack as three variants of one table, teaches coin change (count vs
minimum) as the same table shape read two ways, and declares pseudo-polynomial time forward to
Chapter 33 rather than proving it here.

## Learning outcomes

1. Write the 0/1 knapsack state and transition, and say why its rolled array must walk capacity
   backward.
2. Write the unbounded-knapsack transition as a one-line change from 0/1's (same row instead of
   the row before), and the bounded-knapsack transition as unbounded capped by a per-item count.
3. Solve coin change for both "fewest coins" and "number of ways" from the same table shape, and
   explain why the loop order over coins and amount matters for the second one.
4. State in one sentence why an O(nW)-time algorithm being pseudo-polynomial does not contradict
   knapsack's NP-hardness.

## Reel steps

### 1 · GreedyRecap — `GreedyRecap`
**Title:** "Greedy reached thirty here. A table that tracks every capacity, not just a sorted
order, reaches forty-two."
**Fig:** `GreedyRecap`. On screen: topic 72's own three items (A weight 6 value 30, B weight 5
value 21, C weight 5 value 21), capacity 10, with greedy's answer (30, item A alone) shown first,
then the number 42 appearing beside it, unexplained. **Moves:** items fade in, greedy's pick
highlights and locks at 30, then 42 draws in beside it without yet showing how. **Narrator's line
of thought:** she names this as the same instance, not a new one — the chapter's open problem,
still unsolved, closing in one topic.
**Body:** "The exact instance exchange arguments couldn't fix: three items, one capacity, and a
greedy rule that leaves twelve units of value on the table."

### 2 · PredictReachesOptimum — `PredictReachesOptimum`
**Title:** "Does a table that tracks every capacity actually reach forty-two, or does it get stuck
near thirty too?"
**Fig:** `PredictReachesOptimum`. On screen: the predict question frame.
**Predict:**
- "Yes — it reaches 42, because the table enumerates every feasible combination of items and
  capacities, not just one sorted order" (correct)
- "No — DP only helps when the mistake is a near-miss tie, and this isn't a tie, so it's stuck at
  30 too"
- "Only partway — DP checks more combinations than greedy but not literally every one, so it lands
  somewhere between 30 and 42"
- "Yes, but only because this instance has just three items small enough to check by hand anyway"
**Explain:** The table's state is literally "every reachable (items-considered, capacity-used)
pair" — not a shortcut over the search space, the whole thing, just computed without repeating
work. For three items that's a handful of cells; the same table shape scales to thousands of items
without re-deriving anything.
**Narrator's line of thought:** she frames the predict around what the state actually ranges over
— capacity, not just a prefix — before resolving it.

### 3 · StateAndTable — `StateAndTable`
**Title:** "State: how many items considered and how much capacity used. Transition: skip this
item, or take it and use less capacity."
**Fig:** `StateAndTable`. On screen: the 2D table f(i, j) (item index i, capacity j), with the 0/1
transition formula and the two cells a filled cell reads (the row above, same column; the row
above, column minus this item's weight).
**Moves:** the table's axes draw in, then one cell's two incoming reads highlight.
**Narrator's line of thought:** she names this a new state shape — two numbers, not one, same
discipline from topic 74 (state, transition, base case, evaluation order) reused on a table
instead of an array.
**Takeaway:** "Knapsack's state is two numbers — how many items, how much capacity — read off a
smaller row or a smaller capacity, never both at once." (18 words)

### 4 · TableReachesFortyTwo — `TableReachesFortyTwo`
**Title:** "Filled all the way, the last cell reads forty-two — exactly where greedy stopped at
thirty."
**Fig:** `TableReachesFortyTwo`. On screen: the full filled table for A/B/C at capacity 10, the
final cell (42) highlighted, with B and C's rows marked as the cells that produced it.
**Moves:** the table fills row by row; the final cell locks in with a caramel highlight tracing
back through B and C's rows.
**Narrator's line of thought:** she closes the loop the hook opened — this is the same 42 the
brute-force check over every subset reaches, not a new number.
**Takeaway:** "The same instance greedy got wrong, solved exactly: forty-two, through items B and
C, matching brute force." (16 words)

### 5 · PredictDirectionFlip — `PredictDirectionFlip`
**Title:** "Flip the one line that walks capacity backward to walk it forward instead. What
changes?"
**Fig:** `PredictDirectionFlip`. On screen: the rolled one-row 0/1 code, with the capacity loop's
direction highlighted; two outcomes side by side (one copy of each item vs. items reusable),
unlabeled.
**Predict:**
- "A bug — forward iteration corrupts the table and the answer comes out wrong"
- "Exactly the unbounded-knapsack algorithm — forward iteration lets a newly updated cell feed
  into itself, which is 'take this item again'" (correct)
- "The bounded-knapsack algorithm, since forward iteration limits how many times an item can be
  reused"
- "No difference — the direction capacity is walked in doesn't affect this transition"
**Explain:** Every other line is identical. Walking backward guarantees `f[j - w]` still holds
last item's value when it's read (so each item counts once); walking forward lets a cell already
updated for the current item feed into a later cell for the same item — exactly "this item may be
taken again," which is unbounded knapsack's whole rule.
**Narrator's line of thought:** she treats this as the surprising fact it is — two entire
algorithms, one line apart — before showing the two different answers it produces.
**Takeaway:** "0/1 and unbounded knapsack's rolled code differ in exactly one line: which
direction the capacity loop walks." (16 words)

### 6 · DirectionFlipResult — `DirectionFlipResult`
**Title:** "Backward: twenty-one, one of each. Forward: twenty-four, reusing one item twice."
**Fig:** `DirectionFlipResult`. On screen: items X (weight 4, value 10), Y (weight 3, value 7), Z
(weight 2, value 4), capacity 10; two small result panels, one per direction, with the chosen
items/counts shown.
**Moves:** both panels fill in parallel from the identical starting code; the forward panel's
extra copy of one item highlights.
**Narrator's line of thought:** she names which item gets reused and why that specific combination
beats taking each item once.
**Body:** "Backward walks to twenty-one, one of X, Y, and Z. Forward walks to twenty-four — the
same items, one of them taken twice."

### 7 · BoundedCount — `BoundedCount`
**Title:** "Capped at a count per item, the same transition just enumerates how many copies to
take."
**Fig:** `BoundedCount`. On screen: items P (weight 3, value 5, up to 2), Q (weight 4, value 6, up
to 1), R (weight 2, value 3, up to 3), capacity 7; the transition formula enumerating count 0
through the cap.
**Moves:** the enumeration over counts for one item highlights, then the final optimum (11) locks
in.
**Narrator's line of thought:** she names this as unbounded capped by a count — not a fourth
discipline, the third variant of the same table.
**Takeaway:** "Bounded knapsack is unbounded knapsack with a per-item count cap — the same table,
a capped enumeration." (15 words)

### 8 · CoinChangeTwoWays — `CoinChangeTwoWays`
**Title:** "The same table, read for the fewest coins or for how many ways — not two different
algorithms."
**Fig:** `CoinChangeTwoWays`. On screen: coins {1, 3, 4}, amount 6; two small panels sharing one
amount axis — minimum coins (reaching 2, via 3+3) and number of ways (reaching 4) — plus a third,
faint panel showing the wrong-loop-order count (9) crossed out.
**Moves:** the minimum-coins panel fills and locks at 2; the ways panel fills and locks at 4; the
wrong-order panel briefly ticks up past 4 before being struck through.
**Narrator's line of thought:** she names the aggregation as the only thing that changed (min
instead of sum), then calls out the loop-order trap by name — coin type outer, amount inner, or
the count silently becomes "ordered sequences" instead of "combinations."
**Takeaway:** "Minimum coins takes the min over choices; counting ways sums them — same table,
one changed aggregation." (15 words)

### 9 · Recap — `Recap`
**Title:** "0/1, unbounded, bounded, coin change — one table, four questions, and a running time
that is polynomial in the wrong thing on purpose."
**Fig:** `Recap`. On screen: the four variants named in one list, plus a line naming
pseudo-polynomial time: O(nW) is polynomial in the numeric value of W, not in the bits needed to
write it down — which is exactly why it doesn't contradict knapsack's NP-hardness (declared
forward to Chapter 33, not proved here).
**Moves:** each variant fades in in turn; the pseudo-polynomial line draws in last, with a faint
preview of the next topic's two-sequence table.
**Narrator's line of thought:** she states the non-contradiction plainly, in the one sentence this
topic owes it, and hands off.
**Body:** "State, transition, base case, evaluation order — the same four decisions, now on a table
indexed by item and capacity instead of just position."

## Engagement arc

- Hook (step 1): the exact unsolved instance from two topics ago.
- Early prediction (step 2, within the first four steps): does the table actually reach 42.
- Surprising number: one line flipped changes the answer from 21 to 24 (step 5's predict, step 6's
  reveal).
- Takeaways: steps 3, 4, 5, 7, 8 (five, well over the three-minimum for a full topic).
- Recap (step 9): all four variants in one list, with the pseudo-polynomial non-contradiction
  stated once and handed off.

## Post-notes headings

- **After this topic you can** — the four outcomes above.
- **Into the internals** — why the rolled array's direction is the entire difference between 0/1
  and unbounded (the dependency on "already updated this round" vs "not yet"); the bounded
  knapsack's naive enumeration cost and a one-line note that binary-grouping/monotone-queue
  optimizations exist but are out of scope; the coin-change loop-order trap worked through fully
  (why outer-coin/inner-amount counts combinations, why the reverse counts sequences).
- **Build, break, measure** — extend `examples.py`'s coin set and amount, and extend the bounded
  example's counts, confirming the DP still matches brute force as the instance grows past what
  brute force can check in reasonable time.
- **In production** — resource-allocation schedulers (CPU/memory bin-packing-adjacent knapsack
  variants), a real "making change" system (vending machines, point-of-sale) using the minimum-
  coins DP, and a load-balancer or capacity-planning tool using the bounded variant.
- **The frontier** — multi-dimensional knapsack (two or more resource constraints at once, out of
  scope); the subset-sum special case; preview that Chapter 33 will prove the NP-hardness and the
  pseudo-polynomial distinction this topic only names.
- **Where this goes next** — names topic 76 (Edit distance and LCS) and the chapter's skipped
  syllabus items, if any remain unassigned to this topic.

## Examples to execute

`examples.py`: 0/1 knapsack table and rolled array on topic 72's instance (cross-checked against
brute force over every subset); the direction-flip demonstration on a second instance (one copy
each vs. reusable, cross-checked against a recursive brute force); bounded knapsack (cross-checked
against brute force over every count combination); coin change minimum and ways (cross-checked
against brute force, plus the wrong-loop-order variant shown to overcount).

## Claims table

| Claim | Source |
|---|---|
| 0/1 knapsack state/transition, f(i,j)=max(f(i-1,j), f(i-1,j-w)+v) | cp-algorithms.com, "Knapsack Problem" |
| Rolled 0/1 array must walk capacity decreasing | cp-algorithms.com, "Knapsack Problem" |
| Unbounded knapsack transition reads the same row, f(i,j)=max(f(i-1,j), f(i,j-w)+v) | cp-algorithms.com, "Knapsack Problem" |
| Rolled unbounded array must walk capacity increasing — the one difference from 0/1 | cp-algorithms.com, "Knapsack Problem" |
| Bounded knapsack enumerates counts 0..k_i per item | cp-algorithms.com, "Knapsack Problem" |
| Change-making is a special case of knapsack | Wikipedia, "Change-making problem" |
| Change-making is weakly NP-hard but pseudo-polynomial-time solvable by DP | Wikipedia, "Change-making problem" |
| Minimum-coins DP runs in O(nW) | Wikipedia, "Change-making problem" |
| Topic 72's instance: greedy reaches 30, true optimum 42 via B+C | `dsa.exchange-arguments-matroids`'s own `examples.py` (re-stated, not recomputed) |
| Direction-flip result (21 vs 24), bounded result (11), coin-change results (2, 4, 9) | this topic's own `examples.py`, cross-checked against brute force |

## Bridge and handoff

**Bridge** (from topic 74's handoff, verbatim): "Four decisions, on one array, already beat brute
force by a mile. The chapter's very first greedy failure — a knapsack where the best-ratio item
wasn't part of any optimal answer — is still sitting there unsolved. Same four decisions, aimed at
it directly. Knapsack and coin change, next."

**Handoff** (to topic 76): "The table was one sequence against a capacity. The next table is two
sequences against each other."

## Concept ledger

- `introduces`: `knapsack-dp`, `pseudo-polynomial-dp`, `coin-change-dp`.
- `uses`: `dp-state-transition`, `memoization-vs-tabulation`, `rolling-array`, `pseudo-polynomial`,
  `exchange-argument`.
- `declared`: none beyond naming Chapter 33's own pseudo-polynomial-vs-NP-hardness topic, which
  this topic points at rather than re-proving.

## Pre-notes terms (draft)

- Topic 72's knapsack counter-example (items A/B/C, weight 6/5/5, value 30/21/21, capacity 10) and
  what "value density"/ratio meant there — linked, not re-explained.
- `pseudo-polynomial` (already a live concept id from Chapter 1 topic 1) — named, not re-taught.

## Progress

Research done (`SOURCES.md`, 21 quotes checked, 0 problems); expert list written before planning
(`coverage.json` → `expert`); `examples.py` built and verified (`python3 examples.py`: "All
assertions passed."); this `OUTLINE.md` storyboard complete. Next: fact-check/red-team pass, then
finish `coverage.json`'s `syllabus`/`sources` `at` mappings against the real step titles above,
then build every remaining file.
