# Fact-check — dsa.kadane-s-maximum-subarray

Self-review, adversarial pass: every claim re-derived from the fetched source texts in `sources/`,
not from memory of writing the outline.

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | `maxEnding[i] = max(arr[i], maxEnding[i-1] + arr[i])`; answer = max over all `maxEnding[i]` | Confirmed | GfG: "maxEnding at index i = max(maxEnding at index (i - 1) + arr[i], arr[i])". Re-derived independently in Python on `[2, 3, -8, 7, -1, 2, 3]`: trace `2, 5, -3, 7, 6, 8, 11`, answer 11, matching the source's own stated output. |
| 2 | Kadane's algorithm attributed to Jay Kadane, 1984 | Confirmed | cp-algorithms: "This algorithm was proposed by Jay Kadane in 1984." |
| 3 | A negative-sum prefix can be dropped; it can only reduce any sum it's prepended to | Confirmed | cp-algorithms' own proof: "this whole prefix of the array, as well as any suffix, has a negative sum. Therefore, this subarray never contributes to the partial sum of any subarray of which it is a prefix, and can simply be dropped." Restated in the topic's own words for the narration/post-notes, not quoted verbatim there. |
| 4 | Circular max = total sum − minimum subarray sum; all-negative fallback to the ordinary max | Confirmed | GfG: "Maximum Circular Subarray Sum = Total Sum - Minimum Subarray Sum" and the all-negative fallback rule, quoted in SOURCES.md. Re-derived independently in Python on `[8, -8, 9, -9, 10, -11, 12]`: total 11, ordinary max 12, min −11, circular max = 11 − (−11) = 22, matching the source. |
| 5 | The 2D problem reduces to O(n²) 1D passes via row-collapsing | Confirmed | cp-algorithms states the general O(n³) row-pair reduction; GfG's 2D page calls the problem "an extension of the Maximum Subarray Sum" and gives a worked 4×5 instance. Re-derived independently in Python: collapsing each row-range pair to column sums and running the 1D algorithm on the GfG 4×5 matrix gives 29, matching the source. |
| 6 | A segment tree node needs total/best-prefix/best-suffix/best-subarray sums for this query after updates | Derived, not independently sourced | Built from the already-live `dsa.segment-trees-lazy-propagation` topic's own quoted generalization (a segment tree "generalizes to other associative merge operations"), applied here to the specific merge a maximum-subarray query needs. Not claimed as a direct quote from any source — flagged as declared-not-rebuilt, matching the chapter plan's own instruction not to rebuild this structure here. |

## Red team

- **Predict 1 (DP state minimality):** tried the counter-argument that an earlier, non-adjacent
  subarray's sum might matter — it doesn't, because the recurrence only ever asks "best subarray
  *ending at* i," and any subarray not ending at i−1 is never a valid prefix to extend into one
  ending at i. No counter-example found.
- **Predict 2 (circular reduction):** the tempting wrong answer — "run Kadane's directly on the
  array doubled end to end" — was tested directly: on `arr = [5, -2, 5]`, naive Kadane's on the
  doubled array `[5, -2, 5, 5, -2, 5]` reports 16 (wrapping around more than once, double-counting
  the array), while the correct circular answer is 10. Confirms the wrong option is genuinely
  tempting and genuinely wrong, not a strawman.
- **Edge cases tried against `max_circular_subarray`:** all-negative array (`[-3, -1, -5, -2]` →
  correctly falls back to the ordinary max, −1, not 0 or an empty-subarray artifact); single-
  element array (`[5]` → 5, no wraparound possible); no counter-examples found.
- **Edge case tried against `max_subarray`:** all-zero array — both "extend" and "restart" choices
  give the same running value at every step, so the algorithm's correctness doesn't depend on
  strict inequality anywhere in the recurrence; confirmed by tracing `[0, 0, 0]` by hand (any tie-
  breaking in the `max` gives the same final answer, 0).

No corrections to the outline were needed — unlike topics 83/84, no arithmetic slip was found in
this topic's own drafted examples.
