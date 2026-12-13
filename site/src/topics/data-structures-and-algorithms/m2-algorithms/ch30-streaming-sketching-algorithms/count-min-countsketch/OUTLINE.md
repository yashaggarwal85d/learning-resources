# Outline: Count-Min and CountSketch (`dsa.count-min-countsketch`)

## Outcomes
1. Build a Count-Min sketch and compute its (ε, δ) parameters (width, depth) from a desired error bound.
2. State and justify why Count-Min never under-counts, and why CountSketch's median-of-signed-estimates can occasionally over- or under-count but with a tighter, ℓ₂-style guarantee on typical data.
3. Explain, from the structures' own linearity, why a hashed sketch supports decrements (turnstile streams) where Misra–Gries and SpaceSaving (topic 99, identity-indexed, no hashing) cannot.

## Engagement arc
- Hook: step 1, predict (can a few-kilobyte sketch ever report a count below the truth?).
- Predicts: step 1, step 5 (can this structure handle decrements where 99's couldn't?), step 7 (median vs. mean for CountSketch).
- Surprising number: step 4's measured gap (εN worst case vs. the much smaller measured error on the running stream).
- Takeaways: steps 2, 4, 6, 8, 9 (five).
- Recap: step 9 (handoff to Flajolet–Martin/HyperLogLog).

## Steps

### 1. Can a sketch built from a few kilobytes ever report a count below the truth? (hook, predict)
- **fig:** `CountMinHook`
- **Visual:** a d×w grid of empty cells, a stream of items scrolling past, cells lighting as items hash in.
- **Predict:** "For any item, could Count-Min's reported count ever be lower than its true count?" Options: yes, sometimes; yes, but only early in the stream; no, never. **Answer:** no, never — a real, provable guarantee this reel derives from the structure's own update and query rules, not an empirical observation.
- **Narrator's line of thought:** promises a one-sided guarantee and asks the reader to hold the "how" until the structure itself is shown.

### 2. The structure: a grid of counters, one hash per row
- **fig:** `GridUpdate`
- **Visual:** d rows × w columns of counters; one item arrives, one cell per row lights and increments.
- **Beat:** the item hashes into d cells simultaneously (`Draw`, one line per row); each cell increments (`Plot`).
- **Takeaway:** "Count-Min commits every row at once on arrival — there's no eviction rule and no decision about which counter is right." (18 words)
- **Sources:** Cormode's encyclopedia entry, the update-rule formula.

### 3. Why the minimum can never under-count
- **fig:** `MinNeverUnder`
- **Visual:** the d cells an item hashes to, each cell shown as "this item's true count" plus "whatever collided here"; the minimum of the d cells highlighted.
- **Beat:** each cell's bar splits into the item's own share and the colliding share (`Draw`); the smallest cell's bar is circled (`Reticle`).
- **Narrator's line of thought:** every cell the query reads is at least the item's true count, because collisions can only add, never subtract — so the smallest of several numbers that are all at-least-true is still at-least-true.

### 4. The error bound, measured
- **fig:** `BoundMeasured2`
- **Visual:** a worst-case bar (εN) next to a much shorter measured-error bar on the chapter's running stream, mirroring topic 99's step 3.
- **Beat:** worst-case bar draws fully (`Draw`); measured bar grows to its real, smaller value (`Plot`).
- **Takeaway:** "The worst-case bound is real, but a sketch sized for it does much better on real, skewed data." (18 words)
- **Sources:** Theorem 1 (Cormode's entry): w = ⌈e/ε⌉, d = ⌈ln(1/δ)⌉.

### 5. Could this structure handle removals, where Misra–Gries and SpaceSaving couldn't? (predict)
- **fig:** `LinearityReveal`
- **Visual:** two sketches side by side combining by addition into one; then a sketch with a negative update subtracting from a cell.
- **Predict:** "Topic 99's structures couldn't support a decrement — there was no slot to find for an evicted item. Can Count-Min handle an item being removed from the stream?" Options: no, same limitation; yes, because every cell is just a sum, so subtracting works the same as adding; only with a special eviction rule. **Answer:** yes — because every cell is a linear sum of updates, subtracting a departure is exactly as valid an operation as adding an arrival, with no eviction rule to "undo."
- **Narrator's line of thought:** names explicitly why this is a structural difference from topic 99, not a minor improvement — hashing has no candidates to evict, so there's nothing a decrement could break.

### 6. CountSketch: the same grid, with a sign and a median
- **fig:** `SignedRows`
- **Visual:** the same grid, but each row also flips a random +1/−1 sign per item before adding; the d signed estimates laid out, with the median picked out instead of the minimum.
- **Beat:** signs flash (`cherry`/`crema`) as an item arrives (`Draw`); the row estimates sort and the middle one is circled (`Reticle`).
- **Takeaway:** "CountSketch adds a random sign to every row and reads off the median, not the minimum, of the estimates." (18 words)
- **Sources:** Charikar–Chen–Farach-Colton, the Estimate(C, q) = median rule.

### 7. Why the median, not the mean? (predict)
- **fig:** `MedianVsMean`
- **Visual:** the same d signed estimates; a mean marker and a median marker shown at different positions after one row gets a single very large colliding item.
- **Predict:** "If CountSketch used the mean of the d signed estimates instead of the median, what would go wrong?" Options: nothing, they're equivalent; one unusually large colliding item in a single row could throw the mean off arbitrarily, but the median is robust to it; the mean would be more accurate. **Answer:** one bad row can drag the mean arbitrarily far, but the median only breaks if more than half the rows are bad — which the row count is chosen to make unlikely.
- **Narrator's line of thought:** connects this directly to the paper's own variance argument: the bound is on the variance of a single row's estimate, not its worst case, which is exactly why a robust combiner (median) rather than a direct average is needed.

### 8. Conservative update: raise a counter only as far as the estimate needs
- **fig:** `ConservativeUpdate`
- **Visual:** two versions of the same arrival: the normal update (every row's cell rises by the full count, `taupe` ghost) against conservative update (cells rise only up to the new point-query estimate, `caramel`).
- **Beat:** the ghost bars draw to their full height (`Draw`); the real bars draw to their smaller, capped height (`Plot`).
- **Takeaway:** "Conservative update raises a counter only as far as the point estimate already requires, shrinking error for insertion-only streams." (18 words)
- **Sources:** Estan and Varghese, the original multistage-filter conservative-update rule; Cormode's entry crediting it for Count-Min.

### 9. A different kind of question is next (recap)
- **fig:** `WhyBitPatternsNext`
- **Visual:** the grid from this topic, relabelled "how often," beside a single hash value's bit pattern, relabelled "how many, at all."
- **Takeaway:** "Count-Min and CountSketch answer how often an item occurs; the next question — how many distinct items at all — needs a different trick entirely." (20 words)
- **Narrator's line of thought:** closes on the handoff: counting frequency and counting distinctness are different questions, and the next topic's trick (watching the rarity of a bit pattern) doesn't count anything at all.

## Post-notes headings
- **Outcomes:** the three outcomes above.
- **Internals:** a real implementation's choice of hash family (pairwise-independent, per topic 98) and why d is kept small (≤ 10 in practice, per Cormode's entry) rather than large.
- **Lab:** `examples.py`'s own measured numbers — the worst-case vs. measured gap (step 4), and a direct comparison of Count-Min vs. CountSketch error on the same skewed stream, plus conservative update's measured improvement.
- **Production:** a real, current implementation that ships Count-Min (Redis's `CMS` module or the Apache DataSketches `CountMinSketch`, verified at build time) and states its own parameters the way this topic does.
- **Frontier:** named pointers beyond this topic's scope — Count-Min-Log, learned sketches — not built.
- **Where this goes next:** Flajolet–Martin and HyperLogLog's shift from counting frequency to counting distinctness via bit-pattern rarity.

## Examples to execute
- `examples.py`: Count-Min and CountSketch implementations on the chapter's shared skewed stream; assert Count-Min's one-sided guarantee (never under-counts) and its εN-with-probability bound; assert CountSketch's two-sided error and compare its typical accuracy against Count-Min's on the same stream; implement conservative update and assert it never breaks the one-sided bound while measurably reducing error; a small worked turnstile example (insert then remove) showing Count-Min's estimate correctly returns to its pre-insert value where an identity-indexed structure has no equivalent operation.

## Bridge
Word for word, topic 99's handoff (already in `registry.ts` for `dsa.heavy-hitters-misra-gries`): "Misra–Gries and SpaceSaving answer one question — who are the frequent items — by keeping counters for candidates only, decided without hashing. That rule cannot support a decrement: there is no slot to find for an item it already evicted. The next structure answers a bigger question — the approximate count of every item, frequent or not, and in a stream that both adds and removes — by giving up the identity-indexed table for one indexed by a hash. Count-Min and CountSketch, next."

## Handoff
"Count-Min and CountSketch answer 'how often' for any item, with and without decrements, by hashing into counters. The next question is different in kind, not degree: not how often does an item occur, but how many distinct items occurred at all — and the trick that answers it does not count anything, it watches how unlikely a hash value's pattern of bits is. From Flajolet–Martin to HyperLogLog, next."

## Concept ledger
- **Introduces:** `count-min-sketch`, `countsketch`, `linear-sketch`, `conservative-update`, `one-sided-error`, `two-sided-error`.
- **Uses:** `heavy-hitters-summary`, `mergeable-summary`, `streaming-model`, `turnstile-model`, `pairwise-independent-hashing`, `streaming-lower-bound`.
- **Declared:** none.

## Claims list
1. Count-Min's structure: w columns, d rows, d independent pairwise-independent hash functions. (Cormode's entry)
2. Update rule: on (item, count), add to one cell per row. (Cormode's entry)
3. Query rule: the minimum of the d cells. (Cormode's entry)
4. One-sided error: the estimate is never below the truth. (Cormode's entry, Theorem 1)
5. Error bound: with w = ⌈e/ε⌉, d = ⌈ln(1/δ)⌉, over-estimate is at most ε‖a‖₁ with probability ≥ 1−δ. (Cormode's entry, Theorem 1)
6. Linearity: sketches add, subtract and scale as the underlying vectors do. (Cormode's entry)
7. Linearity is what enables turnstile (decrement) support, contrasted with topic 99's identity-indexed structures. (Builder's own connection, checked directly against both topics' update rules)
8. Conservative update's rule and origin (Estan and Varghese). (Estan–Varghese, quoted directly; Cormode's entry crediting it)
9. CountSketch's structure: adds a random sign per row, queries by median. (Charikar–Chen–Farach-Colton)
10. CountSketch's error is governed by a variance bound tied to the ℓ₂ (sum-of-squares) norm of colliding items, not Count-Min's ℓ₁ norm. (Charikar–Chen–Farach-Colton, Lemma 1/2)
11. Median over mean: a single large colliding item can corrupt the mean arbitrarily but only corrupts the median if more than half the rows are bad. (Charikar–Chen–Farach-Colton, the paper's own stated reason)
