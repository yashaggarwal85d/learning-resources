# Outline: dsa.interval-dp-matrix-chain

## Learning outcomes
1. Write the interval-DP transition and its length-increasing evaluation order from scratch: a
   table indexed by an interval [i,j], every cell computed from strictly shorter sub-intervals.
2. Solve matrix-chain ordering and optimal-BST placement as two instances of the exact same shape
   — a split point (matrix chain) and a root choice (optimal BST) play the identical role.
3. State what monotonicity property Knuth's speed-up exploits (opt(i,j-1) <= opt(i,j) <=
   opt(i+1,j)) and why restricting the inner split search to that range is safe, not a heuristic.

## Running examples
- **Matrix-chain hook instance:** the three matrices from Wikipedia's own worked example — 10x30,
  30x5, 5x60 — reused exactly so the reel's two parenthesization costs (4,500 vs 27,000) are
  independently checkable against the source.
- **Matrix-chain table instance:** a fourth matrix (5x60 -> 60x10) is appended to give the DP table
  more than one interval length to fill: DIMS = 10, 30, 5, 60, 10 (four matrices, A1..A4).
- **Optimal-BST instance:** FREQ = 4, 2, 6, 3 (four keys' access frequencies), small enough to draw
  the full E/W/root tables for.
- **Knuth speed-up instance:** the same FREQ values for the first (correctness) check, then a
  60-element synthetic weight array for the split-count comparison, since the restricted-range
  saving is an asymptotic effect too small to see on a 4-element table.

## Reel steps (storyboard)

### Step 1 — OpeningProblem (hook)
- `fig`: the three matrices (10x30, 30x5, 5x60) drawn as labeled boxes A, B, C; two parenthesizations
  drawn side by side below them, (AB)C and A(BC), each with its running scalar-multiplication count
  ticking up as its two multiplications are drawn.
- Visual idea: this is topic 73's own closing question, restated as a hook — the same three
  matrices, multiplied in two different but equally valid orders, costing wildly different
  amounts, before any table appears.
- On screen: the three boxes draw in; (AB)C's count ticks to 1,500 then 4,500; A(BC)'s count ticks
  to 18,000 then 27,000.
- Final frame: both final counts sitting side by side, 4,500 beside 27,000, six times apart.
- Caption point: multiplying the same three matrices, in a different but equally valid order, can
  cost six times as much — so which order is cheapest, and how would you find it without trying
  every order?

### Step 2 — PredictOptimalSplit (prediction, within first 4 steps)
- `fig`: the four-matrix chain DIMS (A1..A4, dims 10x30, 30x5, 5x60, 60x10) drawn as four boxes,
  with three candidate split points marked between them.
- Question: to multiply all four matrices as cheaply as possible, where should the first split
  (into two sub-chains, each multiplied out, then combined) go?
- Options: between A1 and A2; between A2 and A3 (correct — splits into (A1A2) and (A3A4));
  between A3 and A4; it never matters, every split costs the same (wrong — tempts by assuming
  associativity means "no cost difference", confusing *correctness* of the result with its *cost*).
- Beat: the four boxes sit still with the three split points marked, inviting a guess before any
  table is built.
- Takeaway: *none yet — answered in step 3's reveal.*

### Step 3 — FillTheTable
- `fig`: the m[i,j] table over DIMS, a staircase grid indexed by interval, filled one diagonal
  (interval length) at a time; one cell's fill is zoomed in, showing every split point k it
  compares before settling on its minimum.
- Visual idea: name the state shape itself — a table indexed by an *interval* of the chain, not a
  single position — and the evaluation order that makes it work: shortest intervals first, so a
  transition's two pieces are always already filled.
- On screen: length-1 diagonal (all zero) fills first; then length-2, length-3, length-4
  diagonals fill in order; the final cell m[1,4]'s fill zooms in, drawing `caramel` lines to the
  two split halves it's comparing and a `cinnamon` line to the rejected split, settling on the
  winning split (between A2 and A3, confirming step 2).
- Final frame: the full table filled, the winning split from m[1,4] traced in `caramel`.
- Takeaway: "The table is indexed by an interval, not a position, and filled shortest-interval
  first — so every split a cell needs is already sitting in the table."

### Step 4 — Reconstruction
- `fig`: the four matrices redrawn with the recorded split points walked recursively, building up
  the full parenthesization as nested boxes.
- Visual idea: the split that won at each interval, stored alongside its cost, is enough to
  rebuild the actual parenthesization — not just its cost — by recursing on the two halves the
  same way the table itself was filled.
- On screen: starting from the full chain, the top-level split draws two sub-boxes; each
  sub-box's own recorded split (if any) draws its own nested boxes, until every matrix is its own
  leaf box.
- Final frame: the fully nested parenthesization, matching the optimal cost found in step 3.
- Takeaway: "The table gives the cost. The split recorded at each cell, walked the same way the
  table was filled, gives the actual parenthesization."

### Step 5 — OptimalBST
- `fig`: four keys drawn as a row of boxes labeled with their access frequencies (FREQ); an E[i,j]
  table over the same kind of interval grid as step 3, but now each cell's choice is which key
  becomes the sub-tree's root rather than where to split a chain.
- Visual idea: name the exact correspondence — the same interval-DP shape, the same
  length-increasing fill order, with a *root choice* now playing the role a *split point* played
  in matrix-chain. The cost combined at each cell is the sub-interval's total access weight, not a
  multiplication count.
- On screen: the same staircase fill animation as step 3, reused beat for beat, but each cell now
  tries every candidate root r instead of every split k; the final cell's root choice highlights.
- Final frame: the full E/root table filled, the chosen root for the whole key range highlighted.
- Takeaway: "Same shape, new meaning: a root choice instead of a split point, an access weight
  instead of a multiplication count."

### Step 6 — PredictBSTRoot (second prediction, later in the reel)
- `fig`: the four keys and their frequencies (4, 2, 6, 3) shown plain, without the table.
- Question: to minimize expected search cost over these four keys, which key should be the whole
  tree's root?
- Options: the first key (frequency 4); the third key (frequency 6, correct — the most frequently
  accessed key is a strong, though not guaranteed-in-general, candidate for the root here); the
  key with the lowest frequency (wrong — tempts by inverting the intuition); it doesn't affect
  expected cost, only the tree's shape does (wrong — conflates shape with the frequency-weighted
  cost the shape produces).
- Beat: the four keys sit still, inviting a guess before step 5's table (already shown) is
  revisited for the answer.
- Takeaway: *none yet — answered by step 5's own final frame, revisited.*

### Step 7 — NaiveCost
- `fig`: the DP table's O(n^2) cells drawn as a grid, each cell's own O(n) split/root scan drawn
  as a small sweeping bar across it; the three multiply out visually (n^2 cells times n work each).
- Visual idea: name the naive cost honestly before showing the fix — O(n^2) intervals, each doing
  an O(n) scan over every split point, is O(n^3) total; this is the baseline the DP already beats
  exhaustive search on, but it is not yet the final word.
- On screen: the grid of cells draws in; a sweeping bar animates across a sample of cells,
  visibly repeating the same width of work at every cell regardless of the interval's position.
- Final frame: the full grid with its per-cell sweep, captioned with the O(n^3) total.
- Takeaway: "O(n^2) intervals, each scanning O(n) split points: O(n^3) total — the cost this
  topic's speed-up targets next."

### Step 8 — KnuthSpeedup (SpeedUp)
- `fig`: the same grid as step 7, but now each cell's scan is narrowed to a short `caramel` range
  bounded by two arrows pulled from its already-filled neighbors (opt(i,j-1) and opt(i+1,j)); a
  side-by-side split-point counter races the naive full-row scan against the narrowed scan on a
  larger synthetic chain.
- Visual idea: name the monotonicity property plainly — the optimal split point can only move
  one way as either end of the interval moves — and show, not just state, that restricting the
  search to between the two neighboring optimal splits still finds the same answer, while
  checking far fewer candidates.
- On screen: each cell's scan range narrows to the arrowed window; a running counter ticks up
  split-checks for the naive sweep and the narrowed sweep side by side on the 60-element instance,
  the narrowed counter finishing far lower.
- Final frame: both final counts, the narrowed count under a tenth of the naive one, same answer.
- Takeaway: "opt(i,j-1) <= opt(i,j) <= opt(i+1,j): the optimal split can only move one way, so the
  inner search shrinks from O(n) to a window that totals O(n^2) over the whole table."

### Step 9 — Recap
- `fig`: a four-card recap strip: interval DP's shape (table indexed by interval, filled
  shortest-first), matrix-chain order, optimal BST, Knuth's speed-up.
- On screen: each card flips in with a one-line label.
- Final frame: all four cards, with a closing line naming the next topic (backtracking and
  pruning).
- Caption point: one table shape, filled in the same order every time, answers two differently
  dressed-up problems — and a monotonicity property, once proven, turns its cubic cost quadratic.

## Narrator's line of thought (beyond the caption, per step)
1. Restates topic 73's own closing question as this topic's hook, naming it explicitly as "the
   question left open two topics ago" rather than a fresh problem.
2. Asks for a guess on the split point before any table is drawn, naming why the wrong options are
   tempting (confusing "every parenthesization gives the same product" with "every parenthesization
   costs the same").
3. Narrates the state shape as a genuinely new idea compared to every earlier DP topic in the
   chapter: "an interval, not a position" — and ties the fill order directly to why it's safe
   (every split a cell needs is a strictly shorter interval, already filled).
4. Narrates the reconstruction as "the same idea you've already seen" (an argmax path, walked
   recursively) rather than a new technique — just applied to a tree-shaped choice instead of a
   straight-line one.
5. States the correspondence to matrix chain explicitly and names exactly what changed (root
   instead of split, weight instead of multiplication count) and what didn't (the shape, the fill
   order).
6. Poses the BST-root guess, then explicitly resolves it by pointing back at step 5's own table
   rather than introducing new material — ties the two predict steps together.
7. Names the O(n^3) cost honestly, crediting it as already a huge win over brute-force
   parenthesization (the Catalan-number count named in post-notes, not spoken as a digit here)
   before promising a further speed-up.
8. States the monotonicity property by name (Knuth's), explains why it is "a property to prove
   about the cost function, not something assumed for free" (naming the quadrangle inequality in
   post-notes, kept off the main reel's spoken numbers), and lets the side-by-side counter make
   the saving visible rather than just asserting "it's faster."
9. Closes with the four-card recap and names the next topic by its real subject (backtracking
   with pruning, for a state space the size of the output itself), not just "next topic."

## Post-notes headings
- **outcomes**: restate the three learning outcomes.
- **internals**: the quadrangle inequality (C(a,c) + C(b,d) <= C(a,d) + C(b,c) for a<=b<=c<=d) as
  the sufficient condition that guarantees Knuth's monotonicity holds, with the telescoping-sum
  argument for why the total restricted-range work across the whole table is O(n^2), not O(n^3).
- **lab**: run `examples.py`'s matrix-chain and optimal-BST DPs against brute force on random
  instances, and the Knuth-vs-naive split-count comparison on a larger synthetic instance.
- **production**: the Catalan-number count of parenthesizations named here as the brute-force
  alternative this DP avoids; compiler and database query optimizers that solve a matrix-chain-
  shaped join-ordering or expression-ordering problem in practice.
- **frontier**: the convex hull trick and the general Knuth–Yao speedup family as the broader
  class this topic's O(n^2) result belongs to (named, not built, per the chapter's skip list);
  DP on trees/DAGs and bitmask/digit DP named as pointers to the other state shapes this chapter's
  skip list leaves out.
- **next**: hands off to `dsa.backtracking-pruning` (Chapter 23).

## Examples to execute (`examples.py`)
- `matrix_chain_dp(dims)` / `matrix_chain_brute(dims)`: the interval-DP table and a brute-force
  enumeration of every parenthesization, asserted equal on the chapter's DIMS instance, on the
  Wikipedia 3-matrix instance (matching 1,500 / 9,000 / 4,500 exactly, and confirming A(BC)'s
  27,000 is worse), and on 30 random instances.
- `build_parenthesization(s, i, j, names)`: walks the recorded split table into the actual nested
  parenthesization string, asserted to match `((AB)C)` on the 3-matrix instance.
- `optimal_bst_dp(freq)` / `optimal_bst_brute(freq)`: the interval-DP table and a brute-force
  enumeration of every BST shape, asserted equal on FREQ and on 30 random instances.
- `naive_range_dp_with_opt(cost_fn, n)` / `knuth_range_dp(cost_fn, n)`: the naive O(n^3) and
  Knuth's O(n^2) range DP, asserted to produce identical dp tables on FREQ, and, on a 60-element
  synthetic instance, asserted to check under a tenth as many split points.

## Bridge and handoff
- **Bridge** (from `dsa.longest-increasing-subsequence`, verbatim): "Every DP topic so far has had
  a one-dimensional state (a single index, or a pair of indices over two sequences); the next
  topic's state is a whole interval."
- **Handoff** (to `dsa.backtracking-pruning`, verbatim, per that chapter's own opening): "A table
  helps when the same subproblem keeps coming back. Place eight queens, or fill a Sudoku, and no
  two partial boards are alike: the table would never be read twice. What is left is to try, and
  the only question is how little you can afford to try."

## Concept ledger
- `introduces`: `interval-dp`, `matrix-chain-order`, `optimal-bst`, `knuth-monotonicity-speedup`
- `uses`: `dp-state-transition` (dsa.dp-state-design), `argmax-reconstruction`
  (dsa.dp-state-design), `big-o-theta-omega`

## Claims list (source for each)
1. The worked 3-matrix cost example (10x30, 30x5, 5x60; (AB)C = 4,500; A(BC) = 27,000) — Wikipedia,
   SOURCES.md.
2. The matrix-chain bottom-up DP recurrence and its O(n^3) bound — Wikipedia, SOURCES.md.
3. The Catalan-number count of parenthesizations making brute force impractical — Wikipedia,
   SOURCES.md.
4. The optimal-BST problem statement and its E/W interval recurrence — Wikipedia (optimal binary
   search tree), SOURCES.md.
5. Knuth's 1971 paper as the origin of the O(n^2) optimal-BST algorithm — Wikipedia, SOURCES.md
   (bibliographic citation; the paper itself isn't fetchable here).
6. The general Knuth's-optimization/Knuth–Yao speedup, its monotonicity statement
   opt(i,j-1) <= opt(i,j) <= opt(i+1,j), the quadrangle inequality as a sufficient condition, the
   evaluation-order trick, and that optimal BST was the original problem the speedup was developed
   for — cp-algorithms.com, SOURCES.md.

## Progress
- Research done (SOURCES.md, coverage.json → expert, committed as "WIP ...: research done").
- `examples.py` written and verified (all assertions pass, committed as "WIP ...: examples
  verified").
- Content plan (this file) written next.
