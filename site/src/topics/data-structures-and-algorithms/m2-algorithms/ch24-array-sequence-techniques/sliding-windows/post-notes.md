<section data-section="outcomes">

## After this topic you can

- Update a fixed-size window's aggregate in O(1) amortized per slide by reusing the previous
  window's value instead of recomputing it from the raw elements.
- Grow and shrink a variable-size window against an invariant, and explain why the invariant's
  monotonicity (violating it only gets worse as the window grows) is what makes shrinking from
  the left — and only the left — always correct.
- Argue the O(n) running time of a variable-size window by counting total pointer movement (at
  most 2n) rather than by counting loop iterations directly.
- Recognize when a window's aggregate needs more state than a single running scalar (a maximum,
  not a sum) and reuse the monotonic deque instead of inventing a new structure.

</section>

<section data-section="internals">

## Into the internals

### The monotonicity argument, precisely

A variable window's shrink-only-from-the-left rule is correct only because of a specific
property of the invariant being enforced: once the window violates it, extending the window
further on the right can only make the violation worse, never fix it. For "at most k distinct
characters," adding a character to the window can only add to the distinct count (or leave it
unchanged) — it can never remove a character that's already inside. That means the only lever
available to repair a violation is removing characters from the other end, and once the
window is valid again after some number of left-shifts, no further left-shift is ever needed
until the right pointer causes a new violation. This is why left is monotonic non-decreasing
across the whole algorithm: there is no scenario in which an already-valid window needs to grow
backward. The same argument carries to other monotonic invariants — "window sum at most S" with
all-non-negative elements, or "at most k zeros in the window" — anywhere that growing the window
can only push a count up, never down, until something is explicitly removed from the left.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It solves the fixed-size window on GeeksforGeeks's own two instances
(`arr = [5, 2, -1, 0, 3]`, `k = 3` → max sum 6; `arr = [1, 4, 2, 10, 23, 3, 1, 0, 20]`, `k = 4` →
max sum 39), cross-checking both against an O(n·k) brute-force rescan, then against 20 randomly
generated instances. It solves the variable-size window on AlgoMaster.io's own instance
(`"eceba"`, `k = 2` → `"ece"`, length 3), cross-checking against an O(n²) brute-force scan on that
instance and on 30 random strings, and instruments the algorithm to count total pointer movement
directly, asserting it never exceeds `2n` on any instance tried. It re-verifies the window-maximum
instance reused from `dsa.monotonic-stacks-queues` (`nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3` →
`[3, 3, 5, 5, 6, 7]`) against an O(n·k) brute-force scan, plus 20 random instances.

Both sources state brute-force baselines for their own problem: GeeksforGeeks's naive fixed-window
approach costs `O(n·k)` (resum every window from scratch), and AlgoMaster's brute force for the
at-most-k-distinct problem costs `O(n²)` (rescan from every starting index). Both degrade to
quadratic-or-worse behavior for exactly the reason the sliding window avoids: most of the window
is unchanged between one start position and the next, and the brute force throws that overlap
away every time. When k is large enough that the invariant can never be violated (for the
character problem, `k >= 26` since the alphabet has only 26 lowercase letters), the variable
window degenerates to a single pass with no shrinking at all — the whole string is the answer.

</section>

<section data-section="production">

## In production

### Where fixed and variable windows show up outside interview problems

Fixed-size windows appear anywhere a system tracks a statistic over "the last N events": a rate
limiter counting requests in the last N seconds, a moving average smoothing a noisy sensor
reading over the last N samples, or a monitoring dashboard's rolling error count. Variable-size
windows appear anywhere the thing being bounded isn't a count of elements but a property of their
contents: the longest run of a log file's lines that fit in a fixed memory budget, the largest
contiguous block of a video buffer that can be re-encoded without exceeding a bitrate cap, or (the
canonical interview framing) the longest substring or subarray satisfying some condition. The
dividing line between reaching for a fixed window and a variable one is exactly whether the
window's size is a known input or itself part of the answer being computed.

</section>

<section data-section="frontier">

## At the frontier

### When the window itself must live in bounded memory

Every window in this topic assumes the whole array or string is already sitting in memory, so
shrinking the window just means moving an index — the evicted elements are still there, just no
longer counted. A true data stream (events arriving continuously, with no array to index back
into) can't do that: forgetting an element has to happen in genuinely bounded memory, without
rescanning anything that already scrolled past. That harder version of "a window over the last W
items" is the subject of a later, skipped syllabus topic ("Sliding-window streams"), which trades
exact answers for an approximation scheme (exponential histograms) that pays a logarithmic
overhead in exchange for bounded memory — a cost this topic's in-memory windows never have to pay.

</section>

<section data-section="next">

## Where this goes next

A sliding window answers one query — the best window, or the longest valid one — by making a
single pass and updating its state incrementally as the window moves. The next topic answers many
different range queries (arbitrary start and end, not just a moving window) by spending one pass
up front to precompute a structure that then answers each query in constant time: a window adapts
one pass to one query, prefix sums adapt one pass to many queries.

</section>
