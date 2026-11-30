# Fact-check: dsa.divide-conquer-design

Self-review, 2026-11-30. This refresher makes no new claim about either algorithm; every
claim below is either a direct re-application of an already-verified fact or a number this
topic's own `examples.py` computes and asserts.

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | Merge sort's recurrence is T(n) = 2T(n/2) + Θ(n) | Confirmed | `dsa.merge-sort`'s own `SOURCES.md`/`examples.py`; re-derived here only as the generic master-theorem inputs a = 2, b = 2, k = 1 |
| 2 | Binary search's recurrence is T(n) = T(n/2) + Θ(1) | Confirmed | `dsa.binary-search-invariants-boundaries`'s own `SOURCES.md`/`examples.py`; re-derived here only as the generic master-theorem inputs a = 1, b = 2, k = 0 |
| 3 | The master theorem's three-case statement | Confirmed, quoted | SOURCES.md, Erickson's recurrences notes, fetched 2026-11-30 |
| 4 | Both recurrences land in the master theorem's case 2 | Confirmed, computed | `examples.py`'s `master_theorem_case`, a generic classifier, not a hard-coded answer: a·f(n/b) = f(n) holds for both (2·(n/2) = n; 1·1 = 1) |
| 5 | Merge sort on the topic's 16-key deck takes 48 comparisons at depth 4 | Confirmed, computed | `examples.py`, reimplementing merge sort with an instrumented trace on the exact deck `dsa.merge-sort` uses |
| 6 | Binary search for 9 in the topic's 12-element array finds index 7 in 4 iterations | Confirmed, computed | `examples.py`, reimplementing binary search with an instrumented trace on the exact array `dsa.binary-search-invariants-boundaries` uses |
| 7 | Every n-element merge costs at most n − 1 comparisons | Confirmed, computed | `examples.py` asserts this per call in the trace, not only at the root |

## Red team

- Checked that "case 2" is not asserted from memory for either recurrence: `master_theorem_case` takes (a, b, k) and compares k against log_b(a) generically, so a wrong hand classification would fail the assertions rather than silently pass.
- Checked the claim "same depth, very different total cost" (step 6's surprising number) isn't an artefact of picking mismatched array sizes: 16 and 12 both have depth 4 under halving (2^4 = 16 ≥ 12 > 2^3 = 8), so the depths are genuinely comparable, not coincidentally equal by construction.
- No edge case to break: this is a refresher restating a template on two already-built, already-verified algorithms. No prediction question's wrong options were asserted without a reason (see `OUTLINE.md` step 2).

## Open items
None.
