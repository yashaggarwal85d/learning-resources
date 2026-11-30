# Chapter 22 plan: Dynamic Programming (Data Structures & Algorithms, Milestone 2)

This is the contract for this chapter's six topics. The builder keeps to this entry. If a topic
really can't keep to it, record why under `OUTLINE.md` → "Changes from the chapter plan" and say
so in the report.

- **Planned:** 30 November 2026, from `syllabus/data-structures-and-algorithms.md` (Chapter 22,
  §22.1 and §22.2) and Chapter 21's published plan (topic 73's handoff is this chapter's first
  bridge).
- **Registry fields shared by every topic:** `domain: 'data-structures-and-algorithms'`,
  `milestone: { number: 2, title: 'Algorithms' }`, `chapter: { number: 22, title: 'Dynamic
  Programming', section: '22.1' }` (all six topics are §22.1; §22.2's own topic is skipped, see
  below). The registry `title` and `syllabusTitle` are both the syllabus title word for word.
- **Folders:** all six topics live in `…/m2-algorithms/ch22-dynamic-programming/<folder>`, next to
  this file.
- **Inherits from earlier chapters** (used directly, not re-taught): `exchange-argument` and
  `matroid` (Chapter 21 topic 72 — the proof technique that fails for knapsack, the very gap this
  chapter opens on); `recurrence-relations`/`recursion-tree`/`master-theorem` (Chapter 1, reading
  a recursive algorithm's cost); `big-o-theta-omega`; `binary-search-invariants-boundaries`
  (Chapter 16 — LIS's O(n log n) variant reuses its exact invariant); `pseudo-polynomial` (Chapter
  1 topic 1, knapsack's running time is in the input's *value*, not its bit length).
- **Skipped in this chapter** (stay in the curriculum, get no reel, per
  `syllabus/review-notes/dsa-cuts.md`): **DP on trees and DAGs**, **Bitmask DP**, **Digit DP**
  (§22.1); **DP speed-ups: convex hull trick and friends** (§22.2). Each is named once, with a
  citation, in the post-notes "Where this goes next" of the topic whose theme it extends (topic
  79, interval DP: convex hull trick / Knuth–Yao as the general family its own O(n²) speed-up
  belongs to, trees/DAGs and bitmask/digit DP as the other state shapes the chapter's one state-
  design topic prepares a reader for). The syllabus *Lab* (edit distance three ways timed on
  10⁴–10⁶-character strings; Myers diff vs `git diff`) is carried by topic 76's and topic 77's own
  post-notes labs, split the same way the syllabus splits the two topics.

---

## The chapter

### The problem it solves

Topic 73 closed on a question an exchange argument cannot answer: optimal matrix-chain
parenthesization has no "take the best piece first and never revisit it" rule, because the right
split for *this* chain depends on splits made to its left and right at the same time. **Dynamic
programming** is the answer: build the solution to a big problem from the solutions to smaller
versions of *the same* problem, computed once each and reused. The chapter is one running
discipline (state, transition, base case, evaluation order) applied to problems that look
unrelated on the surface — change-making, string distance, diffing, subsequence length, bracket
placement — until the discipline exposes that they are the same four decisions, asked differently.

### Order of ideas, and why

1. **DP state design (74, full).** The discipline itself, in the abstract and on one worked
   problem small enough to draw a full table for (the syllabus's own frame: optimal substructure,
   overlapping subproblems, state/transition/base case/evaluation order, memoization vs
   tabulation, rolling arrays, reconstructing the argmax path). First, because every later topic
   in the chapter is "pick the state, write the transition" and nothing else — this topic is the
   one place that discipline is taught from scratch.
2. **Knapsack and coin change (75, full).** The very problem topic 72 showed greedy fails on (0/1
   knapsack, items A/B/C weight-6/5/5 value-30/21/21, capacity 10 — greedy-by-ratio gets 30,
   optimal is 42), now solved correctly by DP; unbounded and bounded knapsack as transition
   variants; coin change count vs minimum as the same table read two ways; the pseudo-polynomial
   running time named and why it doesn't contradict knapsack's NP-hardness (Chapter 33, forward
   reference). Second, because it is topic 74's discipline applied to the chapter's hook problem —
   the one the reader already knows greedy lost on.
3. **Edit distance and LCS (76, full).** A second classic 2D table (insert/delete/substitute
   costs), Wagner–Fischer's O(nm) algorithm; Hirschberg's divide-and-conquer trick for
   linear-space reconstruction (this chapter's divide-and-conquer callback to Chapter 21); banded
   DP when the answer is known to be small; Myers' bit-parallel algorithm as the engineering
   answer to the same problem. Third, because it is a second 2D table over two sequences rather
   than one, extending the state shape topic 74 taught over a single array.
4. **Diff algorithms: Myers and patience (77, full).** Reframes edit distance's own edit graph as
   a shortest-path problem (Myers' O(ND) greedy algorithm, the one `git diff` actually runs);
   patience and histogram diffs as a different objective (human-readable output, not minimum
   edits) built on topic 78's LIS. Fourth, syllabus order: placed here because it is literally "the
   graph edit distance draws, read as shortest paths" — topic 76's own diagram, walked differently
   — even though its second half (patience diff) forward-references topic 78's LIS, which the
   syllabus itself puts after it; the forward reference is declared, not taught early (see
   "Concepts" below).
5. **Longest increasing subsequence (78, full).** The O(n log n) patience-piles-plus-binary-search
   algorithm topic 77 named but didn't build; reconstruction; LIS as the actual subroutine inside
   patience diff. Fifth, so topic 77's forward reference is resolved one topic later, exactly as
   the syllabus orders it.
6. **Interval DP and matrix-chain order (79, full).** DP over increasing interval length as a
   third state shape (a table indexed by sub-interval, evaluated shortest-interval-first); optimal
   matrix-chain parenthesization (the problem topic 73 opened on); optimal BSTs; Knuth's O(n²)
   speed-up on the monotonicity the naive O(n³) recurrence has. Last, because it is the one state
   shape that needed every earlier topic's vocabulary (overlapping subproblems, evaluation order,
   reconstructing the answer) to introduce cleanly, and because it is literally the question topic
   73's handoff named.
7. **Handoff to Chapter 23.** Topic 79 ends on a question DP's own discipline cannot answer when
   the state space itself is the size of the output (subsets, permutations, placements) rather
   than a handful of indices: Chapter 23's backtracking, with pruning as the tool that makes an
   exponential search space tractable in practice. "Backtracking with pruning, next."

### Concepts across topics (forward references, declared not taught early)

Topic 77 (Myers and patience) names "longest increasing subsequence" as patience diff's core
subroutine before topic 78 builds it. This is declared in topic 77's `declared` field (not
`uses`), with the honest statement that LIS itself is explained next topic — the build's concept
check only requires `uses` to be satisfied by an earlier topic; `declared` is for exactly this
kind of explicit "coming next" forward pointer, matching how `external-memory-i-o` declares
`logarithms`/`standard-sorts` for terms it names without re-teaching.

### One running example thread, reused where the problem repeats

| Piece | Planning values (the builder computes and asserts its own) | Used by |
|---|---|---|
| Rod-cutting / coin change frame | a small rod-cutting or climbing-stairs instance small enough to draw the full 1D table for (the builder picks concrete prices/lengths and verifies by brute force) | 74 |
| The knapsack instance | topic 72's own counter-example, items A(6,30) B(5,21) C(5,21), capacity 10 — DP table reaches 42 where greedy reached 30, verified identical to topic 72's own brute-force optimum | 75 |
| Coin systems | US-style {1,5,10,25} and the adversarial {1,3,4} from topic 72, now solved by DP for minimum coins and by a second table for count of ways | 75 |
| A short string pair | two short strings differing by a handful of edits, small enough to draw the full edit-distance table and its traceback arrows (the builder picks the strings and verifies against a reference implementation) | 76, 77 |
| A short numeric sequence | a sequence of 8–12 distinct numbers with a non-trivial LIS (the builder picks it and verifies the LIS length and one reconstruction by brute force) | 78 |
| A small matrix-chain instance | 4–5 matrices with dimensions chosen so more than one parenthesization order has a different cost, verified by brute force over all parenthesizations | 79 |

### Shared notation and terms

- **Dynamic programming:** solve every distinct subproblem once, store its answer, reuse it; a
  table (array, 2D grid, or map) indexed by **state**; a **transition** (a recurrence relating a
  state's answer to smaller states' answers); a **base case**; an **evaluation order** that
  guarantees every state's dependencies are already computed. **Optimal substructure** (an optimal
  solution is built from optimal solutions to subproblems) and **overlapping subproblems** (the
  same subproblem recurs, which is what makes memoizing it pay off — the property that tells DP
  apart from plain divide-and-conquer, where subproblems don't overlap). **Memoization**
  (top-down recursion plus a cache) versus **tabulation** (bottom-up, filling the table in
  evaluation order). **Rolling array** (keeping only the table rows/columns a later state still
  needs, when the transition's dependency window is bounded). **Reconstructing the argmax path**
  (storing, alongside each state's value, which transition achieved it, then walking that choice
  backward from the final state).
- **Spoken numbers:** narration has no digits, symbols or code names (automatic check); say "the
  table", "the transition", "base case", "evaluation order", "memoize", "tabulate", "roll the
  array", "trace back"; every number in words (QUALITY.md #29). The names Bellman, Wagner,
  Fischer, Hirschberg, Myers, Knuth go in the lexicon the first time each appears in a script.

### One visual language for the chapter's reels

The chapter builds from `site/src/reels/kit.tsx` and `DESIGN.md`'s briefing theme: black and white
carry everything, colour is rare and means something.

- **Colour:** `crema` the state currently being filled; `latte` a filled state's value, already
  settled; `taupe` a state not yet reached by the evaluation order; `caramel` **the transition
  being read right now** — the one or two earlier cells this state's value is computed from, and
  the arrow between them; `cinnamon` (rare) **the alternative choice considered and rejected** at
  a transition (the DP table always shows every option a transition compares, not just the winner,
  so the reader sees the max/min actually being taken); `cherry`/`cherryText` **the wrong,
  already-seen answer being corrected** (greedy's 30 against DP's 42 in topic 75; the fixed-length
  code's cost reused only as backdrop, never redrawn here). The reconstructed argmax path is drawn
  as a traced line of `caramel` cells once the table is full, on every topic that has one.
- **Fig names:** `OpeningStuckGreedy`/`OpeningProblem` for each topic's hook, `StateTable`/
  `FillTheTable` for the core transition walk, `Reconstruction` for the traceback, `SpeedUp` for
  any topic with a complexity upgrade (74's rolling array, 76's Hirschberg/banded/Myers, 78's
  O(n log n) patience piles, 79's Knuth's speed-up).

---

## Topic 74 — DP state design

- **id:** `dsa.dp-state-design` · **folder:** `dp-state-design` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "optimal substructure and overlapping subproblems" — the two properties that make DP apply at
    all, each defined and shown on the worked example (optimal substructure: the best answer to
    the whole problem is built from best answers to pieces; overlapping subproblems: naive
    recursion on the same instance re-solves the same piece exponentially many times).
  - "state, transition, base case and evaluation order" — the four-decision discipline, applied
    step by step to the worked example.
  - "memoization vs tabulation" — the same recurrence written two ways (top-down with a cache,
    bottom-up filling a table), with their real trade-off (recursion overhead and stack depth vs
    needing the full evaluation order up front).
  - "rolling arrays for space" — reducing the table's stored rows/columns to what the transition's
    dependency window actually needs.
  - "reconstructing the argmax path" — storing the choice that achieved each state's value and
    walking it back from the end.
- **Outcomes:** recognize overlapping subproblems in a naive recursive solution and name why it's
  exponential; design a DP state and transition for a new 1D problem from scratch; choose
  memoization or tabulation for a given problem's shape; roll a 1D table into O(1) or O(window)
  space when the transition only looks back a bounded distance; reconstruct an optimal choice
  sequence, not just its value.
- **Concepts:** `introduces`: `optimal-substructure`, `overlapping-subproblems`,
  `dp-state-transition`, `memoization-vs-tabulation`, `rolling-array`, `argmax-reconstruction`.
  `uses`: `recurrence-relations`, `recursion-tree`, `big-o-theta-omega`.
- **Bridge:** from topic 73's handoff, verbatim (see Chapter 21's own `handoff` field, copied into
  this topic's `bridge`).
- **Handoff:** to topic 75 — the discipline just taught, aimed at the exact problem greedy lost on
  two topics ago.
- **Prerequisites / pre-notes terms:** recursion and the call stack, an array/table, Big-O
  (already live topics); pre-notes: exponential blowup from re-solving the same call, what a
  "state" means informally before this topic defines it precisely.
- **Hook / visual idea:** open on the naive recursive solution's call tree exploding (drawn small
  enough to see the same subproblem's box lit up repeatedly), then collapse it into one table
  filled once, left to right.
- **Primary sources to start from:** Cormen, Leiserson, Rivest, Stein, *Introduction to
  Algorithms*, the Dynamic Programming chapter (memoization/tabulation framing, optimal
  substructure and overlapping subproblems as the two defining properties); Richard Bellman's
  *Dynamic Programming* (Princeton University Press, 1957) for the principle of optimality,
  cited bibliographically (a 1957 book has no fetchable primary text; treated the way Huffman's
  1952 paper was treated in topic 73 — cited, not quoted).

## Topic 75 — Knapsack and coin change

- **id:** `dsa.knapsack-coin-change` · **folder:** `knapsack-coin-change` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "0/1, unbounded and bounded knapsack" — each as a variant of the same table with a different
    transition (0/1: take or skip, moving to a smaller capacity row; unbounded: an item may be
    reused, so the transition stays on the same row; bounded: unbounded capped by a count, a third
    transition shape).
  - "coin change count vs minimum" — the identical table read for two different aggregations (sum
    the ways versus take the min over ways), showing the table design is one decision reused for
    two questions.
  - "pseudo-polynomial time and why it does not contradict NP-hardness (Ch.33)" — the running time
    is polynomial in the numeric value of the capacity, not in the number of bits needed to write
    it down; declared forward to Chapter 33's own topic on exactly this distinction, not re-proved
    here.
- **Outcomes:** write the 0/1, unbounded, and bounded knapsack transitions from the state design
  discipline; solve coin change for both "fewest coins" and "number of ways" from one table shape;
  explain in one sentence why a pseudo-polynomial algorithm is not a counterexample to an
  NP-hardness result.
- **Concepts:** `introduces`: `knapsack-dp`, `pseudo-polynomial-dp`, `coin-change-dp`. `uses`:
  `dp-state-transition`, `memoization-vs-tabulation`, `rolling-array`, `pseudo-polynomial`,
  `exchange-argument` (to name, explicitly, why topic 72's technique has no answer here — the
  reason this chapter exists).
- **Bridge:** from topic 74's handoff, verbatim.
- **Handoff:** to topic 76 — the table was one sequence against a capacity; the next table is two
  sequences against each other.
- **Prerequisites / pre-notes terms:** topic 72's knapsack and coin-change counter-examples (not
  re-explained, linked); what "value density"/ratio meant there.
- **Hook / visual idea:** reopen topic 72's own failing instance (greedy stuck at 30) and this
  topic's table reaching 42 in the same visual slot the exchange-argument topic left the number in
  — a direct callback, not a new example.
- **Primary sources to start from:** CLRS's knapsack treatment (secondary framing); the original
  pseudo-polynomial-time framing from Garey & Johnson, *Computers and Intractability* (1979)
  — cited for the term, consistent with how Chapter 1 topic 1 already uses it; a current reference
  implementation (e.g. a well-known competitive-programming reference such as cp-algorithms.com's
  knapsack article) fetched and checked for the exact transition formulas, used only to confirm
  the standard transitions, never as the sole source for a claim about complexity.

## Topic 76 — Edit distance and LCS

- **id:** `dsa.edit-distance-lcs` · **folder:** `edit-distance-lcs` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "Wagner–Fischer tables" — the classic O(nm) DP, state = a prefix pair, transition = match/
    substitute/insert/delete.
  - "Hirschberg's linear-space reconstruction" — the divide-and-conquer trick (split the shorter
    string's table in half by running Wagner–Fischer forward from one end and backward from the
    other) that reconstructs the actual edit sequence in O(n) space instead of O(nm) — an explicit
    callback to Chapter 21's divide-and-conquer template.
  - "banded DP for bounded distance" — when the answer is known to be at most k, only a band of
    width O(k) around the table's diagonal needs filling.
  - "Myers' bit-parallel algorithm" — the engineering answer, packing a table column into machine
    words so a horizontal pass of the DP becomes O(n⌈m/w⌉) bit operations.
- **Outcomes:** build and fill a Wagner–Fischer table and read the edit sequence off its traceback;
  explain why Hirschberg's trick needs no sacrifice in time to cut space to linear; decide when a
  banded table is sound (a known distance bound) and when it silently gives a wrong answer (none);
  state what Myers' bit-parallel algorithm actually packs into a word and why that's faster in
  practice, not asymptotically.
- **Concepts:** `introduces`: `edit-distance-dp`, `hirschberg-linear-space`, `banded-dp`,
  `bit-parallel-edit-distance`. `uses`: `dp-state-transition`, `argmax-reconstruction`,
  `divide-and-conquer-paradigm` (Chapter 21 topic 71), `word-ram` (Chapter 1).
- **Bridge:** from topic 75's handoff, verbatim.
- **Handoff:** to topic 77 — the same table, redrawn as a graph, is exactly the structure Myers'
  diff algorithm searches.
- **Prerequisites / pre-notes terms:** `word-ram`'s machine word and bitwise ops (already live);
  pre-notes: what "edit operations" means (insert, delete, substitute) before the table is drawn.
- **Hook / visual idea:** the full O(nm) table for the chapter's two short strings, then the same
  answer traced back in Hirschberg's half-table split, side by side.
- **Primary sources to start from:** Robert A. Wagner & Michael J. Fischer, "The String-to-String
  Correction Problem", *Journal of the ACM* 21(1), 1974 (fetch via ACM DL or a stable mirror;
  quote the recurrence as stated); Daniel S. Hirschberg, "A linear space algorithm for computing
  maximal common subsequences", *Communications of the ACM* 18(6), 1975; Gene Myers, "A Fast
  Bit-Vector Algorithm for Approximate String Matching Based on Dynamic Programming", *Journal of
  the ACM* 46(3), 1999 (the bit-parallel algorithm, fetched and quoted for the exact bit-vector
  recurrence).

## Topic 77 — Diff algorithms: Myers and patience

- **id:** `dsa.diff-algorithms-myers-patience` · **folder:** `diff-algorithms-myers-patience` ·
  **kind:** full
- **Scope (syllabus, clause by clause):**
  - "Myers' O(ND) greedy diff as a shortest path in the edit graph (Git's default)" — topic 76's
    table redrawn as a DAG (the edit graph), with Myers' algorithm as a BFS-like expanding frontier
    over diagonals, finding the shortest edit script in O(ND) where D is the edit distance; named
    explicitly as the algorithm `git diff` runs by default.
  - "patience and histogram diffs for human-readable output" — a different objective (a diff a
    human finds readable, not a minimum edit count): patience diff anchors on uniquely-occurring
    lines and finds the longest increasing subsequence among their positions (LIS declared
    forward, built next topic); histogram diff as patience diff's refinement for files with many
    repeated lines.
- **Outcomes:** redraw an edit-distance table as its edit graph and trace Myers' expanding frontier
  on it; state in one sentence why `git diff`'s default algorithm can disagree with a strict
  minimum-edit-distance answer on readability grounds; explain what patience diff anchors on and
  why that tends to produce more human-readable hunks than a minimum-edit diff.
- **Concepts:** `introduces`: `edit-graph-shortest-path`, `myers-diff`, `patience-diff`,
  `histogram-diff`. `uses`: `edit-distance-dp`, `hirschberg-linear-space`. `declared`:
  `longest-increasing-subsequence` (named as patience diff's core subroutine; built in full next
  topic, per the syllabus's own order — see "Concepts across topics" above).
- **Bridge:** from topic 76's handoff, verbatim.
- **Handoff:** to topic 78 — patience diff named a subsequence problem without building it; LIS,
  in full, next.
- **Prerequisites / pre-notes terms:** `edit-distance-dp` (this chapter, just taught); what a DAG
  and a shortest path are (already live, Chapters 17–18).
- **Hook / visual idea:** the same two short strings' edit-distance table, redrawn as a grid of
  diagonals with Myers' frontier expanding outward one D-value at a time until it reaches the
  far corner.
- **Primary sources to start from:** Eugene W. Myers, "An O(ND) Difference Algorithm and Its
  Variations", *Algorithmica* 1(2), 1986 (fetch via the author's own posted PDF or a stable
  mirror; quote the algorithm's exact frontier recurrence); Git's own documentation of its diff
  algorithms (`git help diff` / the Git manual's `--patience`/`--histogram`/`--myers` flags,
  fetched from the current Git documentation site, for what each flag actually selects and Git's
  own stated default); Bram Cohen's original patience diff write-up (his blog post introducing
  the algorithm, fetched and quoted for the anchor-on-unique-lines idea, used as a secondary/
  historical source alongside Git's own documentation of the algorithm it ships).

## Topic 78 — Longest increasing subsequence

- **id:** `dsa.longest-increasing-subsequence` · **folder:** `longest-increasing-subsequence` ·
  **kind:** full
- **Scope (syllabus, clause by clause):**
  - "O(n log n) via patience piles and binary search" — the classic O(n²) DP named and then
    replaced by the patience-sorting algorithm: maintain piles whose tops are kept increasing,
    place each new element on the leftmost pile it can top via binary search (an explicit callback
    to Chapter 16's binary-search-on-answer discipline).
  - "reconstruction" — recovering one actual longest increasing subsequence, not just its length,
    by keeping a predecessor pointer alongside each placement.
  - "LIS as the core of patience diff" — closing topic 77's forward reference: the pile heights
    *are* the subsequence length patience diff needs on the positions of a file's uniquely-
    matched lines.
- **Outcomes:** derive the O(n²) LIS DP from the state-design discipline, then explain why patience
  piles plus binary search gets to O(n log n); reconstruct one actual subsequence, not just report
  its length; connect this topic's algorithm back to topic 77's patience diff explicitly.
- **Concepts:** `introduces`: `longest-increasing-subsequence`, `patience-piles`. `uses`:
  `dp-state-transition`, `argmax-reconstruction`, `binary-search-invariants-boundaries` (Chapter
  16), `patience-diff` (closing topic 77's declared forward reference).
- **Bridge:** from topic 77's handoff, verbatim.
- **Handoff:** to topic 79 — every topic so far has had a 1D state (an index, or an index pair over
  two sequences); the last topic's state is an interval.
- **Prerequisites / pre-notes terms:** binary search's invariant (already live); pre-notes: what
  "subsequence" means versus "substring" (not contiguous) before the reel leans on the
  distinction.
- **Hook / visual idea:** the chapter's numeric sequence dealt one card at a time onto patience
  piles, piles visibly staying sorted top-to-bottom, the final pile count equal to the LIS length.
- **Primary sources to start from:** the patience-sorting LIS algorithm is well attributed to
  multiple independent discoverers; cite Michael L. Fredman, "On computing the length of longest
  increasing subsequences", *Discrete Mathematics* 11(1), 1975 (the O(n log n) bound's standard
  citation) and a current reference exposition (e.g. cp-algorithms.com's LIS article) fetched and
  checked against the algorithm actually built in `examples.py`, used to confirm the binary-search
  invariant used (`bisect_left` vs `bisect_right` for strict vs non-strict increase), never as the
  sole source for the complexity claim.

## Topic 79 — Interval DP and matrix-chain order

- **id:** `dsa.interval-dp-matrix-chain` · **folder:** `interval-dp-matrix-chain` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "DP over increasing interval length" — a third state shape: the table is indexed by interval
    (i, j), filled in order of increasing interval length so every sub-interval a transition needs
    is already settled.
  - "optimal parenthesization" — the matrix-chain problem itself (choosing where to place
    parentheses in a chain of matrix multiplications to minimize scalar multiplications), the
    exact question topic 73's handoff named.
  - "optimal BSTs" — the same interval-DP shape applied to choosing a binary search tree's shape
    to minimize expected search cost under known access frequencies.
  - "Knuth's O(n²) speed-up" — the monotonicity Knuth proved in the optimal split point as the
    interval grows, cutting the naive O(n³) recurrence's inner search.
- **Outcomes:** write the interval-DP transition and its length-increasing evaluation order from
  scratch; solve matrix-chain ordering and optimal-BST placement as two instances of the same
  shape; state what monotonicity property Knuth's speed-up exploits and why it is safe.
- **Concepts:** `introduces`: `interval-dp`, `matrix-chain-order`, `optimal-bst`,
  `knuth-monotonicity-speedup`. `uses`: `dp-state-transition`, `argmax-reconstruction`,
  `big-o-theta-omega`.
- **Bridge:** from topic 78's handoff, verbatim.
- **Handoff:** to Chapter 23's `dsa.backtracking-pruning`, verbatim, per that chapter's own
  opening (a state space the size of the output itself, where DP's table would need exponential
  entries, needs pruning instead of memoization).
- **Prerequisites / pre-notes terms:** matrix multiplication's cost (rows×cols×inner, assumed
  known); pre-notes: what "parenthesization" means for a chain of non-commutative operations
  before the reel leans on it.
- **Hook / visual idea:** topic 73's own closing question, restated as the chapter's hook — the
  chapter's small matrix-chain instance with two different parenthesizations drawn side by side,
  their very different multiplication counts shown before any table appears.
- **Primary sources to start from:** CLRS's matrix-chain-multiplication and optimal-BST chapters
  (the standard O(n³) recurrences, used as the baseline this topic's speed-up improves on); Donald
  E. Knuth, "Optimum binary search trees", *Acta Informatica* 1(1), 1971 (the monotonicity result
  and its O(n²) algorithm, fetched and quoted for the exact monotonicity statement — the paper the
  syllabus names).
