<section data-section="outcomes">

## After this topic you can

- Write the interval-DP transition and its length-increasing evaluation order from scratch: a
  table indexed by an interval [i,j], every cell built from strictly shorter sub-intervals.
- Solve matrix-chain ordering and optimal-BST placement as two instances of the exact same
  shape — a split point and a root choice playing the identical role.
- State what monotonicity property Knuth's speed-up exploits, and why restricting the inner
  split search to that range is provably safe, not a heuristic.

</section>

<section data-section="internals">

## Into the internals

### The quadrangle inequality: a property to prove, not assume

Knuth's monotonicity (`opt(i,j-1) <= opt(i,j) <= opt(i+1,j)`) doesn't hold for every cost
function a range DP might use — it holds when the cost function satisfies the **quadrangle
inequality**: `C(a,c) + C(b,d) <= C(a,d) + C(b,c)` for every `a <= b <= c <= d`. For the
range-weight cost function this topic's speedup demo uses (the total weight of an interval,
exactly the kind of cost optimal BST's own `W[i,j]` is), both sides of that inequality sum the
same overlapping sub-ranges and are always equal, so the condition holds. The monotonicity itself
is what licenses narrowing each cell's split search to `[opt(i,j-1), opt(i+1,j)]`, and the reason
the *total* work across the whole table still comes out to O(n²), not O(n³), is a telescoping
argument: summed over every interval, the total length of all these restricted windows is itself
bounded by O(n²), because each window's own width is bounded by how far its two defining optimal
splits are apart, and those distances can't all be large at once. This saving is an aggregate,
large-n property of the whole table, not a guarantee that every single interval's window is
narrower than a full scan — on a very small table, the clamped window at the table's edges can
occasionally be wider than the naive scan it replaces.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It builds the matrix-chain DP and cross-checks it against brute-force
enumeration of every parenthesization, on Wikipedia's own 3-matrix instance (confirming the exact
4,500-versus-27,000 numbers) and on thirty random instances; it reconstructs the actual
parenthesization from the recorded splits. It builds the optimal-BST DP and cross-checks it
against brute-force enumeration of every BST shape, on the chapter's own frequency instance and
thirty more random instances. Finally, it builds both the naive O(n³) range DP and Knuth's
restricted-range O(n²) version, confirms they produce identical tables, and counts split-point
checks on a 60-element synthetic instance to show the restricted search checking roughly a tenth
as many candidates as the naive sweep.

</section>

<section data-section="production">

## In production

### Why exhaustive parenthesization search is impractical

The brute-force alternative this DP avoids grows explosively: the number of possible
parenthesizations of an n-matrix chain is the (n-1)th Catalan number, which is already in the
thousands by a dozen matrices and astronomical well before that. Compilers and database query
optimizers solve problems with this exact interval-DP shape in practice — choosing the cheapest
order to evaluate a chain of joins or a sequence of associative expressions is, structurally, the
same split-point search this topic builds, just with a different cost function in place of a
scalar-multiplication count.

</section>

<section data-section="frontier">

## At the frontier

### The convex hull trick and the wider Knuth–Yao family

Knuth's optimization is one member of a broader family of range-DP speedups built on different
structural properties of the cost function — the convex hull trick is the best-known relative,
applicable when a different kind of convexity holds instead of the quadrangle inequality. Neither
is built out here; both are named so the shape of this topic's result is recognized as part of a
larger toolkit, not a one-off trick. Separately, this chapter's syllabus also includes DP on
trees and DAGs, and bitmask and digit DP — other state shapes beyond the position, pair, and
interval states this chapter has built, named here as pointers to what a DP state can be once a
single index or interval no longer fits the problem.

</section>

<section data-section="next">

## Where this goes next

A table helps when the same subproblem keeps coming back. Place eight queens, or fill a Sudoku,
and no two partial boards are alike: the table would never be read twice. What is left is to try,
and the only question is how little you can afford to try.

</section>
