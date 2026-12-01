<section data-section="outcomes">

## After this topic you can

- Derive the O(n^2) longest-increasing-subsequence DP from the state-design discipline, and name
  exactly what state it tracks.
- Explain why redefining the DP array by value — the smallest possible tail of each length —
  makes it provably sorted, and why that's what licenses binary search for O(n log n).
- Reconstruct one actual longest increasing subsequence, not just its length, from a single
  per-element predecessor-position array.
- Name patience diff's anchor step as exactly this algorithm, run on matched-line positions
  instead of array values.

</section>

<section data-section="internals">

## Into the internals

### The same DP, indexed by value instead of position

The O(n^2) version's state is "the longest run ending exactly here." The O(n log n) version's
state is "the smallest tail of any run of exactly this length, seen anywhere so far." These answer
different-sounding questions, but they compute the same underlying fact two ways: both let a new
element ask "what's the longest run I can extend?" The by-value version just answers that question
with a binary search instead of a scan, because tails-by-value is provably sorted while
tails-by-position (the running lengths) is not.

### Why the backward walk's predecessors are forced, not guessed

If card `a[j]` lands on pile `l + 1`, the binary search found that `tails[l] < a[j] <= tails[l+1]`
at that exact moment. `tails[l]` was itself set by some earlier card `a[i]` that landed on pile
`l`. So `a[i] < a[j]` is a direct consequence of how `tails[]` was built, not a coincidence that
needs a separate check — the backward walk can never pick a pair of cards that isn't a valid
predecessor relationship.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It builds the O(n^2) warm-up DP and cross-checks it against brute force on
random arrays, then traces `tails[]` across every prefix of cp-algorithms.com's own worked
example and checks that trace matches the source exactly. It builds the O(n log n) patience
version and confirms it agrees with the O(n^2) version on two hundred random arrays, reconstructs
one real longest increasing subsequence and checks it's strictly increasing, a genuine
subsequence, and the right length — on the worked example and on two hundred more random arrays.
Finally, it reruns the diff-algorithms topic's own foo/bar/extra once-only-line anchor positions
through this topic's reconstruction and confirms it recovers the same anchor chain that topic's
ad hoc method found by a different route.

</section>

<section data-section="production">

## In production

Patience-pile-style monotonic structures show up anywhere a "stack of sorted tops" solves a
packing or scheduling problem more cheaply than comparing every pair — the same shape some
interval-nesting and box-stacking problems reduce to. The most direct real-world use of this exact
algorithm, though, is the one this topic closes the loop on: `git diff --patience` and
`--histogram` both anchor on once-only (or low-occurrence) lines by solving a longest-increasing-
subsequence instance on their matched positions, which is exactly the algorithm built here.

</section>

<section data-section="frontier">

## At the frontier

### A faster bound that doesn't apply here

There's a faster O(n log log n) algorithm for this exact problem, but only for the special case
where the input is a permutation of the integers one through n — a much narrower setting than the
general arrays this topic handles, and not built here. Separately, the Robinson–Schensted
correspondence connects the length of the longest increasing subsequence of a random permutation
to the shape of a Young tableau, a deep combinatorial fact worth knowing exists even without
building it out.

</section>

<section data-section="next">

## Where this goes next

Every DP topic so far has had a one-dimensional state: a single index, or a pair of indices over
two sequences. The next topic's state is a whole interval — a different third shape, filled in
order of increasing interval length.

</section>
