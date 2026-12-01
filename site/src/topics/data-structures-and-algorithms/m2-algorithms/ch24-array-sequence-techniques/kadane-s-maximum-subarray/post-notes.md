<section data-section="outcomes">

## After this topic you can

- Derive Kadane's algorithm as a 1D DP in Chapter 22's state/transition vocabulary: the state is
  the best subarray sum ending exactly at index i, and the transition is a two-way choice between
  extending the previous best and restarting at the current element.
- Solve the circular-array variant by reducing it to two ordinary computations — the normal
  maximum subarray and total sum minus the minimum subarray sum — including the all-negative edge
  case where that reduction breaks down.
- Build the 2D maximum-submatrix variant from repeated 1D passes: collapse a chosen row range to
  one array of column sums, then run the 1D algorithm on that collapsed array.
- State what a segment tree node would need to store to answer the same query after the array is
  updated between queries, without building that structure here.

</section>

<section data-section="internals">

## Into the internals

### The restart argument, precisely

This algorithm — propagating a single running value forward, resetting it exactly when it has
gone net-negative — was proposed by Jay Kadane in 1984. The reason the reset is safe, not just
convenient, is worth stating precisely: once a run's sum has gone negative, that run can only
subtract from the sum of anything it is prepended to. If `S` is the sum of the negative run and `X`
is whatever comes after it, then `S + X < X` whenever `S < 0`, for any `X` at all. So no optimal
subarray ever starts inside a run that has already gone net-negative — it is always at least as
good, and often strictly better, to start fresh right after it. A plain running maximum with no
reset is a genuinely different, wrong algorithm: without the reset, a deeply negative early run
keeps dragging every later running value down with it, even long after that run has stopped being
relevant to anything.

Kadane's algorithm and the previous topic's 1D prefix sum share the same running-total machinery
but answer different questions. A prefix sum answers a query about a range that was already chosen
in advance — "what is the sum of elements three through seven" — in a single subtraction. Kadane's
algorithm searches over every possible range to find the best one. The same one running total,
pointed at a lookup in one topic and at a search in this one.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It traces Kadane's algorithm on GeeksforGeeks's own instance (`arr = [2, 3, -8,
7, -1, 2, 3]`, best subarray `[7, -1, 2, 3]` summing to 11), cross-checked against an O(n²) brute
force on random instances. A second version additionally tracks the winning subarray's own start
and end indices, verified to actually sum to the same answer the plain version returns. It builds
the circular reduction on GeeksforGeeks's own instance (`arr = [8, -8, 9, -9, 10, -11, 12]`, total
sum eleven, ordinary max twelve, minimum negative eleven, circular answer 22), cross-checked
against a direct O(n²) scan of every subarray including every wrapped one — and separately checks
the all-negative edge case, confirming the reduction correctly falls back to the ordinary answer
rather than reporting zero. It builds the 2D reduction on GeeksforGeeks's own 4×5 instance,
reproducing its stated answer of 29 exactly, cross-checked against a brute-force scan of every
possible rectangle on small random matrices.

An all-zero array is a quiet edge case worth naming: at every step, extending the running value and
restarting at the current element give the identical result, so the algorithm's correctness never
depends on which side of a tie the comparison happens to land on.

</section>

<section data-section="production">

## In production

### Where the extend-or-restart pattern shows up outside interview problems

A monitoring system computing "longest streak above threshold" metrics — the strongest run of
consecutive above-threshold readings in a sensor feed, or the best contiguous window of elevated
error rates in a log stream — makes exactly Kadane's choice at each new reading: extend the current
streak if it still helps, or treat the current reading as the start of a fresh streak if the
running streak has turned net-unhelpful. The underlying recurrence is identical; only the meaning
of "the value being accumulated" changes from a plain sum to whatever the streak's own scoring
function returns.

</section>

<section data-section="frontier">

## At the frontier

### When the array changes between queries

Every technique in this topic assumes the array is fixed once the pass begins. The moment the
array can be updated between queries — a trading system where a maximum-gain query needs to run
after every new price lands, say — the already-live `dsa.segment-trees-lazy-propagation` structure
takes over. That topic's own segment tree generalizes to any associative merge operation, not only
the sum used in its own worked examples; applied here, each node stores four values rather than
one — the subtree's total sum, its best prefix sum, its best suffix sum, and its best subarray sum
— so that merging two children can correctly combine a suffix run from the left child with a prefix
run from the right child, the one case a single running value could never capture on its own. That
merge rule is a derived consequence of the live topic's own stated generalization, not separately
sourced here, and is not built out in this topic.

</section>

<section data-section="next">

## Where this goes next

Kadane's invariant made no assumption about the array's values beyond their being numbers — any
numbers, in any order, work the same way. The chapter's last topic assumes something very
specific: that the array is a permutation, or near-permutation, of a known, small range of values.

</section>
