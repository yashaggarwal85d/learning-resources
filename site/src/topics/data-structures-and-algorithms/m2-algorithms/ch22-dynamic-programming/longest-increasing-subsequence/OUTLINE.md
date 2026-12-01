# Outline: dsa.longest-increasing-subsequence

## Learning outcomes
1. Derive the O(n^2) longest-increasing-subsequence DP from the state-design discipline (state:
   the subsequence's own ending position; transition: extend any earlier, smaller-ending
   subsequence).
2. Explain why redefining the DP array by value (the smallest possible tail of each length) rather
   than by position makes the array provably sorted, and why that's exactly what licenses binary
   search — reaching O(n log n).
3. Reconstruct one actual longest increasing subsequence, not just its length, using a single
   per-element predecessor-position array recorded as a by-product of the binary search itself.
4. Connect this algorithm back to topic 77's patience diff by name: its anchor step's "match
   without crossing" requirement is exactly an LIS instance on matched-line positions.

## Running examples
- **Main worked numeric example:** a = 8, 3, 4, 6, 5, 2, 0, 7, 9, 1 (ten elements, LIS length
  five), taken directly from cp-algorithms.com's own worked trace of the tails[] array evolving
  prefix by prefix — reused exactly, not invented, so every intermediate tails[] snapshot in the
  reel is independently checkable against the source.
- **Payoff example:** topic 77's own foo/bar/extra patience-diff snippet and its once-only-line
  anchor positions — this topic solves, in full, the exact LIS instance topic 77 only gestured at.

## Reel steps (storyboard)

### Step 1 — OpeningProblem (hook)
- `fig`: the array a = 8,3,4,6,5,2,0,7,9,1 drawn as ten boxes in a row; a naive "check every pair"
  overlay draws a faint line between every pair of positions (i,j) with i<j, visibly becoming a
  dense tangle by the tenth box.
- Visual idea: checking every pair to grow a subsequence one comparison at a time is the
  O(n^2)-shaped instinct, and the reel shows exactly how much work that is before naming a faster
  way.
- On screen: the ten boxes draw in; pairwise comparison lines draw in increasing density.
- Beat: lines accumulate quickly, becoming visually overwhelming well before all pairs are drawn.
- Final frame: the tangled comparison lines beside the question: is there a longest increasing run
  hiding in here, found without checking every pair?
- Caption point: growing a subsequence one validated comparison at a time is correct, but it's not
  the only way to find the answer.

### Step 2 — PredictLength (prediction, within first 4 steps)
- `fig`: the same ten-box array, now plain (no comparison lines).
- Question: what's the length of the longest increasing subsequence hiding in this array?
- Options: Three, Four, Five (correct — e.g. 3,4,6,7,9 or 3,4,5,7,9), Six; wrong options tempt by
  undercounting (stopping at the first short run that's easy to spot) or overcounting (counting a
  non-increasing run by mistake).
- Beat: the ten boxes sit still, inviting a guess before any mechanism is shown.
- Takeaway: *none yet — answered in step 3's reveal.*

### Step 3 — PatiencePiles
- `fig`: the same ten values, dealt one at a time (in their original order) onto a row of piles
  that grows left to right, each pile's top card the only one visible.
- Visual idea: this is literally a card game — place each new card on the leftmost pile whose top
  card it can beat (is smaller than); start a new pile only when no pile will take it. The number
  of piles at the end is the answer.
- On screen: cards deal in one at a time; each lands on an existing pile (its top card swapped) or
  starts a new pile at the right; the final frame has five piles, answering step 2.
- Final frame: five piles, tops visible, with the step-2 guess confirmed.
- Takeaway: "Deal each card onto the leftmost pile it can beat. The number of piles is the LIS
  length."

### Step 4 — SortedInvariant
- `fig`: the five pile-top values extracted into their own row, redrawn as the tails[] array,
  shown staying sorted across several of the ten steps (using the source's own prefix-by-prefix
  trace).
- Visual idea: name the two structural facts that make this safe to binary-search: tails[] is
  always sorted, and each new card updates at most one position in it.
- On screen: tails[] redraws after each of several prefixes (reusing the sourced trace exactly:
  after {8}, {8,3}, {8,3,4}, ..., {8,3,4,6,5,2,0,7,9,1}); a highlight shows the single position
  that changes each time.
- Final frame: the full ten-step trace, each row changing in exactly one place.
- Takeaway: "tails[] always stays sorted, and each new card can only change one entry in it."

### Step 5 — BinarySearch
- `fig`: one card's placement zoomed in: a binary search narrowing over the sorted tails[] row,
  landing on the correct pile in a few steps instead of a linear scan.
- Visual idea: because tails[] is sorted, finding "the leftmost pile this card can beat" is exactly
  Chapter 16's binary-search-on-answer pattern, not a new technique.
- On screen: a reticle narrows over the tails[] row across a few comparisons, landing on one cell;
  that cell updates.
- Final frame: the narrowed-down cell highlighted, caption naming the bound.
- Takeaway: "Finding the right pile is binary search over a row that's already sorted — O(log n)
  per card, O(n log n) total."

### Step 6 — PredictPilesGiveSequence (second prediction, later in the reel)
- `fig`: the five final pile-top cards, laid out as if they might already be the answer.
- Question: do these five top cards, read left to right, already form a valid increasing
  subsequence of the original array?
- Options: Yes, just read them off (tempting — they are five values, and they are increasing);
  No, they're a patchwork from different partial subsequences, not one coherent chain (correct);
  Only if no pile was ever updated; Only for this particular array.
- Beat: the five cards sit still, inviting the guess before the reveal.
- Takeaway: *none yet — answered in step 7.*

### Step 7 — Reconstruction
- `fig`: the ten original cards, each now carrying a small predecessor marker; a backward walk
  highlights one card per pile level, tracing a path from the last pile back to the first.
- Visual idea: name exactly why step 6's tempting answer is wrong, then fix it: record, for each
  card, the pile position it landed on; walk the array backward picking the last card at each
  descending pile level, which is guaranteed to chain into valid predecessors.
- On screen: the predecessor markers fade in; the backward walk highlights cards one at a time,
  tracing a path in `caramel` from pile five down to pile one.
- Final frame: the traced path spelling out one real longest increasing subsequence end to end.
- Takeaway: "The piles alone give only the length. One small array of per-card positions,
  walked backward, gives the actual subsequence."

### Step 8 — PatienceDiffBridge (payoff)
- `fig`: topic 77's own foo/bar/extra once-only-line anchors, redrawn as positions on a number
  line; this topic's pile algorithm runs directly on those positions.
- Visual idea: closes topic 77's forward reference explicitly — the "anchor on an increasing run"
  step patience diff needed is exactly this topic's algorithm, run on matched-line positions
  instead of array values.
- On screen: the two once-only anchor positions from topic 77 (foo's signature and return lines)
  plotted as points; the pile algorithm visibly places them, confirming the same increasing chain
  topic 77 drew by hand.
- Final frame: the anchor chain, now labeled as "an LIS instance, solved," closing the loop.
- Takeaway: "Patience diff's anchor step is this algorithm, run on matched-line positions instead
  of array values."

### Step 9 — Recap
- `fig`: a four-card recap strip: the O(n^2) DP, the patience-pile reformulation, binary search,
  reconstruction.
- On screen: each card flips in with a one-line label.
- Final frame: all four cards, with a closing line naming the next topic (interval DP).
- Caption point: one problem, four techniques — DP by position, DP by value, binary search on a
  sorted row, and a predecessor walk to recover the actual answer.

## Narrator's line of thought (beyond the caption, per step)
1. Names the brute-force instinct before any algorithm, and lets the viewer feel its growth rate
   directly from the tangle, rather than being told "O(n^2)" first.
2. Asks for a guess before any mechanism — primes attention for the reveal in step 3.
3. Narrates the metaphor's mechanical rule precisely ("leftmost pile it can beat") before naming
   why it works, since the rule itself is simple enough to state in one sentence.
4. States the two structural facts as *consequences* of the pile rule, not as given axioms — ties
   the "always sorted" claim back to "a pile's top can only ever get smaller or stay replaced by
   something the same card already beat."
5. Explicitly reuses the binary-search-on-answer framing from Chapter 16 by name, so the viewer
   recognizes a tool they already have rather than learning a new one.
6. Poses the misconception directly before revealing it's wrong — the five pile-tops "look like"
   an answer, and the narration says so, before explaining why they aren't one coherent sequence.
7. Narrates the correctness argument for the backward walk in plain language: each card's
   predecessor is forced, not guessed, because of how tails[] was updated when it landed there.
8. Explicitly closes the loop to topic 77 by name, stating plainly that this is the same question
   patience diff asked, just phrased over array values instead of line positions.
9. Closes with the four-technique recap and names the next topic by its actual subject (DP over
   interval length), not just "next topic."

## Post-notes headings
- **outcomes**: restate the four learning outcomes.
- **internals**: why patience piles are provably the SAME DP as the O(n^2) version, just indexed
  by value instead of position — the two recurrences compute the same information two ways.
- **lab**: run `examples.py`'s trace against the sourced tails[] evolution exactly, and run the
  patience-diff bridge example, confirming the LIS-based anchor chain against topic 77's own
  hand-verified result.
- **production**: real systems that use patience-pile-style monotonic structures (e.g. the
  "Russian doll" interval-stacking framing some scheduling and box-nesting problems reduce to);
  patience diff and histogram diff in git itself as the direct real-world use of this exact
  algorithm.
- **frontier**: the special faster O(n log log n) bound that applies only when the input is a
  permutation of 1..n, named and scoped so it is not mistaken for a general improvement; the
  Robinson–Schensted correspondence connecting LIS length to Young tableaux, named as a pointer
  rather than built out.
- **next**: hands off to `dsa.interval-dp-matrix-chain`.

## Examples to execute (`examples.py`)
- `lis_length_on2(a)`: the O(n^2) position-indexed DP, asserted against brute force on random
  arrays.
- `lis_tails_trace(a)`: returns the tails[] array after every prefix of a, asserted to exactly
  match cp-algorithms.com's own sourced prefix-by-prefix trace for a = 8,3,4,6,5,2,0,7,9,1.
- `lis_length_patience(a)`: the O(n log n) binary-search version, asserted to agree with
  `lis_length_on2` on many random arrays.
- `lis_reconstruct(a)`: the predecessor-array backward-walk reconstruction, asserted to return a
  value that is (a) strictly increasing, (b) a genuine subsequence of a (indices strictly
  increasing), and (c) of the length `lis_length_patience` reports — on both the worked example and
  random arrays.
- `patience_diff_bridge()`: reruns topic 77's foo/bar/extra once-only-line anchor positions through
  `lis_reconstruct`, asserting it recovers the same two-anchor chain topic 77's own
  `patience_anchor_pairs` found by its ad hoc O(n^2) method — proving the two algorithms agree on
  the same instance.

## Bridge and handoff
- **Bridge** (from `dsa.diff-algorithms-myers-patience`, verbatim): "Patience diff's anchor step is
  a longest-increasing-subsequence search in disguise. That search gets its own algorithm next,
  built on patience piles."
- **Handoff** (to `dsa.interval-dp-matrix-chain`): every DP topic so far has had a one-dimensional
  state (a single index, or a pair of indices over two sequences); the next topic's state is a
  whole interval.

## Concept ledger
- `introduces`: `longest-increasing-subsequence`, `patience-piles`
- `uses`: `dp-state-transition` (dsa.dp-state-design), `argmax-reconstruction`
  (dsa.dp-state-design), `binary-search` (dsa.binary-search-invariants-boundaries, Chapter 16 —
  the concept id the registry actually introduces it under, not the topic's own id),
  `patience-diff-anchoring` (dsa.diff-algorithms-myers-patience — the chapter plan's own
  `CHAPTER.md` names this `patience-diff`, but that topic shipped the concept under the id
  `patience-diff-anchoring`; using the topic's real shipped id here. See that topic's own
  OUTLINE.md → "Changes from the chapter plan" and project memory for why.)

## Claims list (source for each)
1. The O(n log n) tails[]-by-value reformulation, its sortedness, and the "updates at most one
   position" fact — cp-algorithms.com, SOURCES.md.
2. The binary-search-based O(n log n) algorithm itself — cp-algorithms.com, SOURCES.md.
3. The single-array (p[i]) reconstruction technique and its correctness argument —
   cp-algorithms.com, SOURCES.md.
4. The worked numeric example (a = 8,3,4,6,5,2,0,7,9,1) and its tails[] evolution — cp-algorithms.com,
   SOURCES.md (reused exactly, not invented).
5. The O(n log n) headline bound, independently via Wikipedia's M[l]/P[k] variant and its own
   proof sketch for why the M-indexed sequence stays increasing — Wikipedia, SOURCES.md.
6. Patience diff's own anchor step needing an ordering algorithm on matched-line positions —
   Bram Cohen's original post, SOURCES.md (reused from topic 77).

## Progress
- Research done (SOURCES.md, coverage.json → expert, committed as "WIP ...: research done").
- Content plan (this file) written next.
