<section data-section="outcomes">

## After this topic you can

- Recognize overlapping subproblems in a naive recursive solution and name why it's exponential.
- Design a DP state and transition for a new 1D problem from scratch.
- Choose memoization or tabulation for a given problem's shape.
- Roll a 1D table into O(1) or O(window) space when the transition's dependency window is
  bounded.
- Reconstruct an optimal choice sequence, not just its value.

</section>

<section data-section="internals">

## Into the internals

### Why optimal substructure is an induction, not an assumption

The reel states the house-robber transition as `best(i) = max(best(i-1), value(i) + best(i-2))`
without proving it. The proof is a short induction: suppose, for contradiction, that some optimal
solution on houses `0..i` neither skips house `i` nor takes it in a way consistent with an optimal
solution on the smaller prefix it leaves behind. If it takes house `i`, the remaining choice on
houses `0..i-2` must itself be optimal for that smaller prefix — any better choice there could be
substituted in without touching house `i`, strictly improving the whole solution, contradicting
optimality. The same argument applies to "skip house `i`" against `best(i-1)`. So an optimal
solution's suffix, restricted to a smaller prefix, is itself optimal for that prefix — which is
exactly what "optimal substructure" asserts, and why the max of the two recursive calls is safe.

### The subproblem dependency DAG, and why a cycle breaks it

Every DP recursion defines a directed graph: one node per state, an edge from state `j` to state
`i` if the transition for `i` reads `j`. Tabulation is nothing more than a topological sort of
this graph (MIT 6.006 Lecture 19's own framing: "the same computation as memoized DP (recursion
'unrolled')... in general: topological sort of subproblem dependency DAG"). When this graph has
no cycle, such an order always exists. When it does — the lecture's own example is the naive
shortest-path recursion `δ(s, v) = min(w(u, v) + δ(s, u))` on a graph with a cycle reachable from
`s` — a memoized implementation keeps recursing forever rather than terminating with a wrong
answer, because there is no base case any path through the cycle ever reaches. The chapter's
3-node example (weights 1, -3, 1 around the cycle, totaling -1) is deliberately a *negative*
cycle, because on a negative cycle the true answer is also `-∞` — a stronger demonstration than a
merely cyclic-but-harmless positive-weight example, where a shortest path would still be
well-defined even though the naive recursion as written still wouldn't terminate.

### "Guessing" as a third named ingredient

MIT 6.006 Lecture 19 names a third move beyond recursion and memoization: "guessing" — when a
transition depends on an unknown piece of the answer (which edge was the last one on the shortest
path?), try every polynomial-sized candidate for that piece and take the best. The house-robber
transition is already doing this on a trivial scale: the "unknown piece" is whether house `i` is
in the optimal set, and there are only two candidates (yes or no) to try. Every DP topic later in
this chapter performs the same move on a larger candidate set — knapsack guesses whether an item
is included, edit distance guesses which of three operations produced the last character,
interval DP guesses where to place the split point.

</section>

<section data-section="lab">

## Build, break, measure

Open `examples.py` and change `VALUES` to a longer, randomly generated array (try lengths 10, 20,
30, and 35). Time `naive()` and `tabulate()` separately (Python's `time.perf_counter()`) at each
length. The naive recursion's time should roughly multiply by the golden ratio (≈1.618) each time
you add one house — predict the time at length 35 from the times at 30 and 31, then check. The
tabulated version's time should grow linearly. At some length past 30, the naive version will
take long enough that you'll want to interrupt it — note the exact length where that happens on
your machine, and compare it against the golden-ratio prediction. This is the exponential-vs-
polynomial gap made literal in wall-clock seconds rather than asymptotic notation.

</section>

<section data-section="production">

## In production

Every production system that answers "what's the best way to combine these N things under a
budget" is running some variant of this chapter's discipline, usually without calling it that.
Compilers run a DP (instruction selection via tree-pattern matching, e.g. in LLVM's SelectionDAG)
that is literally a bottom-up tabulation over a program's expression tree, each node's optimal
instruction sequence computed from its children's, in a topological evaluation order identical in
shape to this topic's left-to-right table fill. The underlying failure mode from "Into the
internals" — a dependency cycle silently breaking a memoized recursion — shows up in real systems
as infinite recursion or stack overflow bugs in naively memoized solvers (constraint solvers,
build-dependency resolvers) whenever their dependency graph unexpectedly contains a cycle; the
fix in practice is always the same as the one named here: either prove the graph acyclic ahead of
time, or explicitly bound the recursion (MIT 6.006's own `δ_k` fix for shortest paths) so a cycle
can only be traversed a fixed number of times.

</section>

<section data-section="frontier">

## The frontier

This topic taught the discipline on the simplest state shape: one index, two prior states. The
rest of this chapter is the same discipline on richer state shapes — a 2D table over a sequence
and a capacity (knapsack, next topic), a 2D table over two sequences at once (edit distance), a
table indexed by sub-interval rather than by prefix (interval DP, the chapter's last topic). Two
further state shapes this syllabus skips, for scope, are a state built from a subset (bitmask DP,
used for problems like the travelling salesman where "which cities have I visited" is itself the
relevant state) and a state built from a digit position in a number's decimal representation
(digit DP, for counting integers in a range with a property). Both are the same four decisions —
state, transition, base case, evaluation order — applied to a state space that happens to be
subsets or digit positions instead of array indices.

</section>

<section data-section="next">

## Where this goes next

- **Knapsack and coin change** (this chapter, next): the discipline aimed at the exact problem
  greedy already lost on.
- **DP speed-ups: convex hull trick and friends** *(skipped this pass)*: once a transition's inner
  search becomes the bottleneck, several general techniques (the convex hull trick, Li Chao trees,
  divide-and-conquer optimization, Knuth–Yao) cut it down — this chapter's interval-DP topic
  teaches one instance of this family (Knuth's monotonicity speed-up) without naming the general
  theory.
- **DP on trees and DAGs**, **Bitmask DP**, **Digit DP** *(all skipped this pass)*: three further
  state shapes built on the same four-decision discipline, left to the primary sources named in
  `references.md` for a reader who wants them.

</section>
