# FACT-CHECK — dsa.cyclic-sort-place-index

Role: adversarial fact-checker and red team, re-deriving every claim from the fetched source
texts in `sources/`, independent of OUTLINE.md's framing.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | The cyclic-sort invariant: value x (1≤x≤n) belongs at index x-1; each swap places ≥1 element home | Confirmed | `sources/gfg-cyclic-sort.txt` line 476: "move each element in the array to its correct position based on its value... placed at the (x-1)th index." Re-derived the amortized-cost argument independently in examples.py: ran `cyclic_sort` on 500 random 1..n permutations, counted swaps, confirmed swap count < n every time (never n² behavior). |
| 2 | Worked instance `[2,-3,4,1,1,7]` → smallest missing positive 3 | Confirmed | `sources/gfg-cyclic-sort.txt` describes this exact example in its walkthrough section (the final-scan rule, line 477: "The first place where the number doesn't match its index gives us the first missing positive number"); re-ran independently in examples.py, got 3. |
| 3 | Precise swap condition `arr[i] != arr[arr[i]-1]`, not `arr[i] != i+1`; worked instance `[1,1,2,3,3,5]` → missing `[4,6]`, duplicate `[1,3]` | Confirmed | `sources/gfg-dup-missing.txt`: "If the value of arr[i] != arr[arr[i] - 1] is true... swap arr[i] and arr[arr[i] - 1]" and the worked example's stated output "Missing Numbers: [4, 6] / Duplicate Numbers: [1, 3]". Re-ran independently: `cyclic_sort_dup_missing([1,1,2,3,3,5])` → missing `[4,6]`, dup `[1,3]` — matches exactly. |
| 4 | Sign-marking: negate the value at the index a seen value points to; a value already negative identifies a repeat; worked instance `[1,3,2,1]` → duplicate 1 | Confirmed | `sources/gfg-sign-marking.txt`: "mark the visited elements as -ve. The moment we arrive at the visited element (-ve element) we are going to return the index of that element." Re-ran independently in examples.py on `[1,3,2,1]`, got duplicate 1. |
| 5 | Sign-marking's precondition: array size n+1, values 1..n, so index 0 is never itself pointed at | Confirmed (by direct inspection of the source's own worked setup, not a separately quoted sentence) | `sources/gfg-sign-marking.txt`'s problem statement is explicitly stated for "positive integers from 1 to n where the size of array is n + 1" — index 0 is structurally excluded from ever being a *value* (values start at 1), so it's never a target of the negation; confirmed by tracing the technique on an array that violates the precondition (values starting at 0): the negation of a value stored at index 0 is indistinguishable from an unvisited 0, since `-0 == 0` — a second visit to index 0 can't be told apart from a first one. This is a genuine correctness requirement, not a stylistic one. |
| 6 | Modular encoding: `arr[v % n] += n` for each value v; `arr[i] % n` recovers the value, `arr[i] // n` recovers the count; needs values shifted to `[0, n-1]` first | Derived, not independently sourced | No GeeksforGeeks page was found naming or demonstrating this exact technique despite fetching and reading 7 adjacent pages (`gfg-modular.txt`, `gfg-missing-repeating.txt`, `gfg-two-repeating.txt`, `gfg-repetitive.txt` and others — see SOURCES.md's derivation note). Independently derived and verified: `modular_encode` checked against brute-force frequency counting over 1000 random arrays of length 5-50 with values in `[0, n-1]`; `find_missing_and_duplicate_modular` (the 1-indexed wrapper, shifting values down by 1 before encoding and up by 1 when reporting) checked against brute force over 1000 more random trials, including the specific edge case that broke a naive first attempt (a value equal to n sitting at its own home index, which this derivation's 0-indexed shift avoids entirely — see OUTLINE.md's research history). |

## Red team

- **Doubled-array trap (checked for relevance, not applicable here):** the classic
  doubled-array Kadane counter-test from topic 85 doesn't transfer to this topic — cyclic sort
  and sign-marking operate on a single fixed-length array with no wraparound notion, so there's no
  analogous "doubling" shortcut to tempt toward. Noted and dismissed rather than silently skipped.
- **Step 2 predict — "sort it" as the tempting wrong answer:** sorting *does* solve the problem
  correctly (it's not a wrong algorithm), which makes it a stronger distractor than a plain wrong
  answer — the predict's `explain` must say so explicitly (correct but not the intended trade-off:
  O(n log n) time where O(n) is achievable) rather than imply sorting fails.
- **Step 2 predict — "hash every value seen":** also correct but using O(n) extra space, which is
  exactly what the syllabus clause asks to avoid; same treatment as above.
- **Step 5 wrong-condition behavior, verified not assumed:** traced `arr[i] != i+1` as the swap
  trigger on `[2, 1, 2]` (n=3, duplicate 2 sitting at its own home index 1) — confirmed by running
  it in Python that this condition does not merely "miss" the duplicate, it loops forever at index
  2 (repeatedly "swapping" value 2 with itself, since the condition `a[2] != 3` never becomes
  false). The storyboard's step 5 description was corrected to state this precisely (an infinite
  loop, not a silent stall) rather than leave an unverified, weaker claim in OUTLINE.md.
- **Step 6 predict — "needs a second pass" as a tempting wrong answer:** checked directly — the
  mismatched slot's own stored value already *is* the duplicate (it's sitting where it doesn't
  belong), and the slot's expected value (`i+1`) already *is* the missing number, so no second pass
  is needed; confirmed against the `[1,1,2,3,3,5]` trace, where index 3 ends up holding value 1
  (the duplicate) while "4" (i+1) is the value that slot should have held (the missing number).
- **Edge case — all values already home (no missing/duplicate):** cyclic sort terminates with 0
  swaps; the final scan finds no mismatches; checked in examples.py.
- **Edge case — every value identical (n copies of the same value):** cyclic sort places one copy
  home and the rest keep colliding with it; checked that `cyclic_sort_dup_missing` still reports a
  sensible (if degenerate) result without infinite-looping, since the *correct* swap condition
  (unlike step 5's wrong one) always makes progress or advances i.
- **Edge case — modular encoding with every value distinct (no duplicates):** every decoded count
  is exactly 1; checked in the 1000-trial sweep, which includes duplicate-free arrays as a subset
  of the random inputs.

## Currency

All three sourced techniques (cyclic sort, the precise swap condition, sign-marking) are
long-standing, version-independent algorithmic techniques with no "current release" to go stale —
re-fetched 2026-12-01, same content as any prior reading of these pages would show.

Fact-check completed 2026-12-01, self-review (no independent reviewer ran).
