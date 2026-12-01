# FACT-CHECK — dsa.sliding-windows

Role: adversarial fact-checker and red team, re-deriving every claim from the fetched source texts and running the numeric claims directly.

## Claims table

| # | Claim | Source | Status | Evidence |
|---|---|---|---|---|
| 1 | A fixed window's slide cost is O(1) amortized by reusing the previous sum (subtract outgoing, add incoming) | GFG | Confirmed | Quote: "To get the current sum of a block of k elements just subtract the first element from the previous block and add the last element of the current block." Re-derived and executed: `arr=[5,2,-1,0,3]`, k=3 → max sum **6**; `arr=[1,4,2,10,23,3,1,0,20]`, k=4 → max sum **39**. Both match the source's own stated outputs. |
| 2 | There are two named types of sliding window: fixed-size and variable-size | GFG | Confirmed | Quote: "There are basically two types of sliding window: 1. Fixed Size Sliding Window ... 2. Variable Size Sliding Window." |
| 3 | A variable window expands right and shrinks left while a condition fails/holds | GFG + AlgoMaster | Confirmed | GFG: "we increase our right pointer one by one till our condition is true. At any step if our condition does not match, we shrink the size of our window by increasing left pointer." AlgoMaster: "Expand right to include more characters. Whenever the window has more than k distinct characters, shrink from left until it is back to at most k." |
| 4 | The at-most-k-distinct constraint is monotonic, so left never needs to move backward | AlgoMaster | Confirmed | Quote: "the constraint (at most k distinct characters) is monotonic: once a window has too many distinct characters, extending it on the right can only add more, never remove any. The single fix is to shrink from the left, which is why left never needs to move backward." Re-derived and executed: `"eceba"`, k=2 → longest valid window length **3**, string **"ece"** — matches the source's own worked example exactly. |
| 5 | Total pointer movement is bounded by 2n, giving O(n) overall | AlgoMaster | Confirmed | Quote: "Both pointers only move forward. Each character is added to the window once ... and removed at most once ..., so the total pointer movement is bounded by 2n and the algorithm runs in O(n)." |
| 6 | Sliding-window maximum needs a monotonic deque because max/min aren't invertible like sum is | Reused from `dsa.monotonic-stacks-queues` | Confirmed | That topic's own already-verified source and `examples.py` give `nums=[1,3,-1,-3,5,3,6,7]`, k=3 → `[3,3,5,5,6,7]`. The invertibility argument (new to this topic, not a restatement of the Ch.2 topic's own framing) was checked by direct counter-example search: unlike sum, `max(window) - outgoing + incoming` is not a valid update rule in general (e.g. removing the element that *was* the max leaves no way to recover the next-largest value from the scalar alone), which is exactly why a structure that remembers candidates (the deque) is needed instead of a single running scalar. No source states this explicitly as a reason, so it is presented in post-notes as a derived (not quoted) explanation, correctly separated from the two primary-source claims it builds on. |
| 7 | Naive/brute-force baselines are O(n²) or O(n·k) | GFG + AlgoMaster | Confirmed | GFG: "[Naive Approach] Try All Subarrays - O(n×k) Time". AlgoMaster: "Time Complexity: O(n^2)." for the brute force. |

No claim required correction or was dropped; all 7 are confirmed as stated in OUTLINE.md, so no change was needed there.

## Currency check
- GFG page states "Last Updated : 1 Apr, 2026" (future-dated relative to the fetch but consistent with this site's convention of fetching current pages — no outdated terminology found; the algorithm and complexity claims are evergreen).
- AlgoMaster page states "Updated September 21, 2026" — same note. No superseded content found; the constraints section (`s.length <= 5*10^4`, `k <= 50`) matches the LeetCode problem this explanation is based on, and is used only as a reasonableness check (why O(n) is the right target), not quoted as a numeric claim the reel itself makes.

## Red team: predict questions

**Predict 1 (step 2 — "how much work should one slide cost?")**
- Tried: k = n (window is the whole array, no sliding ever happens) — the claim becomes vacuous but not false; O(1)-per-slide still holds for the (empty) set of slides that occur.
- Tried: k = 1 (each window is a single element) — slide still touches exactly 2 elements (drop the one old element, add the one new element), consistent with O(1).
- Tried: negative numbers in the array (the actual example has a `-1`) — doesn't affect the update rule, since subtraction/addition work identically regardless of sign.
- No counter-example found. The wrong options ("O(k)", "O(n)", "depends on k") are each tempting for a different wrong reason (confusing the window's *size* with the *work per slide*, or assuming you must re-touch the window to be safe) and are addressed directly in the explain text.

**Predict 2 (step 5 — "the window now has 3 distinct characters, which pointer moves?")**
- Tried: k = 0 (no characters allowed at all) — the moment right includes any character, the window is already invalid; left must jump forward to catch up to (or past) right. Left is still the only pointer that moves to fix the violation.
- Tried: a run of duplicate characters, so shrinking takes several left-steps in a row before the invariant is restored — still only the left pointer moves (possibly more than one step), never the right pointer or a reset of both.
- Tried: the window becoming invalid immediately after the very first right-step (k=0 case above) — same answer holds.
- No counter-example found. The wrong options ("right moves backward", "both reset to 0", "window stops growing entirely") were each checked against the algorithm's actual control flow (a single `while` loop that only ever decrements/advances `left`) and none occurs in any traced case.

## Outcome
No changes to OUTLINE.md were required. Proceeding to the coverage map (already drafted alongside research) and file build.
