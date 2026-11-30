# OUTLINE: dsa.divide-conquer-design (refresher, §21.1)

## Learning outcomes
1. Name the split-solve-combine shape in merge sort and binary search, both already known.
2. Write down each algorithm's own recurrence and read its asymptotic cost off the master theorem without re-deriving it.

## Changes from the chapter plan
None. Built exactly to CHAPTER.md's scope for topic 71.

## Reel steps

### 1. Opening — hook, fig `Opening`
- **On screen:** merge sort's split tree (16-key deck) and binary search's split range (12-element array) drawn as two trees, side by side, splitting downward on the same beat.
- **Moves:** both trees draw their first two levels of splits simultaneously (`Draw`), landing together.
- **Values:** the actual 16-key deck and 12-element array (examples.py).
- **Caption:** two algorithms already known, both splitting their input in half before doing anything else. What's the one sentence that describes both?

### 2. PredictShape — predict, fig `PredictShape`
- **Question:** which shape best describes what both algorithms do?
- **Options:** "Split, solve the pieces, combine the answers" (correct); "Sort first, then search"; "Always halve, and never recombine anything"; "Pick the one piece that matters, discard the rest, no recursion".
- **Explain:** both split in half and recurse; they differ only in how much work "combine" costs once the recursive calls return — that's the whole reel.

### 3. MergeSortTemplate — fig `MergeSortTemplate`
- **On screen:** the 16-key deck's recursion unwinding: base cases at depth 4, then merges drawing bottom-up, each merge's comparison count printed beside it (up to n − 1 for an n-element merge).
- **Moves:** merges draw upward level by level (`Draw`), each level's total comparisons counting up.
- **Values:** total 48 comparisons, depth 4 (examples.py).
- **Takeaway:** "Combine does real work here: every level's merges together cost close to n comparisons."

### 4. BinarySearchTemplate — fig `BinarySearchTemplate`
- **On screen:** the same template shape applied to the 12-element array searching for 9: each level halves the live range, and "combine" is just returning what the recursive half found — one comparison, not a merge.
- **Moves:** the live range shrinks (`Draw`) one level per beat, landing on index 7 after 4 iterations.
- **Values:** 4 iterations, found at index 7 (examples.py).
- **Takeaway:** "Same shape as merge sort, but combine costs one comparison instead of up to n — that's the only difference between the two recurrences."

### 5. RecurrenceReveal — fig `RecurrenceReveal`
- **On screen:** the two recurrences written side by side, T(n) = 2T(n/2) + Θ(n) and T(n) = T(n/2) + Θ(1), each with the master theorem's matching case (case 2 both times) and the resulting bound locking on: Θ(n log n) and Θ(log n).
- **Moves:** each recurrence's bound locks on (`Reticle`) once its case is named.
- **Values:** master theorem case 2 for both (examples.py's `master_theorem_case`).
- **Takeaway:** "Read a recurrence's growth off the master theorem's three cases instead of re-deriving it from scratch."

### 6. DepthCompare — fig `DepthCompare`
- **On screen:** both trees' depths side by side — 4 levels for merge sort's 16 keys, 4 iterations for binary search's 12 elements — with their total cost counters next to them: 48 against 4.
- **Moves:** the two counters count up together, landing far apart.
- **Values:** 48 vs 4 (examples.py).
- **Caption:** same depth, wildly different total cost — because the combine step, not the depth, is what you pay for at every level.

### 7. Recap — fig `Recap`
- **On screen:** the two trees collapse to one line each: "split, solve, combine" over merge sort's shape, the same line over binary search's shape, then the two recurrences fading in beneath.
- **Caption:** one template, two algorithms already known, and a recurrence read off a theorem instead of re-derived. The other habit this chapter names doesn't shrink the problem at all.

## Engagement arc
- Hook: step 1 (two known algorithms, one unnamed shared shape).
- Predict: step 2 (within the first four steps, satisfies the refresher minimum of one).
- Surprising number: step 6 (same depth, 48 vs 4 total cost).
- Takeaways: steps 3, 4, 5 (three, at most one per step).
- Recap: step 7.

## Narrator's line of thought, per step
1. She doesn't re-teach merge sort or binary search; she asks what they have in common, before naming it.
2. She sets up the reveal without giving it away: both split, but how much do they pay to put the pieces back together?
3. She names the combine cost explicitly as the quantity that varies, and ties it to the recurrence's f(n) term.
4. She contrasts: same shape, now the combine term is Θ(1), and says what that does to the total.
5. She names the master theorem as a tool for reading recurrences, not deriving them, and shows both recurrences landing in its case 2.
6. She points at the gap (48 vs 4) and says it's entirely the combine step's fault, not the depth.
7. She connects forward: this habit shrinks the problem; the other habit this chapter names does not, and sometimes fails where this one never can.

## Post-notes headings
- **Outcomes:** restates the two learning outcomes.
- **Internals:** the three skipped divide-and-conquer topics named with citations (closest pair of points; Karatsuba and Strassen; FFT-based convolution), each as a case where a smarter *combine* step, not a smarter split, is the whole idea.
- **Lab:** none (refresher; the chapter's lab is carried by topic 73).
- **Production:** none beyond what merge-sort's and binary-search's own topics already carry (not repeated here).
- **Frontier:** Akra–Bazzi (Chapter 1) named as the generalization to unequal-size recursive calls, which the master theorem's three cases don't cover.
- **Where this goes next:** exchange arguments and matroids, next.

## Examples to execute and what each must assert
`examples.py`: merge sort and binary search reimplemented with instrumentation on the topic's own fixed inputs (the same deck and array as `dsa.merge-sort` and `dsa.binary-search-invariants-boundaries`, for continuity); every combine-step cost checked per call; the master theorem's case computed generically (not hard-coded) for both recurrences and checked against the expected case and bound string; the actual counts (48 comparisons, depth 4; 4 iterations) asserted.

## Bridge and handoff
- **Bridge:** word for word, Chapter 20 topic 70's handoff (see CHAPTER.md).
- **Handoff:** word for word, as given in CHAPTER.md topic 71's entry.

## Concept ledger
- **Introduces:** `divide-and-conquer-paradigm`.
- **Uses:** `top-down-merge-sort`, `bottom-up-merge-sort`, `binary-search`, `master-theorem`, `big-o-theta-omega`.
- **Declared:** none.

## Claims list
| Claim | Source |
|---|---|
| Merge sort's recurrence is T(n) = 2T(n/2) + Θ(n), master theorem case 2, Θ(n log n) | CLRS 4th ed. divide-and-conquer chapter; reused from `dsa.merge-sort`'s own analysis |
| Binary search's recurrence is T(n) = T(n/2) + Θ(1), master theorem case 2, Θ(log n) | CLRS 4th ed. divide-and-conquer chapter; reused from `dsa.binary-search-invariants-boundaries`'s own analysis |
| The master theorem's three cases, stated generically | CLRS 4th ed.; reused, no new fetch (CHAPTER.md's reuse note) |
