"""dsa.knapsack-coin-change: every number the reel shows, independently verified.

0/1 knapsack reuses topic 72's own counter-example (CHAPTER.md, exchange-arguments-matroids's
examples.py): items A(weight 6, value 30), B(weight 5, value 21), C(weight 5, value 21),
capacity 10. Greedy-by-ratio there reached 30; the full 0/1 knapsack table below reaches 42 via
B+C, cross-checked against brute force over every subset.

Unbounded vs 0/1 is demonstrated on one second instance (items reusable or not), since topic 72's
own instance happens not to show a difference at this capacity (checked: letting any of A/B/C
repeat still tops out at 42 here, because no second copy fits). Bounded knapsack and coin change
each get their own small instance, every one cross-checked against brute force.
"""

import itertools
from functools import lru_cache

# ---- 0/1 knapsack: topic 72's own instance ----

ITEMS = [("A", 6, 30), ("B", 5, 21), ("C", 5, 21)]
CAPACITY = 10


def knapsack_01_table(items, capacity):
    """f[i][j] = max value using the first i items with capacity j."""
    n = len(items)
    f = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        _, w, v = items[i - 1]
        for j in range(capacity + 1):
            f[i][j] = f[i - 1][j]
            if j >= w:
                f[i][j] = max(f[i][j], f[i - 1][j - w] + v)
    return f


def knapsack_01_rolled(items, capacity):
    """Same transition, one row, capacity walked backward so each item is used at most once."""
    f = [0] * (capacity + 1)
    for _, w, v in items:
        for j in range(capacity, w - 1, -1):
            f[j] = max(f[j], f[j - w] + v)
    return f


def brute_01(items, capacity):
    """Ground truth: every subset, independent of the DP."""
    best, best_set = 0, None
    n = len(items)
    for mask in range(1 << n):
        w = sum(items[i][1] for i in range(n) if mask & (1 << i))
        v = sum(items[i][2] for i in range(n) if mask & (1 << i))
        if w <= capacity and v > best:
            best, best_set = v, [items[i][0] for i in range(n) if mask & (1 << i)]
    return best, best_set


KNAPSACK_01_TABLE = knapsack_01_table(ITEMS, CAPACITY)
KNAPSACK_01_OPTIMUM = KNAPSACK_01_TABLE[-1][-1]
KNAPSACK_01_ROLLED = knapsack_01_rolled(ITEMS, CAPACITY)
BRUTE_01_OPTIMUM, BRUTE_01_SET = brute_01(ITEMS, CAPACITY)

assert KNAPSACK_01_OPTIMUM == 42
assert KNAPSACK_01_ROLLED[-1] == 42
assert (BRUTE_01_OPTIMUM, BRUTE_01_SET) == (42, ["B", "C"])
assert KNAPSACK_01_OPTIMUM == BRUTE_01_OPTIMUM
GREEDY_VALUE = 30  # dsa.exchange-arguments-matroids's own examples.py, re-stated, not recomputed

# ---- unbounded knapsack: the direction-flip demonstration ----
# Same code as the rolled 0/1 loop above, with the one line that walks capacity backward changed
# to walk it forward instead — nothing else differs.

U_ITEMS = [("X", 4, 10), ("Y", 3, 7), ("Z", 2, 4)]
U_CAPACITY = 10


def knapsack_01_rolled_generic(items, capacity, forward):
    f = [0] * (capacity + 1)
    for _, w, v in items:
        rng = range(w, capacity + 1) if forward else range(capacity, w - 1, -1)
        for j in rng:
            f[j] = max(f[j], f[j - w] + v)
    return f


def brute_unbounded(items, capacity):
    n = len(items)

    def rec(i, remaining):
        if i == n:
            return 0
        _, w, v = items[i]
        best, k = 0, 0
        while k * w <= remaining:
            best = max(best, k * v + rec(i + 1, remaining - k * w))
            k += 1
        return best

    return rec(0, capacity)


ONE_COPY_EACH = knapsack_01_rolled_generic(U_ITEMS, U_CAPACITY, forward=False)[-1]
REUSABLE = knapsack_01_rolled_generic(U_ITEMS, U_CAPACITY, forward=True)[-1]
BRUTE_UNBOUNDED = brute_unbounded(U_ITEMS, U_CAPACITY)

assert ONE_COPY_EACH == 21  # 0/1: X, Y, and Z each once (weight 4+3+2=9, value 10+7+4=21)
assert REUSABLE == 24  # unbounded: the same loop, only the direction flipped
assert BRUTE_UNBOUNDED == REUSABLE == 24
assert ONE_COPY_EACH != REUSABLE  # the direction flip is the only change, and it changes the answer

# ---- bounded knapsack ----

B_ITEMS = [("P", 3, 5, 2), ("Q", 4, 6, 1), ("R", 2, 3, 3)]  # name, weight, value, max count
B_CAPACITY = 7


def bounded_dp(items, capacity):
    n = len(items)
    f = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        _, w, v, k = items[i - 1]
        for j in range(capacity + 1):
            best = f[i - 1][j]
            for c in range(1, k + 1):
                if c * w <= j:
                    best = max(best, f[i - 1][j - c * w] + c * v)
            f[i][j] = best
    return f[-1][-1]


def brute_bounded(items, capacity):
    ranges = [range(0, k + 1) for (_, _, _, k) in items]
    best = 0
    for combo in itertools.product(*ranges):
        w = sum(combo[i] * items[i][1] for i in range(len(items)))
        v = sum(combo[i] * items[i][2] for i in range(len(items)))
        if w <= capacity and v > best:
            best = v
    return best


BOUNDED_OPTIMUM = bounded_dp(B_ITEMS, B_CAPACITY)
BRUTE_BOUNDED = brute_bounded(B_ITEMS, B_CAPACITY)

assert BOUNDED_OPTIMUM == 11
assert BRUTE_BOUNDED == 11
assert BOUNDED_OPTIMUM == BRUTE_BOUNDED

# ---- coin change: count vs minimum, read off the same table shape ----

COINS = [1, 3, 4]
AMOUNT = 6


def min_coins(coins, amount):
    inf = float("inf")
    f = [0] + [inf] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                f[a] = min(f[a], f[a - c] + 1)
    return f[amount]


def ways(coins, amount):
    """Combinations: coin type is the outer loop, so order among coins never double-counts."""
    f = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            f[a] += f[a - c]
    return f[amount]


def ways_wrong_order(coins, amount):
    """The same transition with the loops swapped — counts ordered sequences, not combinations."""
    f = [1] + [0] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                f[a] += f[a - c]
    return f[amount]


def ways_brute(coins, amount):
    coins = sorted(coins)

    @lru_cache(None)
    def rec(i, remaining):
        if remaining == 0:
            return 1
        if i == len(coins) or remaining < 0:
            return 0
        total, k = 0, 0
        while k * coins[i] <= remaining:
            total += rec(i + 1, remaining - k * coins[i])
            k += 1
        return total

    return rec(0, amount)


MIN_COINS = min_coins(COINS, AMOUNT)
WAYS = ways(COINS, AMOUNT)
WAYS_WRONG_ORDER = ways_wrong_order(COINS, AMOUNT)
WAYS_BRUTE = ways_brute(COINS, AMOUNT)

assert MIN_COINS == 2  # 3 + 3
assert WAYS == 4  # {1*6}, {1*3,1*3}... the DP's own count, cross-checked below
assert WAYS == WAYS_BRUTE
assert WAYS_WRONG_ORDER == 9  # the loop-order mistake overcounts ordered sequences, not combinations
assert WAYS_WRONG_ORDER != WAYS

if __name__ == "__main__":
    print(f"0/1 knapsack (A,B,C), capacity {CAPACITY}: DP reaches {KNAPSACK_01_OPTIMUM} via {BRUTE_01_SET}, matching brute force; greedy only reached {GREEDY_VALUE}.")
    print(f"Direction flip on (X,Y,Z), capacity {U_CAPACITY}: one copy each = {ONE_COPY_EACH}; reusable (forward loop) = {REUSABLE}.")
    print(f"Bounded knapsack (P,Q,R), capacity {B_CAPACITY}: DP reaches {BOUNDED_OPTIMUM}, matching brute force.")
    print(f"Coin change {COINS} for amount {AMOUNT}: minimum coins = {MIN_COINS}; number of ways = {WAYS} (wrong loop order would overcount to {WAYS_WRONG_ORDER}).")
    print("All assertions passed.")
