# Outline: Heavy hitters: Misra–Gries and SpaceSaving (`dsa.heavy-hitters-misra-gries`)

## Outcomes
1. Run Misra–Gries by hand on a short stream and state its deterministic error bound from the counter count alone.
2. Run SpaceSaving on the same stream and explain why its per-item bound can beat Misra–Gries' worst case, and why its counters always over-estimate where Misra–Gries' always under-estimate.
3. Merge two distributed summaries with the paper's actual algorithm (sum all counters, subtract the (k+1)-th largest, drop non-positive ones) and state why the combined bound still holds.

## Changes from the chapter plan
`CHAPTER.md`'s description of the merge step ("merging two k-slot summaries by summing shared candidates' counts and keeping the top-k by count") is a simplification that does not match Agarwal et al.'s actual algorithm, confirmed by reading the paper directly (`SOURCES.md`): the real algorithm sums *every* counter from both summaries (treating an absent candidate as count 0, so up to 2k counters after combining, not just the shared ones), then takes the (k+1)-th largest resulting counter as a threshold, subtracts it from every counter, and discards non-positive results. This outline and the reel build the real algorithm; `CHAPTER.md` is not edited (per the skill's rule), but this correction is recorded here as the authoritative version.

## Engagement arc
- Hook: step 1, predict (the heavy-hitters promise: k counters for a billion-item stream).
- Predicts: step 1, step 5 (SpaceSaving vs Misra-Gries over/under-estimate direction), step 8 (the merge's prune step). Three predicts, full topic.
- Surprising number: step 3's measured gap (the true bound vs. the much smaller observed error on the running-example stream).
- Takeaways: steps 2, 4, 6, 7, 9 (five).
- Recap: step 9 (handoff to Count-Min/CountSketch).

## Steps

### 1. k counters for a billion-item stream (hook, predict)
- **fig:** `HeavyHittersHook`
- **Visual:** the chapter's "stream through a small box" visual: a log of URLs scrolling past a box holding exactly 10 labelled counter slots.
- **Beat:** the log scrolls (`Draw`); the 10 slots sit empty, then start filling as items arrive (`Plot`).
- **Predict:** "With only 10 counters, tracking a stream of 10,000 events, how far off can the reported count for the single most-requested URL be, in the worst case?" Options: never off by more than 10; off by up to 1,000; it depends on the data, no guarantee at all. **Answer:** off by up to ⌊10,000/10⌋ = 1,000 — a real, provable, data-independent bound, derived in step 2.
- **Narrator's line of thought:** promises a guarantee that holds for every possible stream, not just friendly ones — echoing topic 98's "worst case" vocabulary.

### 2. The reduction rule: delete k distinct items at once
- **fig:** `MisraGriesReduction`
- **Visual:** the 10-slot box, now showing the reduction step: an 11th distinct item arrives, triggering every one of the 10 slots to lose one count (`cherry` flash on all 10 simultaneously), with any slot that hits 0 vacated.
- **Beat:** 9 slots occupied normally (`Draw`, items matching existing slots just increment); the 10th distinct arrival triggers the all-slots decrement (`Reticle` on the moment).
- **Takeaway:** "Misra–Gries never evicts one item outright — it decrements every candidate at once, which is what makes the error bound provable." (19 words)
- **Sources:** Misra and Gries, Theorem 1 and Algorithm (3).

### 3. The bound, measured on the running stream
- **fig:** `BoundMeasured`
- **Visual:** a bar for the worst-case bound (N/k) next to a much shorter bar for the actual measured gap on the chapter's log-of-URLs example.
- **Beat:** the worst-case bar draws fully (`Draw`); the measured bar grows to its much smaller real value (`Plot`).
- **Narrator's line of thought:** the surprising number — the guarantee is real and tight in the worst case, but typical data does much better, and the reel shows both numbers honestly rather than only the flattering one.

### 4. SpaceSaving: give the benefit of the doubt
- **fig:** `SpaceSavingUpdate`
- **Visual:** the same 10-slot box, but now a new, unmonitored item replaces the *minimum*-count slot outright, inheriting min+1 instead of triggering a global decrement.
- **Beat:** the minimum slot is found (`Reticle`); it's replaced and bumped to min+1 (`Draw`).
- **Takeaway:** "SpaceSaving replaces only the smallest counter, giving new items the benefit of the doubt instead of taxing everyone." (18 words)
- **Sources:** Metwally, Agrawal and El Abbadi, Figure 1 (the Space-Saving algorithm) and the paper's own "benefit of the doubt" phrase.

### 5. Which way does the error point? (predict)
- **fig:** `OverVsUnderEstimate`
- **Visual:** two number lines, one for Misra–Gries (true count sitting *above* the reported count, an under-estimate gap drawn in `cherry`) and one for SpaceSaving (true count sitting *below* the reported count, an over-estimate gap).
- **Predict:** "Misra–Gries' reported count for a candidate it tracks is always... Options: an under-estimate of the truth; an over-estimate; sometimes either way." SpaceSaving's reported count for a candidate it tracks is always... (paired options). **Answer:** Misra–Gries always under-estimates (Lemma 1 of the Agarwal et al. paper, restated from Misra–Gries' own counter-decrement rule); SpaceSaving's monitored counters always over-estimate (Theorem 2, counti ≥ Fi — a claim about tracked candidates, not about an item with no counter at all, a precision confirmed by actually running `examples.py` — see FACT-CHECK.md red-team item 0).
- **Narrator's line of thought:** this asymmetry is easy to get backwards and worth dwelling on, since both algorithms "guarantee an error bound" but in opposite directions.

### 6. The minimum counter bounds everything (SpaceSaving's proof)
- **fig:** `MinBoundsError`
- **Visual:** the SpaceSaving box with its current minimum counter value highlighted; a second panel shows any item whose *true* frequency exceeds that minimum is provably still in the box.
- **Takeaway:** "SpaceSaving's minimum counter value bounds every over-estimate at once, and any truly frequent item is provably never evicted." (18 words)
- **Sources:** Metwally, Agrawal and El Abbadi, Lemma 1 and Theorem 1.

### 7. Two algorithms, one structure
- **fig:** `IsomorphismReveal`
- **Visual:** the Misra–Gries box and the SpaceSaving box sliding together and overlapping exactly, their slots lining up one to one.
- **Takeaway:** "Misra–Gries and SpaceSaving are proven the same structure underneath, so a mergeability proof for one gives both." (18 words)
- **Sources:** Agarwal et al., "SpaceSaving summaries for heavy hitters are isomorphic."

### 8. Merging two summaries: sum, then prune (predict, surprising mechanism)
- **fig:** `MergeSumPrune`
- **Visual:** two 10-slot boxes from two machines sliding together (the chapter's merge visual from `CHAPTER.md`), their counters summing slot by slot — up to 20 counters briefly — then a threshold line sweeping in at the 11th-largest value, subtracting it from every counter, and the ones that hit zero or below vanishing.
- **Predict:** "After summing two summaries' counters, which step keeps the result down to k counters again: deleting the smallest ones outright, or something else?" Options: delete the smallest outright; subtract the (k+1)-th largest from everyone, then drop non-positives; keep only items both summaries tracked. **Answer:** subtract the (k+1)-th largest counter from every counter, then drop non-positives — a genuinely different, more careful operation than a plain "keep the biggest," proven to preserve the error bound (not just asserted).
- **Narrator's line of thought:** flags this as the one place this reel corrects the chapter's own working assumption, modelling honest correction the way topic 98's step 8 modelled honest extension.

### 9. What hashing buys that counting by identity can't (recap)
- **fig:** `WhyHashingNext`
- **Visual:** the merged box from step 8, now relabelled "candidates only" beside a ghost of "every item", with a question mark over the ghost.
- **Takeaway:** "Both algorithms track candidates by identity, with no hashing — the next topic trades that for coverage of every item." (19 words)
- **Narrator's line of thought:** closes on the handoff, naming explicitly what's still missing (no decrements, no answer for non-candidate items) as the reason the next topic exists.

## Post-notes headings
- **Outcomes:** the three outcomes above.
- **Internals:** the Stream-Summary data structure (buckets of equal-count elements in a sorted doubly linked list) that gives SpaceSaving O(1) amortized updates; named from the source, not re-implemented in full.
- **Lab:** `examples.py`'s own measurements — the worst-case vs. measured gap (step 3), and a brute-force check that the merge algorithm's error bound holds on two small synthetic streams.
- **Production:** both algorithms are cash-register only (no decrements) — tying back to topic 98's model vocabulary — and naming one real system that ships Misra-Gries-style heavy-hitter tracking (found at research time).
- **Frontier:** named pointers to further heavy-hitter variants beyond this topic's scope (not built).
- **Where this goes next:** Count-Min and CountSketch's move from identity-indexed counters to hashed ones, and turnstile support.

## Examples to execute
- `examples.py`: Misra–Gries and SpaceSaving implementations; run both on a shared synthetic stream (reusing the chapter's log-of-URLs scenario) and assert the stated bounds hold; implement the real merge algorithm and assert it preserves both size and the error bound on two split sub-streams; assert the direction of error (under vs. over) for each algorithm.

## Bridge
Word for word, topic 98's handoff (already in `registry.ts` for `dsa.streaming-model-lower-bounds`): "Exact is provably too expensive here — that is what the lower bound just showed, not a lament. So every structure from here on makes the same trade on purpose: it gives up exactness for a stated, bounded error, in exchange for staying far below that Ω(n) wall. The simplest version of that trade needs no hashing and no randomness at all: a small, fixed table of counters, updated by one rule, that is provably never off by more than a stated amount. Heavy hitters: Misra–Gries and SpaceSaving, next."

## Handoff
"Misra–Gries and SpaceSaving answer one question — who are the frequent items — by keeping counters for candidates only, decided without hashing. That rule cannot support a decrement: there is no slot to find for an item it already evicted. The next structure answers a bigger question — the approximate count of every item, frequent or not, and in a stream that both adds and removes — by giving up the identity-indexed table for one indexed by a hash. Count-Min and CountSketch, next."

## Concept ledger
- **Introduces:** `heavy-hitters-summary`, `misra-gries-algorithm`, `space-saving-algorithm`, `deterministic-error-bound`, `mergeable-summary`.
- **Uses:** `streaming-model`, `cash-register-model`, `streaming-lower-bound`, `amortized-cost`, `binary-heap`.
- **Declared:** none.

## Claims list
1. Misra-Gries maintains a bag of at most k-1 distinct candidates; on a k-th distinct arrival, decrement every candidate by 1. Source: Misra and Gries, Theorem 1/Algorithm (3).
2. Misra-Gries' error bound: under-estimates true frequency by at most N/k. Source: Misra and Gries, Theorem 1 (confirmed via the division-not-addition correction in FACT-CHECK.md); restated as n/(k+1) by Agarwal et al.
3. SpaceSaving's update rule: increment if monitored, else evict the minimum and insert at min+1. Source: Metwally, Agrawal and El Abbadi, Figure 1.
4. SpaceSaving's error bound: min ≤ N/m. Source: Metwally, Agrawal and El Abbadi, Lemma 1.
5. Any item with true frequency above min is guaranteed monitored. Source: same paper, Theorem 1.
6. Every SpaceSaving counter over-estimates (counti ≥ Fi). Source: same paper, Theorem 2.
7. Misra-Gries and SpaceSaving are isomorphic. Source: Agarwal et al.
8. The merge algorithm: sum all counters, subtract the (k+1)-th largest, drop non-positives. Source: Agarwal et al., the paper's own merging-algorithm description.
9. The merge preserves O(1/ε) size and the error bound. Source: Agarwal et al., Theorem 1.
10. Both algorithms are cash-register only. Source: builder's own observation (neither paper's update rule supports a decrement operation) — flagged as derived, not quoted, in FACT-CHECK.md.
