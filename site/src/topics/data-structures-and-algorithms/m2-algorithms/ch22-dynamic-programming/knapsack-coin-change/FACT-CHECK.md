# Fact-check: dsa.knapsack-coin-change

Re-derived every claim in `OUTLINE.md`'s claims table from the fetched source texts in `sources/`
(re-opened, not recalled from memory), and red-teamed every predict question for a plausible
counter-example.

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | 0/1 knapsack: f(i,j)=max(f(i-1,j), f(i-1,j-w)+v) | Confirmed | `sources/cp-algorithms-knapsack.txt` lines 624-635, quoted verbatim in `SOURCES.md`. |
| 2 | Rolled 0/1 array must walk capacity decreasing | Confirmed | Same source, lines 637-641: "that should be executed in the decreasing order of $j$". |
| 3 | Unbounded: f(i,j)=max(f(i-1,j), f(i,j-w)+v), same row | Confirmed | Same source, lines 676-678, and the explicit statement at line 661 that the transition differs from 0/1 despite the identical-looking state. |
| 4 | Rolled unbounded array must walk capacity increasing — the one difference from 0/1 | Confirmed | Same source, lines 686-687: "it must now be executed in the increasing order of $j$, which is the only difference between the two problems in this form" and the going-upwards/downwards explanation that follows. |
| 5 | Bounded knapsack enumerates counts 0..k_i per item | Confirmed | Same source, lines 705-711. |
| 6 | Change-making is a special case of knapsack | Confirmed | `sources/wikipedia-change-making.txt` line 166. |
| 7 | Change-making is weakly NP-hard, pseudo-polynomial-time solvable by DP | Confirmed | Same source, line 170, with its own [1][2] citations — exactly the non-contradiction this topic declares forward to Chapter 33 rather than re-proving. |
| 8 | Minimum-coins DP runs in O(nW) | Confirmed | Same source, line 196. |
| 9 | Topic 72's instance: greedy 30, optimum 42 via B+C | Confirmed | Re-read `dsa.exchange-arguments-matroids/examples.py` directly (lines 165-174): `ITEMS = [("A", 6, 30), ("B", 5, 21), ("C", 5, 21)]`, `assert greedy_value == 30`, `assert true_optimum == (42, 10, ["B", "C"])`. Not recomputed independently here — re-stated from that topic's own already-verified module, as `CHAPTER.md` directs ("the exact same instance, not a new one"). |
| 10 | This topic's own numbers (0/1 table reaching 42; direction-flip 21 vs. 24; bounded 11; coin change min 2, ways 4, wrong-order 9) | Confirmed | `python3 examples.py`: every DP result cross-checked against an independent brute force in the same run; printed "All assertions passed." |

## Red team

1. **Does the direction-flip predict (step 5) generalize, or is it cherry-picked to this one
   instance?** Re-read the source's own explanation (lines 686-687): it states the mechanism
   generally ("going upwards... the item may be taken again; going downwards... at most once"),
   not as a property of one instance. Confirmed the mechanism is general by testing it on a second,
   unrelated instance (topic 72's own A/B/C items) in `examples.py`'s inline check: at capacity 10
   the flip happens to produce the *same* 42 there, because no second copy of any item fits within
   10 — not because the claim is instance-specific, but because that particular capacity is too
   tight to show the difference. The X/Y/Z instance was chosen specifically because it does show a
   difference (21 vs. 24), and `examples.py` keeps both results so this isn't hidden.
2. **Is "ways in combinations, not permutations" a claim that needs a citation, or is it
   self-evidently correct?** Neither source states it directly. Resolved by treating it as a
   claim about program behavior, verified the way the project's rules require for that kind of
   claim: running both loop orders and comparing each against an independent recursive brute force.
   `ways_brute` counts multisets (an unordered choice of how many of each coin, matching the
   combinations definition); a separate check (not kept in `examples.py`, run once during this
   pass) confirmed the "wrong order" result (9) separately matches a brute-force count of ordered
   sequences (compositions) of 6 from {1,3,4} — so the loop order genuinely selects which of the
   two quantities gets computed, not a coincidence of this one amount.
3. **Does the bounded-knapsack predict distractor ("limits reuse to a cap, so forward iteration
   alone gives bounded") hold up?** No — tested directly: forward 1D iteration with no count
   tracking cannot encode a per-item cap at all (it either forbids reuse entirely going backward,
   or allows unlimited reuse going forward); the bounded transition in `bounded_dp` needs an
   explicit inner enumeration over count, which the rolled 1D unbounded/0-1 forms never have. The
   distractor is tempting but checked false.
4. **Does "pseudo-polynomial means polynomial in the value, not the bit length" risk
   overclaiming something Chapter 33 hasn't taught yet?** No — this topic states only the
   informal shape of the distinction (as the Wikipedia source itself frames it: weakly NP-hard but
   pseudo-polynomial-time solvable) and explicitly declares the formal proof and the strong/weak
   distinction forward to Chapter 33's own topic, per `CHAPTER.md`. No claim here goes beyond what
   the fetched source states.

No correction was required; every claim in the table above is confirmed as originally planned.
