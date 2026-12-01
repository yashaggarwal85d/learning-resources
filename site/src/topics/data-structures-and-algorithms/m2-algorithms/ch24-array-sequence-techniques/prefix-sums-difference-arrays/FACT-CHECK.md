# FACT-CHECK — dsa.prefix-sums-difference-arrays

Role: adversarial fact-checker and red team, re-deriving every claim from the fetched source texts and re-executing every numeric example directly.

## Claims table

| # | Claim | Source | Status | Evidence |
|---|---|---|---|---|
| 1 | A 1D prefix array answers a range-sum query in O(1) after an O(n) precomputation, replacing an O(N·Q) brute force | GfG precomputation | Confirmed | Quote: "In order to improve this time complexity we can use Pre-Computation ... and then for each query simply return PRE[R]-PRE[L-1] as the result in O(1)." Re-derived and executed: `ARR=[4,2,1,-1,3]` → `PRE=[4,6,7,6,9]`; query `[L=1,R=3]` → `PRE[3]-PRE[0] = 6-4 = 2`, matching a direct sum of `ARR[1]+ARR[2]+ARR[3] = 2+1+(-1) = 2`. |
| 2 | The 2D generalization answers a submatrix-sum query via inclusion-exclusion | GfG precomputation + GfG 2D prefix sum | Confirmed | Quote: "sum = prefix[r2][c2] - prefix[r1-1][c2] - prefix[r2][c1-1] + prefix[r1-1][c1-1]." Re-derived and executed on the sources' own 4×4 instance (`1..16` row-major): full prefix table reproduced exactly as quoted; submatrix query `(r1,c1)=(1,1)`, `(r2,c2)=(2,2)` → `54-6-15+1=34`, matching a direct brute-force sum of that 2×2 block (`34`). |
| 3 | Prefix XOR is the identical construction with XOR in place of addition | GfG prefix XOR | Confirmed | Quote: "the value of prefixXor[i] is arr[0] ^ arr[1] ^ arr[2] . . . arr[i]." Re-derived and executed: `arr=[1,2,1,2,5]` → `prefixXor=[1,3,2,0,5]`, matching the source's own stated output exactly. |
| 4 | Subarray-sum-equals-k is solved with a hash map of prefix-sum frequencies in O(n) time/space | GfG subarray-sum-k | Confirmed | Quote: "To count subarrays with sum k, we use a hash map to store the frequency of prefix sums." Re-derived and executed: `arr=[10,2,-2,-20,10]`, `k=-10` → 3, matching the source's own stated output and the three named subarrays exactly. |
| 5 | A sliding window can't solve subarray-sum-equals-k once negative numbers are allowed | Derived (not directly quoted) | Confirmed by counter-example | Neither source states this explicitly. Tried to construct a sliding window for `arr=[10,2,-2,-20,10]`, `k=-10`: a window's sum is not monotonic in its right edge once elements can be negative, so there is no rule for "the window sum is too big, shrink from the left" — the sum can decrease by expanding right (e.g. including `-20`) or increase by shrinking left. Without monotonicity, the two-pointer invariant that makes a sliding window correct (from `dsa.sliding-windows`) has no analogue here, which is exactly why this topic reaches for a hash map instead. Documented as a derived claim in `OUTLINE.md` and `coverage.json`, not attributed to either source. |
| 6 | A 1D difference array applies a batch of range updates in O(1) each, recovering the final array with one O(n) prefix-sum pass | GfG 1D difference array | Confirmed | Quote: "This approach ensures that each update is applied in O(1), and the final array is constructed in a single pass." Re-derived and executed the source's own instance: `arr=[1,2,3,4,5]`, `opr=[[1,3,10],[2,4,-5]]` → final array `[1, 12, 8, 9, 0]`, cross-checked against directly simulating both range-add operations element by element (same result). |
| 7 | The 2D difference array is an explicit extension of the 1D one, using a four-corner update and an O(n·m) reconstruction | GfG 2D difference array | Confirmed | Quote: "It is an extension of the 1D difference array, designed for grids." and "diff[r1][c1] += v; diff[r2+1][c1] -= v; diff[r1][c2+1] -= v; diff[r2+1][c2+1] += v;". Re-derived and executed a 3×3 instance with one rectangle update `v=1` over `(0,0)-(1,1)`: four-corner marks plus row-then-column prefix sums give `[[1,1,0],[1,1,0],[0,0,0]]`, matching direct cell-by-cell simulation. |

No claim required correction to its substance; one arithmetic slip was caught and fixed in `OUTLINE.md` itself (see below), not in any cited claim.

## Correction caught during fact-check (OUTLINE.md, not a sourced claim)
`OUTLINE.md`'s own step 3 description originally stated the worked query `[1,3]` on `ARR=[4,2,1,-1,3]` as "`PRE[3] - PRE[0] = 6`." Re-executing it directly gives `PRE[3]-PRE[0] = 6-4 = 2`, matching the actual sum of `ARR[1..3] = 2+1-1 = 2`; `6` was this session's own transcription slip, not a statement from any source. Fixed in `OUTLINE.md` before the reel was built.

## Source correction (already documented in SOURCES.md)
The GfG 2D prefix sum page's own worked line for `prefix[1][1]` ("`= arr[1][1] + prefix[0][1] + prefix[1][0] - prefix[0][0] = 5 + 3 + 5 - 1 = 12`") is internally inconsistent with its own stated input matrix and its own full prefix-sum table: `arr[1][1] = 6` (not 5, per the page's own input), and the correctly computed `prefix[1][1] = 14`, which matches the page's own complete prefix-sum table. This topic's `examples.py` and reel use the page's own internally-consistent full table and general formula, not this one broken worked line.

## Currency check
All six GfG pages were fetched 2026-12-01; the algorithms and complexity claims are standard and evergreen (no versioned API, no deprecated terminology). The prefix XOR page states "Last Updated : 24 Jul, 2025" — no currency issue.

## Red team: predict questions

**Predict 1 (step 2 — "how fast can each query answer now?")**
- Tried: L = 0 (range starts at the first element) — the query becomes `PRE[R] - PRE[-1]`, handled by treating an out-of-range prefix index as 0 (the same convention the 2D source states explicitly); still O(1).
- Tried: L = R (a single-element range) — still one subtraction, `PRE[L] - PRE[L-1]`.
- Tried: the whole array as the range — still one subtraction, `PRE[n-1] - PRE[-1]`.
- No counter-example found; every case still resolves to exactly one subtraction regardless of range size or position.

**Predict 2 (step 5 — "does the XOR trick still work?")**
- Tried: a range of length 1 — `Xor[L] XOR Xor[L-1]` still isolates `arr[L]` correctly, since `Xor[L] = Xor[L-1] XOR arr[L]` and XOR-ing both sides by `Xor[L-1]` cancels it.
- Tried: a range with a repeated value inside it (e.g. `arr=[1,2,1,2,5]`, which contains two 1s and two 2s) — the self-inverse property doesn't care about repeats within the range itself, only about the two boundary prefix values cancelling the overlap; verified by direct computation above (`rangeXor[1,3] = 1`, matching a direct XOR of `arr[1..3] = 2^1^2 = 1`).
- Tried: thinking of a case where the trick would fail — it would require an operation without a two-sided inverse (e.g. plain `max`, which is exactly why window/prefix maxima need the monotonic deque from `dsa.monotonic-stacks-queues` and `dsa.sliding-windows` instead of this trick). No counter-example within addition/XOR itself.

## Outcome
One self-authored arithmetic slip fixed in `OUTLINE.md` (not a sourced claim). No changes needed to any of the 7 sourced/derived claims. Proceeding to the file build.
