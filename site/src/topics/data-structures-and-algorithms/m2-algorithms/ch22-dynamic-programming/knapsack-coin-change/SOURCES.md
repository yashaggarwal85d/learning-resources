# Sources: dsa.knapsack-coin-change

## cp-algorithms.com, "Knapsack Problem"

URL: https://cp-algorithms.com/dynamic_programming/knapsack.html
Version: Algorithms for Competitive Programming (cp-algorithms), fetched 2026-11-30. Used only to
confirm the standard transition formulas for 0/1, unbounded ("complete"), and bounded ("multiple")
knapsack, never as the sole source for a complexity claim (per `CHAPTER.md`'s own instruction for
this topic).

> There are $n$ distinct items and a knapsack of capacity $W$. Each item has 2 attributes, weight
> ($w_{i}$) and value ($v_{i}$).
> You have to select a subset of items to put into the knapsack such that the total weight does
> not exceed the capacity $W$ and the total value is maximized.

> corresponding to binary 0 and 1. Thus, this type of problem is called the "0-1 knapsack problem".

> Let $f_{i, j}$ be the dynamic programming state holding the maximum total value the knapsack can
> carry with capacity $j$, when only the first $i$ items are considered.

> When it is not put into the knapsack, the remaining capacity remains unchanged, and the total
> value does not change. Therefore, the maximum value in this case is $f_{i-1, j}$

> When it is put into the knapsack, the remaining capacity decreases by $w_{i}$, and the total
> value increases by $v_{i}$,
> so the maximum value in this case is $f_{i-1, j-w_i} + v_i$

> $$f_{i, j} = \max(f_{i-1, j}, f_{i-1, j-w_i} + v_i)$$

> that should be executed in the decreasing order of $j$ (so that $f_{j-w_i}$ implicitly
> corresponds to $f_{i-1,j-w_i}$ and not $f_{i,j-w_i}$).

> The complete knapsack model is similar to the 0-1 knapsack; the only difference from the 0-1
> knapsack is that an item can be selected an unlimited number of times instead of only once.

> $$f_{i, j} = \max(f_{i-1, j},f_{i, j-w_i} + v_i)$$

> The rule is identical, but it must now be executed in the increasing order of $j$, which is the
> only difference between the two problems in this form.

> Going upwards, $f_{j-w_i}$ has already been updated for item $i$, so it corresponds to
> $f_{i,j-w_i}$ and the item may be taken again; going downwards it would still correspond to
> $f_{i-1,j-w_i}$ and each item could be taken at most once.

> Despite having the same transition rule, the code above is incorrect for 0-1 knapsack.

> This is equivalent to being able to put item $i$ into the backpack multiple times, which is
> consistent with the complete knapsack problem and not the 0-1 knapsack problem.

> Multiple knapsack is also a variant of the 0-1 knapsack. The main difference is that there are
> $k_i$ of each item instead of just $1$.

> A very simple idea is: "choose each item $k_i$ times" is equivalent to "$k_i$ of the same item is
> selected one by one". Thus converting it to a 0-1 knapsack model, which can be described by the
> transition function:

> $$f_{i, j} = \max_{k=0}^{k_i}(f_{i-1,j-k\cdot w_i} + k\cdot v_i)$$

> The mixed knapsack problem involves a combination of the three problems described above. That
> is, some items can only be taken once, some can be taken infinitely, and some can be taken at
> most $k$ times.

## Wikipedia, "Change-making problem"

URL: https://en.wikipedia.org/wiki/Change-making_problem
Version: fetched 2026-11-30. Used for the formal statement that the change-making problem is
pseudo-polynomial (citing its own [1][2] references), and for the O(nW) minimum-coins DP shape;
Chapter 33's own `dsa.pseudo-polynomial-time-strong` topic (already live) carries the full
weak-vs-strong NP-hardness treatment, which this topic only declares forward to, per `CHAPTER.md`.

> The change-making problem addresses the question of finding the minimum number of coins (of
> certain denominations) that add up to a given amount of money. It is a special case of the
> integer knapsack problem, and has applications wider than just currency.

> It is weakly NP-hard, but may be solved optimally in pseudo-polynomial time by dynamic
> programming.[1][2]

> A classic dynamic programming strategy works upward by finding the combinations of all smaller
> values that would sum to the current threshold.[3] Thus, at each threshold, all previous
> thresholds are potentially considered to work upward to the goal amount W. For this reason, this
> dynamic programming approach requires a number of steps that is O(nW), where n is the number of
> types of coins.

> The following is a dynamic programming implementation (with Python 3) which uses a matrix to
> keep track of the optimal solutions to sub-problems, and returns the minimum number of coins, or
> "Infinity" if there is no way to make change with the coins given. A second matrix may be used to
> obtain the set of coins for the optimal solution.

**Named, not read:**

Garey and Johnson, *Computers and Intractability: A Guide to the Theory of NP-Completeness* (1979)
— the origin of the pseudo-polynomial-time term this topic introduces, cited the same way
`dsa.pseudo-polynomial-time-strong`'s own `SOURCES.md` already cites it (named for attribution,
not fetched as a primary source for a claim), consistent with how Chapter 1 topic 1 uses the same
term.
