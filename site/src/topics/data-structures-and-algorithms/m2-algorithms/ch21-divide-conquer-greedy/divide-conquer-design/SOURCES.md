# Sources: Divide-and-conquer design

Checked 2026-11-30. This refresher makes no new claim about either algorithm shown; it
reuses the recurrences already analyzed and verified by `dsa.merge-sort` and
`dsa.binary-search-invariants-boundaries`, and re-fetches the one shared source (the
master theorem's statement) rather than quoting it from memory.

## Jeff Erickson, Algorithms, Appendix II: Solving Recurrences

URL: https://jeffe.cs.illinois.edu/teaching/algorithms/notes/99-recurrences.pdf
Version: Jeff Erickson's course notes, as hosted at jeffe.cs.illinois.edu — the same source `dsa.recurrences-master-theorem-akra` cites for the Master Theorem's three-case statement, re-fetched here rather than reused from memory.

> The following theorem completely describes the solution for any divide-and-conquer recurrence in the ‘standard form’ T (n) = aT (n/b) + f (n), where a and b are constants and f (n) is a polynomial.

> The Master Theorem. The recurrence T (n) = aT (n/b) + f (n) can be solved as follows.

> If a f (n/b) = κ f (n) for some constant κ < 1, then T (n) = Θ( f (n)).

> If a f (n/b) = K f (n) for some constant K > 1, then T (n) = Θ(nlog b a ).

> If a f (n/b) = f (n), then T (n) = Θ( f (n) log b n).

### Contents (item by item, this topic's scope)

- The master theorem's own statement, in the "standard form" T(n) = aT(n/b) + f(n) — exactly the form both this topic's recurrences are read in.
- The three-case split, read here as the generic case classifier `examples.py` implements: case 1 (f(n) asymptotically smaller) gives Θ(n^log_b(a)); case 2 (f(n) matches) gives Θ(f(n) log_b n); case 3 (f(n) asymptotically larger, with the regularity condition) gives Θ(f(n)). Both of this topic's recurrences land in case 2.

## Bloch, "Extra, Extra — Read All About It: Nearly All Binary Searches and Mergesorts are Broken" (Google Research blog, 2 June 2006)

URL: https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/
Version: as published, fetched 2026-11-30 — the same post `dsa.binary-search-invariants-boundaries` cites for the overflow-safe midpoint, re-fetched here for a different passage.

> The binary-search bug applies equally to mergesort, and to other divide-and-conquer algorithms. If you have any code that implements one of these algorithms, fix it now before it blows up. The general lesson that I take away from this bug is humility: It is hard to write even the smallest piece of code correctly, and our whole world runs on big, complex pieces of code.

### Contents (item by item, this topic's scope)

- The post's own statement that one implementation bug (the overflow-prone midpoint) applies equally to binary search, mergesort and "other divide-and-conquer algorithms" — direct evidence that the two algorithms this refresher pairs really do share a mechanism, not just a superficial resemblance.
- The post's own account of how long the bug went unnoticed (in a formally proven-correct binary search, and in the JDK), named in post-notes only as a correctness pitfall of the midpoint computation, since that pitfall itself is already covered by `dsa.binary-search-invariants-boundaries` and `dsa.merge-sort`.

**Reused, no new claim.** Merge sort's own recurrence, T(n) = 2T(n/2) + Θ(n) for the
split-in-half, O(n)-merge template, and its Θ(n log n) bound, are `dsa.merge-sort`'s own
analysis (that topic's `SOURCES.md` and `examples.py`). Binary search's own recurrence,
T(n) = T(n/2) + Θ(1), and its iteration-count formula ceil(lg(n + 1)), are
`dsa.binary-search-invariants-boundaries`'s own analysis. This refresher applies the
master theorem above to both recurrences rather than re-deriving either one.
