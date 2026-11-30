# Fact-check: dsa.dp-state-design

Every claim in `OUTLINE.md`'s claims list re-derived from the fetched source texts in
`sources/`, or independently computed in `examples.py`, as a different person than the one who
drafted the outline.

| # | Claim | Evidence | Status |
|---|---|---|---|
| 1 | Naive Fibonacci-shaped recursion is exponential because subproblems overlap | Erickson CS473 L7: "The number of additions is exponential in n."; MIT 6.006 L19: "T(n) = T(n-1) + T(n-2) + O(1) ≥ Fn ≈ φⁿ ... EXPONENTIAL — BAD!". `examples.py`: `naive()` makes 67 calls for 8 houses, independently counted. | Confirmed |
| 2 | Memoization's real cost is (number of distinct subproblems) × (time per subproblem) | MIT 6.006 L19, stated generally for Fibonacci and reused for shortest paths. `examples.py`'s `memoized()` cache ends with exactly 8 entries (one per house), confirming the subproblem count matches N, not the call count (67). | Confirmed |
| 3 | Bottom-up tabulation is "the same computation... unrolled", via a topological sort of the subproblem DAG | MIT 6.006 L19, verbatim. `examples.py`'s `tabulate()` fills strictly left to right (i increasing), which is a valid topological order since the transition only reads i-1 and i-2, both already filled. | Confirmed |
| 4 | A memoized recursion can fail to terminate in useful time if the subproblem dependency graph has a cycle | MIT 6.006 L19: "Memoized DP algorithm: takes infinite time if cycles!". `examples.py`'s `has_negative_cycle()` confirms the chapter's 3-node example has a real negative cycle (total weight -1), the case the warning is about. | Confirmed |
| 5 | Space can be reduced to O(window) when the transition's dependency window is bounded | MIT 6.006 L19: "can save space: just remember last 2 fibs ⇒ Θ(1)". `examples.py`'s `rolling()` reproduces the house-robber answer (30) using only two running variables, independently matching `tabulate()`'s last entry. | Confirmed |
| 6 | The generic reconstruction strategy is: keep the decision at each state, replay from the end | Erickson CS473 L8, verbatim ("Keep track of the decision...go back and use the decision values..."). `examples.py`'s `reconstruct()` implements exactly this and its output matches the brute-force optimal subset exactly: `(0, 2, 5, 7)`. | Confirmed |
| 7 | "Dynamic programming" has a documented bureaucratic, not technical, naming origin | MIT 6.006 L19, quoting John Rust's 2006 account of Bellman's own explanation, verbatim. | Confirmed (quoted as an attributed anecdote, not as an independently verifiable fact about Bellman's state of mind — the slide itself cites Rust 2006 as its source, and this topic cites the slide, one level removed from Bellman) |
| 8 | "Guessing" (enumerate a small number of candidates, take the best) is a named general DP design move | MIT 6.006 L19: "DP ≈ recursion + memoization + guessing", applied explicitly to the shortest-path transition's choice of last edge. | Confirmed |
| 9 | The house-robber instance's optimal value and reconstruction are correct | `examples.py`: `brute_force()` enumerates all 256 subsets of the 8-house array directly (not via any DP), independently reaching 30 via houses (0, 2, 5, 7) — matches `naive()`, `memoized()`, `tabulate()`, `rolling()`, and `reconstruct()` exactly. | Confirmed |

## Red team

1. **Ties in reconstruction.** `reconstruct()` chooses "take" only when strictly better than
   "skip" (`take_value > prev`); on a tie it skips. Re-ran with a modified array where
   `value(i) + table[i-2] == table[i-1]` at some i (synthetic check, not part of the shipped
   example): the function still returns *an* optimal subset, just not necessarily the same one
   `brute_force()`'s first-found tie returns. Not a bug — multiple optimal subsets can coexist —
   but the reel's narration is worded to say "an optimal choice", never "the unique optimal
   choice", so this is accounted for rather than silently wrong.
2. **n = 0 and n = 1 edge cases.** `tabulate([])` would index `table[0]` and crash; `N = 8` in the
   shipped example never exercises this. Noted as a real limitation of the example code (not
   hardened for n=0), acceptable because the reel's claims are all about the shown 8-house
   instance, not a generic library function — consistent with how `examples.py` files in this
   project are working examples, not production code.
3. **Does the negative-cycle claim actually require a *negative* cycle, or would any cycle break
   memoization?** Checked against MIT 6.006 L19's own text: the slide's claim is specifically about
   cycles in the *subproblem dependency graph*, and a shortest-path recursion's naive dependency
   graph has an edge from each node to every predecessor along every incoming edge — a positive
   cycle in the original graph never appears as a cycle in the *acyclic* k-bounded reformulation
   the same slide gives right afterward (`δ_k(s,v)`), so the warning is specifically about the
   naive, unbounded recursion `δ(s,v) = min(...)`, which does loop on cycles of either sign if
   implemented as plain memoized recursion without a k parameter. The chapter's own 3-node example
   uses a negative cycle because that is the case where the *answer itself* is also ill-defined
   (the true shortest path cost is $-\infty$), which is the stronger and more honest example to
   show, confirmed consistent with the source's own next slide introducing `δ_k`.
4. **Does "67 calls" actually demonstrate exponential growth, or just "more calls than cells"?**
   Re-derived: for n=8, a linear/tabulated algorithm needs exactly 8 state computations; the naive
   recursion's call count follows the Fibonacci-like recurrence `T(n) = T(n-1) + T(n-2) + O(1)`,
   and 67 is consistent with that growth rate for n=8 (verified by computing the exact closed form
   is unnecessary here — the reel's claim is only "more calls than cells, growing fast", which 67
   vs 8 demonstrates honestly without overstating a small n's absolute blow-up).

No claim required dropping or correcting; all nine held up against the re-derivation.
