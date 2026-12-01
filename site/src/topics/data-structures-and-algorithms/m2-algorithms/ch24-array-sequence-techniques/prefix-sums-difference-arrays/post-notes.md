<section data-section="outcomes">

## After this topic you can

- Build and query a 1D prefix-sum array in O(1) per query after an O(n) precomputation, and the
  2D generalization for rectangle-sum queries via inclusion-exclusion.
- Explain why prefix XOR works by the identical construction, because XOR is its own inverse.
- Solve subarray-sum-equals-k with a hash map of prefix-sum frequencies, and state why a sliding
  window can't be used once negative numbers are allowed.
- Apply a difference array (1D and 2D) to answer a batch of range "add v" updates in O(1) each,
  recovering the final array or matrix with one prefix-sum pass.

</section>

<section data-section="internals">

## Into the internals

### The self-inverse argument, precisely

The prefix-sum trick doesn't actually depend on addition specifically — it depends on two
properties of whatever operation is being accumulated: an identity element (a value that changes
nothing when combined) and a two-sided inverse (for every value, something that cancels it back to
the identity). Addition has both: 0 is the identity, and `-x` cancels `x`. That's what makes
`PRE[R] - PRE[L-1]` work — the shared prefix up to `L-1` gets added into both `PRE[R]` and
`PRE[L-1]`, and subtracting cancels that shared part out exactly. XOR has the identical shape: 0 is
still the identity (`x XOR 0 = x`), and every value is its own inverse (`x XOR x = 0`). Substitute
XOR for addition everywhere — the construction, the query formula, the correctness argument — and
nothing else has to change, which is exactly why `dsa.prefix-xor-array`'s own page shows the
identical construction code with `^` in place of `+`. The property that makes prefix *maxima* a
different, harder problem (needing the monotonic deque from `dsa.sliding-windows` instead) is
precisely that `max` has an identity (`-infinity`) but no inverse: once the maximum of a window
drops out, there's no operation that "subtracts" it back out of a running maximum to reveal the
next-largest value.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It builds the 1D prefix sum on GeeksforGeeks's own instance
(`ARR = [4, 2, 1, -1, 3]` → `PRE = [4, 6, 7, 6, 9]`), answers a range query, and cross-checks
against brute-force summing on 20 random instances. It builds the 2D prefix sum on the same
source's own 4×4 instance, reproduces its full table exactly, corrects the one broken worked line
in the source itself (see `SOURCES.md` and `FACT-CHECK.md`), and cross-checks 10 random instances
against brute-force summing. It builds prefix XOR on `arr = [1, 2, 1, 2, 5]` → `prefixXor =
[1, 3, 2, 0, 5]`, answers a range-XOR query, and cross-checks 20 random instances. It solves
subarray-sum-equals-k on `arr = [10, 2, -2, -20, 10]`, `k = -10` → 3, cross-checked against an
O(n²) brute-force scan on 30 random instances including negative numbers. It applies the 1D and 2D
difference-array techniques to their own worked instances and to randomly generated batches of
range updates, cross-checked against directly simulating each update element by element.

The hash map in subarray-sum-equals-k is seeded with `{0: 1}` before the scan begins. This isn't
an arbitrary initialization: it accounts for the case where the running sum itself equals `k`,
which means the subarray from index 0 is itself valid — without the seed, that case would be
silently missed, since `currSum - k = 0` needs to find a recorded occurrence of prefix sum 0 even
though no actual prefix of length 0 was ever explicitly computed.

A second, related technique is worth naming separately: the version above *counts* how many
subarrays sum to `k`. Finding *one specific* valid subarray instead needs the map to store the
first index at which each prefix sum occurred, not a frequency — the same change the "longest
subarray with sum k" variant in `dsa.sliding-windows`'s own sibling problems makes.

</section>

<section data-section="production">

## In production

### Where prefix sums and difference arrays show up outside interview problems

Prefix sums underlie any precomputed histogram or heatmap a dashboard serves instantly: a traffic
analytics panel answering "total requests between any two timestamps" is a 1D prefix sum over a
time-bucketed count array, and a geographic heatmap answering "total events in any rectangular
region of the map" is the 2D version. Difference arrays show up on the write side of the same kind
of system: a batch scheduler accepting many "reserve this resource for this time range" requests
accumulates them as a difference array first (each reservation is O(1) to record), then resolves
the whole batch into a final per-slot occupancy count with one prefix-sum pass — exactly the
write-now, resolve-later split this topic's difference array makes.

</section>

<section data-section="frontier">

## At the frontier

### When the array itself needs to change

Every technique in this topic assumes the array is fixed while many queries (or many updates) are
answered against it — build once, query or update many times, but not both interleaved. The moment
queries and updates need to interleave (a running leaderboard that both updates scores and answers
range queries continuously, for example), the already-live `dsa.fenwick-trees` structure takes
over: it supports both a point update and a prefix-sum query in O(log n), trading away this
topic's O(1) query time for the ability to change the array between queries at all. A separate,
harder direction is computing a prefix sum itself in parallel across many cores rather than one
sequential pass — the subject of a later, skipped syllabus topic ("Parallel prefix sum (scan)"),
since each output position depends on every earlier input, which makes naive parallelization
incorrect and the real algorithm (Hillis–Steele or Blelloch's work-efficient variant) nontrivial.

</section>

<section data-section="next">

## Where this goes next

Every technique in this topic answers a question about a range that was already decided in
advance: its sum, its XOR, how many subarrays inside it hit an exact target. The next topic asks a
harder question about a range: not a fixed quantity like a sum, but the best possible sum any
subarray inside it can reach — a prefix sum answers a range query, the next topic searches for the
best one.

</section>
