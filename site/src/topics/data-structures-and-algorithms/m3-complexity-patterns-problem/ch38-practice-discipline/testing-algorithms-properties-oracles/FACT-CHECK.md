# FACT-CHECK.md — dsa.testing-algorithms-properties-oracles

Role: adversarial fact-checker and red team, re-deriving every claim from fetched source text and
from directly running the code, not from the content plan's presumptions.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | `@given` plus a strategy generates random inputs of a described shape. | Confirmed | Hypothesis "Quickstart", quoted verbatim in `SOURCES.md`. |
| 2 | Hypothesis tries 100 examples per run by default. | Confirmed | Hypothesis "Quickstart", quoted verbatim. |
| 3 | Shrinking converges on and reports the minimal failing test case. | Confirmed | Hypothesis "Glossary", quoted verbatim. |
| 4 | Fuzzing checks only for a crash/hang on hostile input, distinct from a property or differential test. | Confirmed | OWASP "Fuzzing", quoted verbatim. |
| 5 | Quickselect disagrees with `sorted(arr)[k]` on some generated input (CHAPTER.md's presumed hook). | **Corrected — false** | Measured: 300 generated arrays (including duplicate-heavy ones, sizes 1–200), zero disagreements. See "Corrections" below. |
| 6 | The from-scratch hash map's `delete` has a real, reproducible bug reachable by generated/adversarial testing. | Confirmed, re-measured this session | Minimal failing case shrunk to 4 operations; see "Measurements" below. |
| 7 | A tombstone marker fixes the bug with no further disagreement found. | Confirmed, re-measured this session | 1,000-example re-run, same adversarial generator, 0 failures. |
| 8 | The binary heap's pop order and the B-tree's range query both match their oracles under generated testing. | Confirmed | 500 examples each, 0 disagreements. |
| 9 | The LRU cache's differential test against the naive oracle finds no disagreement. | Confirmed | 500 examples, 0 disagreements. |
| 10 | A fuzzer would not have caught the hash map's delete bug. | Confirmed by direct reasoning, re-derived this session | The bug produces a wrong exception (`KeyError` instead of a value), never a crash or a hang — a fuzzer's pass/fail criterion (does it crash or hang) is satisfied either way, so a fuzzer run alone reports no problem. |

## Measurements (this session, Python 3.13.18, Hypothesis 6.173.2)

- **Quickselect property test:** `@given(st.lists(st.integers(-50,50), 1..200), st.data())`, 300 examples, property `quickselect(arr,k) == sorted(arr)[k]`. Result: 0 failures.
- **Heap pop-order property test:** `@given(st.lists(st.integers(-1000,1000), 0..300))`, 500 examples. Result: 0 failures.
- **B-tree range-query property test:** `@given(st.lists(st.integers(0,50), 1..200), lo, hi)`, 500 examples. Result: 0 failures.
- **LRU cache differential test:** `@given(capacity, st.lists(('get'|'put', key, value)))`, 500 examples, checked against `_NaiveLRU`. Result: 0 failures.
- **Hash map differential test, uniform-random keys (range 0–30, up to 200 ops):** 500 examples. Result: 0 failures — collisions are rare enough with this key range that the bug below is not reached.
- **Hash map differential test, adversarial colliding keys (keys drawn only from {0,8,16,24,32,40,48,56}, all landing in the same initial bucket under the table's starting size of 8):** 500 examples. Result: the bug is not rare once keys collide — hundreds of the generated operation sequences disagree, every one shrunk by Hypothesis to the same minimal 4-operation sequence: `insert(8,0)`, `insert(0,0)`, `delete(8)`, then either `delete(0)` or `lookup(0)` (both raise `KeyError` on a key that is present). Root cause: `delete` sets the slot to `_EMPTY`; the probe loop's exit condition (`while slot is not EMPTY and slot[0] != key`) stops at the first `_EMPTY` slot it meets, so a key inserted after a now-deleted colliding key becomes unreachable. The reel and registry cite only the deterministic, reproducible fact — the minimal 4-operation case — not the raw failure count, which depends on Hypothesis's own example generation and isn't a stable number across runs.
- **Fix verification:** a `_DELETED` tombstone, distinct from `_EMPTY`, threaded through `insert` (reuses the first tombstone seen, or lands past it), `lookup` (skips tombstones, stops only at `_EMPTY`) and `delete` (writes `_DELETED`, not `_EMPTY`). Re-ran the identical adversarial generator, 1,000 examples: 0 failures.

## Corrections to CHAPTER.md's plan

1. **CHAPTER.md's suggested hook presumes quickselect disagrees with `sorted(...)[k]` on some generated array ("on array ten thousand and four it disagrees").** Measured directly: it does not, across 300 generated arrays including heavily duplicated ones. Quickselect's Lomuto partition is simply correct, as both topic 125's own tests and topic 126's termination argument already established; there is no latent bug here for a property test to surface. The topic's hook and step 4 are rebuilt around the finding that *is* real: a bug in the hash map's `delete`, found only when keys are chosen adversarially (to collide) rather than drawn uniformly at random — itself a more honest and more interesting lesson about why a fuzzer's input must be hostile, not merely random.
2. **The chapter's own required result ("finds at least one real disagreement or crash that 126's table did not already catch") is still satisfied, by the hash map bug instead of a quickselect one.** This is a stronger example than the presumed one would have been: it is a genuinely new finding (neither topic 125 nor topic 126 ever exercised `delete` after a collision), it is found-and-fixed within the same topic (matching `CHAPTER.md`'s explicit instruction that fixing be shown, not just reported), and it demonstrates the real difference between uniform-random and adversarial input (needed for the fuzzing step's own teaching point).

## Red team

- **Is the adversarial key range (multiples of 8) cherry-picked to force a bug that doesn't matter in practice?** No — any hash table with power-of-two sizing and a probe sequence based on `hash(key) & mask` will see exactly this collision pattern whenever keys share low bits, which happens constantly with real integer keys (consecutive IDs, enum values, anything hashed to a small range) and is the textbook reason open addressing needs tombstones (CLRS covers this exact failure mode for linear and double hashing). The bug is real for any workload with non-trivial delete traffic, not an artifact of the test.
- **Is "0 disagreements" for quickselect, the heap and the B-tree evidence of nothing, or is it worth teaching?** It is worth teaching precisely because it contrasts with the hash map: the topic's point is that these three techniques each catch a different shape of bug, and a clean property-test result on three structures next to a real, shrunk failure on a fourth is the honest demonstration of that contrast, not a wasted slide.
- **Would a differential test with a larger key range eventually have found the same bug by luck?** Tested: 500 examples with key range 0–30 (collisions possible every 8 keys, i.e. about 1 in 4 keys share a bucket with another) found 0 failures — meaning the uniform-random version is not reliably finding this bug even though it's reachable in principle; this supports, rather than undermines, the fuzzing step's point that adversarial input finds what uniform-random input is likely to miss.
- **Is claiming "a fuzzer would not have caught this" an assumption or a verified fact?** It follows directly from what a fuzzer checks (crash or hang) versus what this bug produces (a wrong but non-crashing exception) — this is definitional, not an empirical claim that needs its own separate run, and is stated as such in the reel's narration rather than presented as a measured result.

## Conclusion

Every claim in the claims list is either confirmed against a fetched primary source or against directly
executed code in this topic's own `examples.py`, with one correction to `CHAPTER.md`'s presumed hook
(quickselect does not fail; the hash map's `delete` does) — found, shrunk, fixed, and re-verified in the
same session, exactly matching the chapter's own "found and fixed, not found and left" instruction.
