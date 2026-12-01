# OUTLINE — dsa.prefix-sums-difference-arrays

## Learning outcomes
1. Build and query a 1D prefix-sum array in O(1) per query after an O(n) precomputation, and the 2D generalization for rectangle-sum queries.
2. Explain why prefix XOR works by the identical construction, because XOR is its own inverse.
3. Solve subarray-sum-equals-k with a hash map of prefix-sum frequencies, and state why a sliding window can't be used once negative numbers are allowed.
4. Apply a difference array to answer a batch of range "add v" updates in O(1) each, recovering the final array with one prefix-sum pass (1D and 2D).

## Bridge (from dsa.sliding-windows, verbatim handoff)
"A window adapts one pass to one query; the next topic answers many range queries at once by precomputing a single pass up front."

## Handoff (to dsa.kadane-s-maximum-subarray, per CHAPTER.md)
"A prefix sum answers a range query; the next topic asks a harder question about a range: not its sum, but the best sum any subarray inside it can reach."

## Concept ledger
- `introduces`: `prefix-sum-1d`, `prefix-sum-2d`, `prefix-xor`, `subarray-sum-equals-k`, `difference-array`
- `uses`: `hash-function`, `big-o-theta-omega`
- `declared`: (none)

## Reel steps (storyboard)

### Step 1 — Hook. "Fifty range-sum queries on the same array, answered by re-summing from scratch every time."
- fig: `OpeningProblem`
- Visual: a 5-element array, several [L,R] query brackets drawn one at a time, each re-summed from its own elements; a running counter of total additions performed ticks upward.
- Narration beyond description: this is the same shape of waste the sliding window topic opened on, but now the queries aren't adjacent or incremental — they jump anywhere in the array.
- Takeaway: none (hook step).

### Step 2 — Predict. "Precompute one running total array up front. How fast can each query answer now?"
- fig: `PredictQuerySpeed`
- predict options: "O(1) — one subtraction" (correct), "O(log n) — binary search the precomputed array", "O(sqrt n) — block decomposition", "Depends on how far apart L and R are"
- explain: the precomputed array already holds the running total up to every index; a range sum is just the difference of two of those totals, regardless of how far apart they are.

### Step 3 — "Build the running total once: PRE[i] = PRE[i-1] + ARR[i]. Each range sum is now one subtraction."
- fig: `PrefixSum1D`
- Visual: `ARR = [4, 2, 1, -1, 3]` building into `PRE = [4, 6, 7, 6, 9]` left to right; then a query [1,3] answered as `PRE[3] - PRE[0] = 2`.
- Takeaway: "One O(n) pass replaces every future range-sum query with a single subtraction."

### Step 4 — "The same idea in two dimensions: one running total per cell answers any rectangle's sum."
- fig: `PrefixSum2D`
- Visual: a small matrix building its prefix-sum table cell by cell (current + top + left − top-left), then a rectangle query answered via inclusion-exclusion.
- Takeaway: none (not a predict, not forced; content-dense step, no extra sentence needed since the arithmetic is the content).

### Step 5 — Predict. "XOR has no subtraction. Does the same precompute-and-cancel trick still work?"
- fig: `PredictXor`
- predict options: "Yes — XOR is its own inverse" (correct), "No — XOR needs a completely different structure", "Only for ranges that start at index 0", "Only when the range length is even"
- explain: `a XOR a = 0` for any value, which is exactly the property "subtraction" relies on for addition (`a - a = 0`); applying the same prefix value twice cancels it out, so the identical construction and the identical query formula both carry over unchanged.

### Step 6 — "Prefix XOR works the same way: build it once, cancel the overlap on each query."
- fig: `PrefixXor`
- Visual: `arr = [1, 2, 1, 2, 5]` building into `prefixXor = [1, 3, 2, 0, 5]`; a range XOR query shown as `Xor[R] XOR Xor[L-1]`.
- Takeaway: "Same construction, same query shape — only the operation changed."

### Step 7 — "Negative numbers break the sliding window. A hash map of prefix sums counts every subarray summing to k instead."
- fig: `SubarraySumK`
- Visual: `arr = [10, 2, -2, -20, 10]`, `k = -10`; the running prefix sum traced index by index, a hash map of prefix-sum frequencies filling in, and each of the 3 matching subarrays highlighted as they're found.
- Takeaway: "A sliding window needs a monotonic sum to know which side to shrink — negative numbers take that away."

### Step 8 — "A difference array runs prefix sums in reverse: mark where a change starts and stops, not the full range."
- fig: `DifferenceArray1D`
- Visual: `arr = [1, 2, 3, 4, 5]`, two range-add operations `[1,3,+10]` and `[2,4,-5]` applied as four marks on a helper array, then one prefix-sum pass recovering the final array `[1, 12, 8, 9, 0]`.
- Takeaway: "Each update costs O(1); the whole batch is resolved in a single O(n) pass at the end."

### Step 9 — "The same four-corner trick, one dimension up, updates a whole rectangle in constant time."
- fig: `DifferenceArray2D`
- Visual: a grid with one rectangle update applied as four corner marks, then a 2D prefix-sum pass recovering the final matrix.
- Takeaway: none (direct generalization of step 8, content carries it).

### Step 10 — Recap. "One running total, four jobs: range sums, range XORs, counting subarrays, and batched updates."
- fig: `Recap`
- Visual: 4 cards — prefix sum (range sum), prefix XOR (range XOR), subarray-sum-k (hash map + prefix sum), difference array (batched updates).

## Engagement arc
- Hook: step 1 (visibly wasteful re-summing).
- Predicts: step 2 (within first 4 steps) and step 5 — two predicts, full-topic requirement met.
- Surprising number/idea: step 5's reveal that XOR's self-inverse property makes an addition-shaped trick transfer unchanged to a completely different operation.
- Takeaways: steps 3, 6, 7, 8 — four takeaways.
- Recap: step 10.

## Narrator's line of thought (beyond description)
- Step 1: frames this as the same "stop redoing work" instinct from the sliding window topic, but now for queries that jump around rather than slide.
- Step 3: names explicitly which two stored values a query actually needs, and why that's independent of how far apart L and R are.
- Step 5: poses the generalization question directly — what property of addition did the trick actually depend on? — before revealing it's the self-inverse property, not addition itself.
- Step 7: calls out the exact reason the previous topic's tool (sliding window) stops working here: shrinking a window assumes growing it only makes the sum move one direction, which negative numbers break.
- Step 8: frames the difference array as prefix sums run backwards — the same machinery, applied to updates instead of queries.

## Post-notes headings
- Outcomes (what this unlocks)
- Internals: the self-inverse argument, precisely (why any operation with an identity and a two-sided inverse admits the same prefix trick, generalizing beyond sum and XOR)
- In the lab: the O(N·Q) / O(n²) baselines these replace, and the subarray-sum-equals-k correctness argument (why `currSum - k` in the map means a valid subarray)
- Production: where prefix sums and difference arrays show up (histogram/heatmap precomputation, batch scheduling of range-based resource allocation)
- Frontier / Where this goes next: Fenwick trees and segment trees (already-live Ch.8 topics) as the mutable generalization when the array itself needs to change between queries; handoff to Kadane's algorithm for "best subarray sum" rather than "exact range sum"

## Examples to execute (examples.py)
- 1D prefix sum: `ARR = [4, 2, 1, -1, 3]` → `PRE = [4, 6, 7, 6, 9]`; range query [1,3] → 6; cross-checked against brute-force summing, plus random instances.
- 2D prefix sum: the GfG 4×4 instance (`1..16` row-major) → its full prefix table; a submatrix query cross-checked against brute-force summing.
- Prefix XOR: `arr = [1, 2, 1, 2, 5]` → `prefixXor = [1, 3, 2, 0, 5]`; a range XOR query via `Xor[R] XOR Xor[L-1]`, cross-checked against brute-force XOR-ing, plus random instances.
- Subarray-sum-equals-k: `arr = [10, 2, -2, -20, 10]`, `k = -10` → 3; cross-checked against brute-force O(n²) scan, plus random instances including negative numbers.
- 1D difference array: `arr = [1, 2, 3, 4, 5]`, `opr = [[1, 3, 10], [2, 4, -5]]` → `[1, 12, 8, 9, 0]`; cross-checked against direct range-add simulation.
- 2D difference array: a small matrix with 2 rectangle updates, cross-checked against direct cell-by-cell updates.

## Claims list
1. A 1D prefix array answers a range-sum query in O(1) after an O(n) precomputation, replacing an O(N·Q) brute force. — GfG precomputation source.
2. The 2D generalization answers a submatrix-sum query via inclusion-exclusion. — GfG precomputation + 2D prefix sum sources.
3. Prefix XOR is the identical construction with XOR in place of addition. — GfG prefix XOR source (construction only; the range-query formula and self-inverse justification are this topic's own derived extension, verified independently).
4. Subarray-sum-equals-k is solved with a hash map of prefix-sum frequencies in O(n) time/space. — GfG subarray-sum-k source.
5. A sliding window can't solve subarray-sum-equals-k once negative numbers are allowed. — derived claim (not directly quoted), verified by counter-example and stated as such in FACT-CHECK.md.
6. A 1D difference array applies a batch of range updates in O(1) each, recovering the final array with one O(n) prefix-sum pass. — GfG 1D difference array source.
7. The 2D difference array is an explicit extension of the 1D one, using a four-corner update and an O(n·m) reconstruction. — GfG 2D difference array source.

## Progress
- Research: done (SOURCES.md, 25 quotes verified across 6 sources).
- Content plan: done (this file).
- Next: fact-check and red team.
