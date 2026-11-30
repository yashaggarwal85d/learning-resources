<section data-section="outcomes">

## After this topic you can

- Write the 0/1 knapsack state and transition, and say why its rolled array must walk capacity
  backward.
- Write the unbounded-knapsack transition as a one-line change from 0/1's, and the
  bounded-knapsack transition as unbounded capped by a per-item count.
- Solve coin change for both "fewest coins" and "number of ways" from the same table shape, and
  explain why the loop order over coins and amount matters for the second one.
- State in one sentence why an O(nW)-time algorithm being pseudo-polynomial does not contradict
  knapsack's NP-hardness.

</section>

<section data-section="internals">

## Into the internals

### Why the rolled array's direction is the entire difference

0/1 knapsack and unbounded knapsack have transitions that look identical once written in full
two-dimensional form (`f(i,j) = max(f(i-1,j), f(i-1 or i, j-w)+v)`) — the only difference is
whether the second term reads the row *before* item `i` or the row *for* item `i`. Rolling both
tables down to one array erases the row index entirely, so that distinction has to survive some
other way. It survives in the direction the capacity loop walks: walking `j` from high to low
guarantees that when `f[j-w]` is read, it still holds last item's value (never updated for the
current item yet), so each item is used at most once. Walking `j` from low to high lets a cell
already updated for the current item feed into a later, larger cell for that same item — which is
precisely "this item may be taken again." cp-algorithms.com states the mechanism exactly this way:
walking upward, the already-updated `f[j-w_i]` "corresponds to `f_{i,j-w_i}`" (the current item's
own row); walking downward it "would still correspond to `f_{i-1,j-w_i}`" (the row before). One
line, one direction, two entirely different algorithms.

### Bounded knapsack's real cost, and why this topic stops at the naive version

The naive bounded-knapsack transition this topic teaches — enumerate every count from 0 to the
cap `k_i` for item `i` — costs O(W · Σk_i), which degrades to the same cost as treating every
copy as its own separate 0/1 item. cp-algorithms.com names two faster approaches: binary grouping
(bundle an item's `k_i` copies into O(log k_i) groups sized as powers of two, so any achievable
count can still be reached by picking a subset of groups, then run ordinary 0/1 knapsack on the
bundles) and a monotone-queue optimization that reaches O(nW) directly. Both are real techniques
worth knowing exist; neither is taught here, since the syllabus asks only for the bounded
*transition*, not its fastest implementation.

### The coin-change loop-order trap, worked through fully

`examples.py`'s `ways` and `ways_wrong_order` run the identical transition — add `f[a - c]` into
`f[a]` for every coin `c` — in two different loop nestings, and get different answers (4 versus
9) on coins `{1, 3, 4}` and amount 6. With coin type as the *outer* loop, by the time coin `c` is
processed, `f[a]` already accounts for every way to make `a` using only coins considered so far;
adding `f[a-c]` extends each of those ways by exactly one more coin `c`, in a fixed position
(last), so no way is ever counted twice under a different ordering of the same coins — this is
counting combinations. With amount as the outer loop and coin as the inner loop, `f[a]` is
rebuilt from every smaller `f[a-c]` *before* any coin has been "used up" as the outer axis, so a
way like `{1, 3, 1, 1}` and `{1, 1, 3, 1}` are reachable as genuinely different accumulation paths
and both get counted — this is counting ordered sequences (compositions). The minimum-coins
variant doesn't have this trap at all, because `min` is order-independent in a way sum is not.

</section>

<section data-section="lab">

## Build, break, measure

Open `examples.py` and extend `COINS`/`AMOUNT` to a currency with more denominations and a larger
target (try `COINS = [1, 2, 5, 10, 20, 50]`, `AMOUNT = 137`). Confirm `ways()` still matches
`ways_brute()` — at this size brute force is still fast enough to double-check, but note how much
slower it gets as `AMOUNT` grows, while the DP's O(len(COINS) · AMOUNT) barely moves. Then extend
`B_ITEMS`' counts (try raising `R`'s cap from 3 to 30) and watch `bounded_dp`'s inner enumeration
loop get visibly slower while `brute_bounded` becomes impractical almost immediately — a direct,
measured demonstration of why cp-algorithms.com's binary-grouping optimization exists, even
though this topic doesn't implement it.

</section>

<section data-section="production">

## In production

The minimum-coins DP is the textbook shape behind real change-making systems (vending machines,
point-of-sale registers, ATMs dispensing bills) whenever the currency's denominations don't admit
a provably-correct greedy shortcut (most real currencies, including the US's, happen to make
greedy correct for typical amounts, but the DP is what a system should actually run if it can't
first prove that about its specific denomination set). The bounded-knapsack shape — a resource
with a hard per-item supply cap — is the same table underneath inventory-constrained
resource-allocation and capacity-planning tools: fitting a limited, countable stock of items (not
infinite, not one-shot) into a fixed budget. The pseudo-polynomial-vs-NP-hard distinction from
"Into the internals" matters in practice whenever a system's capacity or amount field is allowed
to grow without bound: an O(nW) algorithm that looks fast for a capacity of thousands becomes
unusable the moment a config value lets W reach into the billions, even though no asymptotic
complexity class changed.

</section>

<section data-section="frontier">

## The frontier

This topic kept every knapsack variant to one resource dimension (weight against one capacity).
Multi-dimensional knapsack — several independent resource constraints at once (weight *and*
volume *and* a budget, say) — is a natural extension of the same state design, out of scope here.
Subset sum (does some subset of a set of numbers sum to exactly a target?) is the special case of
0/1 knapsack where every item's weight equals its value; recognizing that equivalence is often the
fastest way to notice a problem is a knapsack in disguise. Chapter 33's own topic on
pseudo-polynomial time and strong NP-hardness picks up exactly where this topic's one-sentence
declaration left off: why knapsack has this O(nW) escape hatch at all while a problem like bin
packing has no pseudo-polynomial algorithm unless P = NP.

</section>

<section data-section="next">

## Where this goes next

- **Edit distance and LCS** (this chapter, next): the table was one sequence against a capacity;
  the next table is two sequences against each other.
- **Pseudo-polynomial time and strong NP-hardness** (Chapter 33): the full proof of the
  distinction this topic only named — why knapsack's O(nW) doesn't contradict its own NP-hardness,
  and why some NP-hard problems (bin packing) have no pseudo-polynomial algorithm at all.

</section>
