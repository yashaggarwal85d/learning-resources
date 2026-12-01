# OUTLINE — dsa.kadane-s-maximum-subarray

## Learning outcomes

1. Derive Kadane's algorithm as a 1D DP in Chapter 22's state/transition vocabulary: the state is
   "best subarray sum ending exactly at index i," the transition is a two-way choice (extend the
   previous best or restart here), and the answer is the max over every state, not the final one.
2. Solve the circular-array variant by reducing it to two ordinary (non-circular) computations:
   the normal maximum subarray, and total sum minus the minimum subarray sum — including the
   all-negative edge case where that reduction breaks and the ordinary answer is used instead.
3. Build the 2D maximum-submatrix variant from repeated 1D passes: collapse a chosen row range to
   one array of column sums, then run the 1D algorithm on that collapsed array.
4. State in one sentence what a segment tree node would need to store (total sum, best prefix sum,
   best suffix sum, best subarray sum) to answer the same query after the array is updated between
   queries, without rebuilding that structure here.

## Bridge and handoff (CHAPTER.md, verbatim)

- **Bridge:** from topic 84's handoff — "Every technique in this topic answers a question about a
  range that was already decided in advance: its sum, its XOR, how many subarrays inside it hit an
  exact target. The next topic asks a harder question about a range: not a fixed quantity like a
  sum, but the best possible sum any subarray inside it can reach — a prefix sum answers a range
  query, the next topic searches for the best one."
- **Handoff:** to topic 86 — Kadane's invariant assumed nothing about the array's values beyond
  being numbers; the chapter's last topic assumes something very specific about them.

## Concept ledger

- `introduces`: `kadanes-algorithm`, `circular-maximum-subarray`, `2d-maximum-subarray`.
- `uses`: `dp-state-transition` (Chapter 22, live), `prefix-sum-1d` (topic 84, the column-sum
  arrays the 2D reduction collapses rows into).
- `declared`, not rebuilt: `segment-trees-lazy-propagation` (Chapter 8, live) — named as the
  structure that answers the same query once the array is updated between queries.

## Storyboard

### Step 1 — Hook. The naive check-every-subarray cost.

- `fig`: `OpeningProblem`. On screen: `arr = [2, 3, -8, 7, -1, 2, 3]` as boxes; every possible
  `[l, r]` pair highlighted one after another (a fast sweep suggesting O(n²) pairs), each with its
  summed value; a running "best so far" ticking up as better ones are found.
- Moves: boxes draw in; a sweep of highlighted spans cycles through several representative
  `(l, r)` pairs; a cost counter climbs.
- Final frame: the best answer found (11, from `[7, -1, 2, 3]`) sits next to a visible count of how
  many pairs were checked to find it.
- Caption point: finding the best subarray by checking every one costs one computation per pair.
- Narrator's line of thought: this is the chapter's first technique that isn't "two pointers" at
  all — pose the problem plainly (best contiguous sum, negatives allowed) and let the naive cost be
  the thing worth replacing.

### Step 2 — Predict. How much of the past does the decision at each element need?

- `fig`: `PredictState`. On screen: the same array, now with index i marked partway through, and a
  question: to decide the best subarray ending exactly here, how much do you need to remember from
  everything before it?
- Predict options: "just the best subarray sum ending at the previous index" (correct); "every
  previous subarray sum, not just the best one"; "the whole array seen so far"; "nothing — each
  element decides alone."
- Explain: the best subarray ending at i is either the current element on its own, or the current
  element appended to the best subarray ending at i-1 — nothing else that happened earlier can be
  relevant, because any earlier subarray not ending at i-1 is simply not a candidate for "ends at
  i-1," and a worse subarray ending at i-1 can never be appended to produce a better one than the
  best such subarray already gives.
- Narrator's line of thought: this is the DP question in its plainest form — asking for the
  smallest piece of state that makes the recurrence self-contained, in exactly Chapter 22's
  language, before the recurrence itself is shown.

### Step 3 — Build. Kadane's recurrence traced across the array.

- `fig`: `KadaneTrace`. On screen: `arr = [2, 3, -8, 7, -1, 2, 3]` with a running "best ending
  here" value traced left to right, each step showing the extend-or-restart choice as it's made;
  the overall best-so-far tracked alongside. Final: `maxEnding` sequence `2, 5, -3→0... ` — actual
  traced values `2, 5, -3, 7, 6, 8, 11`; overall answer 11.
- Takeaway: "At each element, keep only the best subarray ending right here — extend if that helps,
  restart if it doesn't."
- Narrator's line of thought: name the two choices explicitly as a DP transition, the way Chapter
  22 named transitions — this is the moment the "trick" becomes a derivation.

### Step 4 — Why dropping a negative run is always safe.

- `fig`: `RestartArgument`. On screen: the same trace, now highlighting the one point where the
  running sum would have gone negative (after index 2, value -3), and showing why everything up to
  and including that negative run is crossed out rather than carried forward.
- Takeaway: "A run that's gone net-negative can only drag down whatever comes after it — drop it
  and restart from zero."
- Narrator's line of thought: this is the correctness argument, stated as a picture rather than a
  proof: a negative prefix subtracts from any suffix it's glued to, so no optimal subarray ever
  starts inside one.

### Step 5 — Predict. Does the same running choice work once the array wraps?

- `fig`: `PredictCircular`. On screen: the same kind of array arranged in a ring instead of a line,
  with a subarray shown wrapping from the end back to the start.
- Predict options: "yes — run Kadane's directly on the array doubled end to end" (tempting but
  wrong: a doubled-array Kadane's run can report a subarray longer than n, double-counting
  elements); "no — reduce it to total sum minus the minimum subarray sum" (correct); "only when the
  array's total sum is positive"; "it can't be done in one pass."
- Explain: a wrapped subarray's complement — the part of the array it does *not* cover — is itself
  an ordinary, non-circular subarray. Maximizing the wrapped part is exactly the same as minimizing
  that complement, so the answer is the total sum minus the smallest ordinary subarray sum, found
  by running the same Kadane's trace with min in place of max.
- Narrator's line of thought: reframe "wrapping" as "its complement is ordinary" — the kind of
  reduction that turns a seemingly new problem into the one already solved.

### Step 6 — Build. The circular reduction traced.

- `fig`: `CircularReduction`. On screen: `arr = [8, -8, 9, -9, 10, -11, 12]`; both a max-trace and a
  min-trace run side by side; total sum shown; final `circularMax = total - min`.
- Takeaway: "Circular max = total sum minus the smallest ordinary subarray sum — unless every
  number is negative, when that formula breaks and the ordinary answer is used instead."
- Narrator's line of thought: show the actual numbers (normal max 12, min -11, total 11, circular
  22) so the reduction is a checkable arithmetic fact, not an assertion; name the all-negative edge
  case explicitly as the moment the reduction's own assumption fails.

### Step 7 — Build. The 2D variant from repeated 1D passes.

- `fig`: `TwoDReduction`. On screen: the verified 4×5 matrix; a chosen row range (top, bottom)
  highlighted; that range collapsed into one row of column sums; the 1D algorithm run on that
  collapsed row to find the best column range; the winning rectangle outlined. Final: sum 29.
- Takeaway: "Collapse a row range into one array of column sums, then run the same one-pass
  algorithm on it."
- Narrator's line of thought: this is the "closing the loop" moment the chapter plan asks for —
  show explicitly that the 2D case isn't a new algorithm, it's the 1D algorithm run once per
  row-range pair.

### Step 8 — Declared. When the array itself can change.

- `fig`: `SegmentTreeDeclared`. On screen: a small segment-tree node schematic holding four labeled
  values (total, best prefix, best suffix, best subarray) for a short array; a sibling node beside
  it; the two merging into a parent that combines a suffix from one side with a prefix from the
  other.
- No takeaway (declared, not built): a single caption states what the node stores and why a plain
  sum isn't enough once updates can land between queries.
- Narrator's line of thought: name this precisely enough that the reader could predict the node's
  contents themselves, without re-deriving the already-live segment tree topic.

### Step 9 — Recap.

- `fig`: `Recap`. Four cards: the DP view, the circular reduction, the 2D reduction, the segment-
  tree pointer for a changing array.
- Narrator's line of thought: one running choice (extend or restart) answers all four; hand off to
  topic 86's very different assumption about the array's values.

## Engagement arc

- Hook: step 1 (the naive cost).
- Predicts: step 2 (DP state minimalism) and step 5 (circular reduction) — both before step 6,
  comfortably within the first half of a 9-step full topic.
- Surprising number: 22, the circular answer, bigger than the ordinary 12 — "wrapping around nearly
  doubles the best sum here."
- Takeaways: steps 3, 4, 6, 7 (four, above the ≥3 floor).
- Recap: step 9.

## Post-notes headings

- **Outcomes** — the four learning outcomes above.
- **Internals** (`## Into the internals`, `### The restart argument, precisely`) — the full
  correctness argument for discarding a negative-sum prefix, and the relationship between Kadane's
  search-for-the-best-range and topic 84's lookup-of-a-chosen-range.
- **Lab** (`## In the lab`) — running `examples.py`: the 1D trace, the circular reduction including
  the all-negative edge case, the 2D reduction, and the index-tracking variant (recovering the
  actual `[l, r]` bounds, not just the sum).
- **Production** (`## In production`) — where a running-best-with-reset pattern shows up outside
  interview problems (e.g., a monitoring system's "longest/strongest streak" metrics: best
  contiguous run of above-threshold readings, same extend-or-restart choice per reading).
- **Frontier** (`## At the frontier`, `### When the array changes between queries`) — the segment
  tree pointer (Chapter 8, live), stated precisely: node contents and the merge rule.
- **Next** (`## Where this goes next`) — handoff to topic 86.

## Examples to execute (examples.py)

- `max_subarray(arr)` — Kadane's algorithm; asserted against `[2, 3, -8, 7, -1, 2, 3] == 11` and
  against brute force on random instances.
- `max_subarray_with_bounds(arr)` — the indices-tracking variant; asserted to return a `(sum, l,
  r)` whose `sum(arr[l:r+1])` matches `max_subarray(arr)` on the same random instances.
- `max_circular_subarray(arr)` — the total-minus-minimum reduction, including the all-negative
  fallback; asserted against `[8, -8, 9, -9, 10, -11, 12] == 22` and against an O(n²) brute force
  (checking every circular subarray, including wrapped ones) on random instances, with at least one
  all-negative instance.
- `max_submatrix(mat)` — the 2D row-collapsing reduction; asserted against the 4×5 instance `== 29`
  and against an O(n³m³)-style brute force on small random matrices.

## Claims list

1. Kadane's recurrence: `maxEnding[i] = max(arr[i], maxEnding[i-1] + arr[i])`, answer = max over
   all `maxEnding[i]`. Source: GfG Kadane's page.
2. Kadane's algorithm attributed to Jay Kadane, 1984. Source: cp-algorithms.
3. A negative-sum prefix can be dropped because it can only ever reduce any sum it's prepended to.
   Source: cp-algorithms' own correctness argument (paraphrased/derived, flagged as such).
4. Circular max = total sum − minimum subarray sum; all-negative fallback to the ordinary max.
   Source: GfG Maximum Circular Subarray Sum.
5. The 2D maximum-submatrix problem reduces to O(n²) 1D passes by collapsing each row range into a
   column-sum array. Source: cp-algorithms (the general statement) + GfG 2D matrix page (confirms
   "an extension of" the 1D problem).
6. A segment tree node needs total/best-prefix/best-suffix/best-subarray sums to answer a maximum-
   subarray query after updates. Source: derived from the already-live `dsa.segment-trees-lazy-
   propagation` topic's own stated generalization — a segment tree "generalizes to other associative
   merge operations," not limited to the sum used in that topic's own worked examples — applied
   here to the specific merge an interval's best-subarray query needs; not independently sourced
   for this exact node layout, flagged as a derived, declared-not-rebuilt claim.

## Changes from the chapter plan

None — the topic keeps to CHAPTER.md's scope, outcomes, and sources exactly.
