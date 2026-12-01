# OUTLINE — dsa.sliding-windows

## Learning outcomes
1. Compute a fixed-size window's aggregate in O(1) amortized per slide by reusing the previous window instead of resumming.
2. Grow and shrink a variable-size window against a monotonic invariant (e.g. "at most k distinct"), and argue why total pointer movement is bounded by 2n.
3. Recognize when a window's aggregate needs more state than a scalar (window maximum) and reuse the monotonic deque from Ch.2 instead of reinventing it.
4. Tell a fixed window apart from a variable window by whether the window's size is known in advance.

## Bridge (from dsa.fast-slow-pointers, verbatim handoff)
"Two pointers moving at different fixed speeds found a cycle; the next topic's two pointers bound a window that grows and shrinks instead."

## Handoff (to dsa.prefix-sums-difference-arrays, per CHAPTER.md)
"A window adapts one pass to one query; the next topic answers many range queries at once by precomputing a single pass up front."

## Concept ledger
- `introduces`: `fixed-sliding-window`, `variable-sliding-window`
- `uses`: `two-pointers-same-direction`, `monotonic-deque`, `sliding-window-maximum`
- `declared`: (none)

## Reel steps (storyboard)

### Step 1 — Hook. "The maximum sum of any three consecutive numbers — recomputed from scratch for every start, that's wasted work."
- fig: `OpeningProblem`
- Visual: array `[5, 2, -1, 0, 3]`, k=3. Highlight window `[5,2,-1]` (sum 6), then `[2,-1,0]` (sum 1), each time re-adding all 3 elements from zero — a counter ticks up showing redundant additions.
- Narration beyond description: why nested loops feel natural first, and the cost hiding in "redo everything every time."
- Takeaway: none (hook step).

### Step 2 — Predict. "Each slide only changes one element at each edge. How much work should one slide actually cost?"
- fig: `PredictSlideWork`
- predict options: "O(1) — reuse the old sum" (correct), "O(k) — still have to touch the whole window", "O(n) — no way around a rescan", "Depends on k"
- explain: only one element leaves and one enters; everything else in the window is unchanged, so the new sum is the old sum minus the outgoing value plus the incoming one.

### Step 3 — "A window of fixed size slides across an array, one element in, one element out, each step."
- fig: `FixedWindowTrace`
- Visual: same array, window sum computed once (6), then slid twice: subtract 5 add 0 → sum 1; subtract 2 add 3 → sum 2. Running max tracked at 6.
- Takeaway: "Reuse the previous window's sum — don't resum from scratch."

### Step 4 — "No formula tells you the size in advance. The window has to grow and shrink on its own."
- fig: `VariableWindowSetup`
- Visual: string `"eceba"`, k=2 (at most 2 distinct characters). Show the target answer `"ece"` (length 3) already found, contrasted with `"eceb"` (3 distinct, invalid).
- Narration: a fixed window has one knob (size); a variable window's "size" is itself the answer, so both edges have to move independently.

### Step 5 — Predict. "The window now has three distinct characters. Which pointer moves?"
- fig: `PredictShrink`
- predict options: "Left moves forward until the count drops back to k" (correct), "Right moves backward", "Both pointers reset to 0", "The window stops growing entirely"
- explain: the violation only came from the right edge adding a character; the only way the window's state changes is for the left edge to drop characters, so left is the only pointer that can fix it.

### Step 6 — "Track a frequency count instead of a sum, and the same two pointers bound a window of distinct characters."
- fig: `VariableWindowTrace`
- Visual: trace `"eceba"`, k=2: right walks e,c,e (2 distinct, ok, window "ece" len 3); right adds b (3 distinct, violates) → left shrinks past 'e' (window "cb"... ) until back to ≤2 distinct; continue to the end; final max length 3.
- Takeaway: "Shrinking is the only fix — the violation is monotonic, so left never needs to move backward."

### Step 7 — "Every slide, every shrink, every grow: the pointers only ever move forward."
- fig: `PointerBound`
- Visual: a number line 0..n with left/right pointer positions over time, both strictly non-decreasing; a running total of pointer moves capped at 2n.
- Takeaway: "Each index enters the window once and leaves it once — that's the whole O(n) argument."

### Step 8 — "The window's running maximum reuses a structure this chapter didn't have to invent."
- fig: `WindowMaxReuse`
- Visual: `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, k=3, the monotonic deque from Ch.2 producing `[3, 3, 5, 5, 6, 7]` — reused directly, not re-derived.
- Takeaway: "Sum is invertible (subtract then add); max isn't — that's why the deque exists."

### Step 9 — Recap. "One window, two invariants: a running sum that updates in O(1), a shrink rule that only ever moves forward."
- fig: `Recap`
- Visual: 3 cards — fixed window (sum, O(1) slide), variable window (count, monotonic shrink), window maximum (deque, reused).

## Engagement arc
- Hook: step 1 (recomputing from scratch is visibly wasteful).
- Predicts: step 2 (within first 4 steps) and step 5 — two predicts, full-topic requirement met.
- Surprising number: the 2n total-pointer-movement bound (step 7) — a loop that looks like it could be O(n²) (an inner while loop inside an outer for loop) is actually O(n).
- Takeaways: steps 3, 6, 7, 8 — four takeaways.
- Recap: step 9.

## Narrator's line of thought (beyond description)
- Step 1: why starting from "redo everything" is the natural first instinct, and where the waste actually lives (recomputing the overlap).
- Step 3: the only two things that changed between consecutive windows are named explicitly — that's the whole trick.
- Step 4: frames the shift from "one number, size" to "two independent edges" as the real jump in difficulty.
- Step 6: calls out that this looks like it could backtrack (left could move back later) and explains why it provably never has to.
- Step 7: the "looks O(n²), is actually O(n)" surprise — amortized analysis by counting total pointer moves, not iterations.
- Step 8: ties back explicitly to Ch.2's deque rather than re-deriving it — the point is recognizing reuse, not re-teaching the deque.

## Post-notes headings
- Outcomes (what this unlocks)
- Internals: the monotonicity argument, precisely (why shrink-only-from-left is correct, generalized beyond "at most k distinct" to any monotonic invariant)
- In the lab: the O(n²)/O(n·k) baselines these replace, and the k≥alphabet-size degenerate case
- Production: where fixed windows show up (rate limiters, moving averages) vs. where variable windows show up (longest valid substring/subarray problems)
- Frontier / Where this goes next: streaming windows (bounded memory, pointer to the skipped `Sliding-window streams` topic and exponential histograms), and the handoff to prefix sums for the "many queries, one pass" generalization

## Examples to execute (examples.py)
- Fixed window: `arr=[5,2,-1,0,3]`, k=3 → max sum 6, cross-checked against brute force; also GFG's second instance `[1,4,2,10,23,3,1,0,20]`, k=4 → 39.
- Variable window: `"eceba"`, k=2 → `"ece"` (length 3), cross-checked against brute force; a handful of random strings/k cross-checked against brute force (≥20 random instances).
- Window maximum: `[1,3,-1,-3,5,3,6,7]`, k=3 → `[3,3,5,5,6,7]` (reused instance, re-verified here, not re-derived from scratch).
- Total-pointer-movement instrumentation: count left/right moves on the variable-window run above and assert the count is ≤ 2n.

## Claims list
1. A fixed window's slide cost is O(1) amortized by reusing the previous sum. — GFG source.
2. There are two named types of sliding window: fixed and variable. — GFG source.
3. A variable window expands right and shrinks left while a condition fails/holds. — GFG source + AlgoMaster source.
4. The at-most-k-distinct constraint is monotonic, so left never needs to move backward. — AlgoMaster source.
5. Total pointer movement is bounded by 2n, giving O(n) overall. — AlgoMaster source.
6. Sliding-window maximum needs a monotonic deque because max/min aren't invertible like sum. — reused from `dsa.monotonic-stacks-queues`'s own source.
7. Naive/brute-force baselines are O(n²) or O(n·k). — both sources.

## Progress
- Research: done (SOURCES.md, 22 quotes verified).
- Content plan: done (this file).
- Next: fact-check and red team.
