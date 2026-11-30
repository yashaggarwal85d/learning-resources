# Outline: dsa.dp-state-design

## Changes from the chapter plan

`CHAPTER.md` suggested "a small rod-cutting or climbing-stairs instance" for the worked example.
Built instead: **maximum sum of non-adjacent array elements** ("house robber"), an 8-element
array `[6, 2, 9, 4, 5, 8, 3, 7]`. Reason: the syllabus asks this topic to teach rolling arrays
*and* argmax reconstruction on the same example, and house-robber is the smallest classic DP
problem where both land cleanly — the transition looks back exactly two states (so a rolling
array is literally "remember the last two totals", the same shape as MIT 6.006's Fibonacci
space point), and the optimal answer is a genuine *subset* of indices, not just a count, so
reconstruction has something real to recover. Climbing-stairs' transition is identical in shape
but its "argmax" is trivial (there is nothing to choose, only to count), so it would not carry
the reconstruction clause. All values verified in `examples.py` by brute force over every valid
subset (`30`, from houses `0, 2, 5, 7`), independent of the DP and of the naive recursion.

## Learning outcomes

1. Recognize overlapping subproblems in a naive recursive solution and name why it is
   exponential.
2. Design a DP state and transition for a new 1D problem from scratch, including its base case
   and evaluation order.
3. Choose memoization or tabulation for a given problem's shape, and know their actual trade-off.
4. Roll a 1D table into O(1) space when the transition's dependency window is bounded — and know
   what that costs.
5. Reconstruct an optimal choice sequence, not just its value.

## Steps

### 1 · Opening — `NaiveBlowup`
**Title:** "A recursive rule that looks fine on paper takes sixty-seven calls to answer eight
houses — and the sixty-seventh call could have been free."
**Fig:** `NaiveBlowup`. On screen: the house-robber instance (8 bars, the chapter's values) and
the naive recursive call tree below it, nodes lighting up one at a time as `naive()` runs,
several nodes sharing the same house-index label lighting up more than once. **Moves:** `Draw`
the call tree edges as they're made; a running counter ticks up to 67; the final answer (30)
locks in. **Narrator's line of thought:** she doesn't read the tree, she asks why a problem on 8
numbers needs 67 steps to answer — the same sub-question (the best total starting from house 3,
say) gets asked by more than one branch, and each time it's re-derived from scratch. That
re-derivation is the whole disease dynamic programming cures.
**Body:** "Eight houses, one simple rule — skip this one or take it and skip the next — and the
naive recursion already asks the same question twice before it's done."

### 2 · PredictMemoize (predict, step index 1 — within the first four)
**Title:** "If every repeated question only had to be answered once, would sixty-seven calls
become eight?"
**Fig:** `PredictMemoize`. On screen: the same call tree, now with its repeated-house-index nodes
highlighted; the question posed as text. **Options:** (A, correct) "Yes — each distinct house
index needs its answer computed exactly once, so the real work is one pass over eight states"; (B)
"No — the recursion still has to visit every leaf of the tree, caching just skips re-adding them
up"; (C) "Only partway — caching helps but the tree's branching factor still doubles the cost
each level"; (D) "No — since the answer depends on choices made earlier, an earlier cached value
can go stale and has to be recomputed anyway." **Why each is tempting:** B/D are the two instincts
that come from thinking of memoization as a shortcut on the existing tree rather than a change in
what's being computed (the tree's shape isn't the point — the number of *distinct* nodes is); C
assumes exponential blowup can only be tamed partially.
**Answer:** "Yes. Eight houses means eight distinct subproblems, however many times the naive
recursion re-asks them — cache each one and the real work drops from the tree's size to the
table's size."

### 3 · StateTransition — `StateTransition`
**Title:** "State: which house are we deciding. Transition: skip it, or take it and skip the one
before."
**Fig:** `StateTransition`. On screen: the discipline named directly — state (an index i), the
transition formula `best(i) = max(best(i-1), value(i) + best(i-2))`, the base case (`best(0) =
value(0)`, `best(-1) = 0`). **Moves:** each piece of the discipline fades in as it's named,
the transition arrow drawn from state i to the two states it reads. **Narrator's line of
thought:** she names what makes this recursion a DP recursion rather than just a recursion —
overlapping subproblems (the same `best(i)` gets asked for by both `best(i+1)` and `best(i+2)`)
and optimal substructure (the best total overall is built only from best totals of smaller
prefixes, never from a non-optimal one).
**Takeaway:** "A DP recursion needs four decisions: what a state means, how its answer reads off
smaller states, where recursion stops, and what order makes that always already computed." (20
words)

### 4 · FillTable — `FillTable`
**Title:** "Filled left to right, each cell reads only the two cells already behind it."
**Fig:** `FillTable`. On screen: the 8-cell table, filled one cell at a time in index order, each
fill highlighting the one or two earlier cells it reads (`caramel`) and the option not taken
(`cinnamon`, shown faint). **Moves:** `Bar`/`Draw` filling left to right; final cell (30) locks
in bright. **Narrator's line of thought:** evaluation order is the fourth decision made concrete
— filling left to right works only because the transition never looks forward, and she names that
explicitly as the reason bottom-up needs no recursion at all once the order is fixed.
**Body:** "Every cell's value is settled before anything that needs it is computed — that's what
'evaluation order' means in practice."

### 5 · MemoVsTab — `MemoVsTab`
**Title:** "Same recurrence, read from both ends: cache it going down, or fill it coming up."
**Fig:** `MemoVsTab`. On screen: two small panels side by side — left, the recursive call tree
with a cache check at each call; right, the same table from step 4, filled bottom-up. **Moves:**
both animate in parallel to the same final answer. **Narrator's line of thought:** she states the
actual trade-off plainly — top-down only computes states the recursion actually visits and costs
call-stack depth; bottom-up needs the whole evaluation order decided first but has no recursion
overhead at all.
**Takeaway:** "Memoized recursion computes only the states visited; tabulation needs the full
order upfront but has no call overhead." (19 words)

### 6 · RollingArray — `RollingArray`
**Title:** "Every cell only ever reads the two before it — so only two cells ever need to exist."
**Fig:** `RollingArray`. On screen: the 8-cell table collapsing to two running cells as the fill
proceeds, the two surviving values sliding forward each step (an explicit visual echo of MIT
6.006's own Fibonacci space point — "remember the last two"). **Moves:** cells behind the
two-wide window fade to `taupe` then vanish as the window slides. **Narrator's line of thought:**
she names the general rule, not just this instance — space collapses to the transition's
dependency window, here two cells, giving constant space instead of linear.
**Takeaway:** "When a transition only looks back a bounded distance, the table collapses to that
same bounded width." (16 words)

### 7 · PredictReconstruction (predict, step index 6)
**Title:** "The rolled version still returns thirty. Can it still say which four houses?"
**Fig:** `PredictReconstruction`. On screen: the two surviving cells from step 6, the dropped cells
greyed out behind them; the question posed as text. **Options:** (A) "Yes — the two surviving
cells still encode enough to walk the choices back"; (B, correct) "No — reconstructing which
houses needs the dropped cells, so rolling the array and reconstructing the choice are in direct
tension"; (C) "Yes, but only if the array happens to be sorted"; (D) "No — rolling the array loses
the total itself, not just the choices." **Why each is tempting:** A assumes "the answer is still
right" means "everything about how we got it is still available"; D overstates the loss (the
value survives; the path doesn't); C is a plausible-sounding but irrelevant condition.
**Answer:** "No. The decision at house 5, say, needed the table's value at house 3 — once that
cell is gone, there is nothing left to walk back to."

### 8 · Reconstruction — `Reconstruction`
**Title:** "Keep the full table, and the choice at every house reads straight off it."
**Fig:** `Reconstruction`. On screen: the full 8-cell table from step 4, a traceback arrow walking
backward from the final cell, lighting up exactly the cells that were "taken" (`caramel`) versus
"skipped" (`taupe`), landing on houses 0, 2, 5, 7. **Moves:** the traceback arrow steps backward
one decision at a time; the four chosen houses highlight together at the end. **Narrator's line
of thought:** she names the generic strategy directly — keep the decision that achieved each
state's value, then walk those decisions back from the end, exactly the "decision space depends
on recursion" rule stated in Erickson's own lecture notes.
**Takeaway:** "Reconstruction needs the decision that produced each state's value, walked
backward from the final one." (15 words)

### 9 · Recap — `Recap`
**Title:** "State, transition, base case, evaluation order — four decisions, and every table in
this chapter is the same four decisions answered differently."
**Fig:** `Recap`. On screen: the four-decision discipline listed once more, beside a small
preview of the chapter's next problem (knapsack's two-dimensional table, drawn faint). **Moves:**
each of the four decisions and their one-line statement fade in in sequence.
**Body:** "Four decisions, reused on every DP table from here on: what's a state, how does it
read off smaller ones, where does it stop, and what order keeps that always already true."

## Engagement arc

- Hook (step 1): a real, countable blow-up (67 calls for 8 houses), not an abstract claim.
- Predicts within and after the first four steps: step 2 (index 1) and step 7 (index 6) — two
  full-topic predicts, satisfying the ≥2 requirement with one inside the first four steps.
- Surprising number: step 1's 67 calls for only 8 inputs; step 6's collapse to exactly 2 cells.
- Takeaways: steps 3, 5, 6, 8 (four, all ≤20 words).
- Recap (step 9) restates the four-decision discipline and previews the next topic's harder
  table.

## Narrator's line of thought — see each step above; none reads the step's own body caption.

## Post-notes outline (`post-notes.md`)

- **Outcomes:** restate the five learning outcomes.
- **Internals:** the full exchange-argument-free justification of optimal substructure (why
  "best(i) is built only from best(i-1)/best(i-2), never from a worse choice at either" is a
  genuine induction, not an assumption); the subproblem-dependency-DAG view and why a cycle in
  that DAG (shown via the chapter's tiny 3-node negative-cycle example) breaks memoization outright
  rather than just slowing it down.
- **Lab:** re-run `examples.py` on a different array the reader can edit, and time the naive
  recursion against tabulation as n grows past ~30 (where the naive version becomes impractically
  slow) — the real, measured version of the exponential-vs-polynomial claim.
- **Production:** "guessing" as Erickson's and MIT 6.006's shared design move (enumerate a small
  number of candidates for an unknown piece of a solution, like the last edge of a shortest path,
  and take the best) — the move every later DP topic in this chapter actually performs when
  choosing its transition.
- **Frontier:** where this chapter goes next in the state shapes it introduces — 2D tables over a
  sequence and a capacity (knapsack), 2D tables over two sequences (edit distance), interval
  tables — and, briefly, that bitmask and digit DP (skipped this syllabus) are the same discipline
  with a state space built from subsets or digit positions instead.
- **Where this goes next:** "DP speed-ups: convex hull trick and friends" and "DP on trees and
  DAGs"/"Bitmask DP"/"Digit DP" (all skipped in this syllabus pass, named once here with why).

## Examples to execute (`examples.py`)

- Naive recursion call count (67 for n=8) and answer (30).
- Brute-force cross-check over all valid non-adjacent subsets (independent of DP): 30, houses
  (0, 2, 5, 7).
- Memoized version: exactly 8 distinct states cached, same answer.
- Tabulated version: full table `[6, 6, 15, 15, 20, 23, 23, 30]`.
- Reconstruction from the full table: houses (0, 2, 5, 7), matching brute force exactly.
- Rolling-array version: O(1) space, same final answer (30), explicitly shown to be unable to
  reconstruct (no full table survives).
- A tiny 3-node negative-cycle graph demonstrating why evaluation order must be acyclic.

## Claims list

| Claim | Source |
|---|---|
| Naive Fibonacci-shaped recursion is exponential because subproblems overlap | Erickson CS473 L7; MIT 6.006 L19 |
| Memoization makes the real cost (number of distinct subproblems) × (time per subproblem) | MIT 6.006 L19 |
| Bottom-up tabulation is "the same computation... unrolled", in a topological-sort order of the subproblem DAG | MIT 6.006 L19 |
| A memoized recursion can fail (infinite time) if the subproblem dependency graph has a cycle | MIT 6.006 L19 |
| Space can be reduced to O(window) when the transition's dependency window is bounded (Fibonacci's "last 2") | MIT 6.006 L19 |
| The generic reconstruction strategy is: keep the decision at each state, then replay the decisions from the end | Erickson CS473 L8 |
| "Dynamic programming" the name has a documented bureaucratic, not technical, origin (Bellman/Rust 2006 anecdote) | MIT 6.006 L19 |
| "Guessing" (enumerate a small number of candidates for an unknown piece, take the best) is a named general DP design move | MIT 6.006 L19 |
| The house-robber instance's optimal value (30, houses 0/2/5/7) is independently verified by brute force | `examples.py`, computed, not assumed |

## Bridge / Handoff

**Bridge** (from topic 73, verbatim): "Huffman's exchange argument answers one specific question
about one specific shape of problem: a tree built by always combining the two lightest pieces.
Most hard problems don't come with any such trick, and no exchange argument can be found for
them, which is exactly what happened with knapsack a topic ago. What those problems need instead
is a way to build the answer out of answers to smaller versions of the same problem, kept around
so they are never recomputed. State, transition, base case, evaluation order. DP state design,
next."

**Handoff** (to topic 75, verbatim per `CHAPTER.md`): "The discipline just taught, aimed at the
exact problem greedy lost on two topics ago." Drafted in full: "Four decisions, on one array,
already beat brute force by a mile. The chapter's very first greedy failure — a knapsack where
the best-ratio item wasn't part of any optimal answer — is still sitting there unsolved. Same
four decisions, aimed at it directly. Knapsack and coin change, next."

## Concept ledger

- **Introduces:** `optimal-substructure`, `overlapping-subproblems`, `dp-state-transition`,
  `memoization-vs-tabulation`, `rolling-array`, `argmax-reconstruction`.
- **Uses:** `recurrence-relations`, `recursion-tree`, `big-o-theta-omega`.
- **Declared:** none.

## Pre-notes terms (draft for `pre-notes.md`)

- Recursion and the call stack (assumed, not retaught).
- An array/table indexed by position (assumed).
- Big-O notation (assumed, already live).
- What "exponential" versus "polynomial" running time means in scale, not just in symbol (a
  primer, since step 1's hook leans on the distinction before this topic itself formalizes it).

## Progress

Research, content plan, examples.py (verified via brute force + naive-recursion cross-check) done.
Next: fact-check pass, coverage map completion, then build `reel.tsx`/`scenes.tsx`.
