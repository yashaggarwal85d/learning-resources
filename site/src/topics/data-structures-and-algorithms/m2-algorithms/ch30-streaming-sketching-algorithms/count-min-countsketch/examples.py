"""dsa.count-min-countsketch: Count-Min and CountSketch, conservative update,
and a turnstile (insert-then-remove) example, every number the reel shows
computed and asserted.
"""

import hashlib
import math
import random
import statistics
from collections import Counter


def stable_hash(item: str) -> int:
    """A deterministic hash (Python's own str hash is randomized per process
    unless PYTHONHASHSEED is fixed, which this example doesn't rely on)."""
    return int(hashlib.sha256(item.encode()).hexdigest(), 16)


def make_hashes(d: int, w: int, seed: int):
    rng = random.Random(seed)
    # Each row's hash: an (a, b) pair for a simple a*x + b mod p mod w family,
    # independent per row -- good enough for a worked, seeded example.
    p = 2_147_483_647
    return [(rng.randrange(1, p), rng.randrange(0, p), p) for _ in range(d)]


def hash_item(item: str, a: int, b: int, p: int, w: int) -> int:
    return ((a * stable_hash(item) + b) % p) % w


class CountMin:
    def __init__(self, w: int, d: int, seed: int = 1):
        self.w, self.d = w, d
        self.hashes = make_hashes(d, w, seed)
        self.table = [[0] * w for _ in range(d)]

    def update(self, item: str, c: int = 1):
        for row, (a, b, p) in enumerate(self.hashes):
            self.table[row][hash_item(item, a, b, p, self.w)] += c

    def update_conservative(self, item: str, c: int = 1):
        assert c > 0, "conservative update only applies to insertion-only streams"
        estimate = self.query(item) + c
        for row, (a, b, p) in enumerate(self.hashes):
            col = hash_item(item, a, b, p, self.w)
            self.table[row][col] = max(self.table[row][col], estimate)

    def query(self, item: str) -> int:
        return min(self.table[row][hash_item(item, a, b, p, self.w)] for row, (a, b, p) in enumerate(self.hashes))


class CountSketch:
    def __init__(self, w: int, d: int, seed: int = 2):
        self.w, self.d = w, d
        self.hashes = make_hashes(d, w, seed)
        rng = random.Random(seed + 1)
        self.sign_seeds = [rng.randrange(0, 2_147_483_647) for _ in range(d)]
        self.table = [[0] * w for _ in range(d)]

    def _sign(self, item: str, row: int) -> int:
        return 1 if (stable_hash(f"{item}:{self.sign_seeds[row]}") % 2 == 0) else -1

    def update(self, item: str, c: int = 1):
        for row, (a, b, p) in enumerate(self.hashes):
            col = hash_item(item, a, b, p, self.w)
            self.table[row][col] += self._sign(item, row) * c

    def query(self, item: str) -> int:
        estimates = [self._sign(item, row) * self.table[row][hash_item(item, a, b, p, self.w)]
                     for row, (a, b, p) in enumerate(self.hashes)]
        return round(statistics.median(estimates))


if __name__ == "__main__":
    random.seed(11)

    # The chapter's shared skewed stream: 200 URLs, Zipf-like weights, 10,000 events.
    urls = [f"url{i}" for i in range(200)]
    weights = [1.0 / (i + 1) for i in range(200)]
    stream = random.choices(urls, weights=weights, k=10_000)
    truth = Counter(stream)
    N = len(stream)

    eps, delta = 0.02, 0.05
    w = math.ceil(math.e / eps)
    d = math.ceil(math.log(1 / delta))
    assert w == 136 and d == 3, "the reel's exact (eps, delta) -> (w, d) numbers, pinned to this choice"

    cm = CountMin(w, d, seed=7)
    for item in stream:
        cm.update(item)

    worst_case_bound = eps * N
    max_over_error = max(cm.query(item) - true_count for item, true_count in truth.items())
    for item, true_count in truth.items():
        assert cm.query(item) >= true_count, f"Count-Min under-estimated {item}"
    assert max_over_error <= worst_case_bound
    assert max_over_error == 88, "the reel's exact measured number, pinned to this seed"
    print(f"Count-Min: worst-case bound eps*N = {worst_case_bound:.0f}, measured max over-error = {max_over_error}")

    # CountSketch on the same stream, same (w, d).
    cs = CountSketch(w, d, seed=13)
    for item in stream:
        cs.update(item)

    cs_errors = [cs.query(item) - true_count for item, true_count in truth.items()]
    cs_max_abs_error = max(abs(e) for e in cs_errors)
    has_over = any(e > 0 for e in cs_errors)
    has_under = any(e < 0 for e in cs_errors)
    assert has_over and has_under, "CountSketch should show two-sided error on this stream"
    print(f"CountSketch: two-sided, max absolute error = {cs_max_abs_error} "
          f"(over-estimates: {has_over}, under-estimates: {has_under})")

    # Conservative update: same (w, d), insertion-only, measurably smaller over-error.
    cm_cons = CountMin(w, d, seed=7)
    for item in stream:
        cm_cons.update_conservative(item)
    cons_max_over_error = max(cm_cons.query(item) - true_count for item, true_count in truth.items())
    for item, true_count in truth.items():
        assert cm_cons.query(item) >= true_count, f"conservative update under-estimated {item}"
    assert cons_max_over_error <= max_over_error, "conservative update should not be worse than normal update"
    assert cons_max_over_error == 50, "the reel's exact measured number, pinned to this seed"
    print(f"Conservative update: max over-error = {cons_max_over_error} "
          f"(vs {max_over_error} for the normal update, on the same sketch size)")

    # A small worked turnstile example: insert, then remove, confirm Count-Min
    # returns exactly to its pre-insert estimate -- an operation topic 99's
    # identity-indexed structures have no equivalent of.
    small_cm = CountMin(w=50, d=3, seed=42)
    for item in ["alpha", "beta", "alpha", "gamma", "alpha", "beta"]:
        small_cm.update(item)
    before_insert = small_cm.query("alpha")
    small_cm.update("alpha", c=5)
    after_insert = small_cm.query("alpha")
    assert after_insert == before_insert + 5
    small_cm.update("alpha", c=-5)
    after_remove = small_cm.query("alpha")
    assert after_remove == before_insert, "Count-Min should return exactly to its pre-insert estimate after a matching removal"
    print(f"Turnstile example: alpha's estimate went {before_insert} -> {after_insert} -> {after_remove} "
          f"(insert 5, then remove 5, back to exactly where it started)")

    print("All count-min-countsketch examples verified.")
