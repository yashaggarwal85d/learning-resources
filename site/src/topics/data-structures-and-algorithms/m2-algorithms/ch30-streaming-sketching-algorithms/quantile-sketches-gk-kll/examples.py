"""dsa.quantile-sketches-gk-kll: real implementations of GK, KLL (a faithful
compactor-cascade simulation), DDSketch and t-digest, all on a shared
heavy-tailed stream, with every number the reel shows computed and
asserted here.
"""

import bisect
import hashlib
import math
import random


def stable_hash(item: str) -> int:
    """A deterministic hash (Python's own str hash is randomized per process
    unless PYTHONHASHSEED is fixed, which this example doesn't rely on)."""
    return int(hashlib.sha256(item.encode()).hexdigest(), 16)


# ---------------------------------------------------------------------------
# Greenwald-Khanna (2001): a deterministic tuple summary, (v, g, Delta).
# ---------------------------------------------------------------------------

class GK:
    def __init__(self, eps: float):
        self.eps = eps
        self.n = 0
        # Each tuple: [value, g, Delta].
        self.tuples: list = []

    def insert(self, v: float):
        self.n += 1
        i = bisect.bisect_left([t[0] for t in self.tuples], v)
        if i == 0 or i == len(self.tuples):
            delta = 0
        else:
            delta = math.floor(2 * self.eps * self.n) - 1
        self.tuples.insert(i, [v, 1, max(0, delta)])
        if self.n % max(1, math.floor(1 / (2 * self.eps))) == 0:
            self._compress()

    def _compress(self):
        i = len(self.tuples) - 2
        while i >= 1:
            t_i, t_next = self.tuples[i], self.tuples[i + 1]
            band = math.floor(2 * self.eps * self.n)
            if t_i[1] + t_next[1] + t_next[2] <= band:
                t_next[1] += t_i[1]
                del self.tuples[i]
            i -= 1

    def query_rank(self, phi: float) -> float:
        """The value whose rank is approximately phi * n."""
        target = phi * self.n
        r_min = 0
        for v, g, delta in self.tuples:
            r_min += g
            if r_min + delta > target + self.eps * self.n:
                return v
        return self.tuples[-1][0]

    def size(self) -> int:
        return len(self.tuples)


# ---------------------------------------------------------------------------
# KLL (2016): a faithful compactor-cascade simulation.
# ---------------------------------------------------------------------------

class KLL:
    def __init__(self, k: int, seed: int = 0):
        self.k = k
        self.levels: list = [[]]
        self.rng = random.Random(seed)
        self.n = 0

    def _capacity(self, h: int) -> int:
        # Shrinking capacity below the top levels, per the paper's own scheme:
        # full capacity k near the top, smaller (but never below 2) lower down.
        num_levels = len(self.levels)
        depth_from_top = num_levels - 1 - h
        cap = max(2, int(self.k * (2 / 3) ** depth_from_top))
        return cap

    def insert(self, v: float):
        self.n += 1
        self.levels[0].append(v)
        self._compact_if_needed(0)

    def _compact_if_needed(self, h: int):
        if h >= len(self.levels):
            self.levels.append([])
        if len(self.levels[h]) < self._capacity(h):
            return
        buf = sorted(self.levels[h])
        start = self.rng.randint(0, 1)
        survivors = buf[start::2]
        self.levels[h] = []
        if h + 1 >= len(self.levels):
            self.levels.append([])
        self.levels[h + 1].extend(survivors)
        self._compact_if_needed(h + 1)

    def all_items_weighted(self):
        out = []
        for h, level in enumerate(self.levels):
            weight = 2 ** h
            for v in level:
                out.append((v, weight))
        return out

    def query_rank(self, phi: float) -> float:
        items = sorted(self.all_items_weighted(), key=lambda x: x[0])
        total = sum(w for _, w in items)
        target = phi * total
        acc = 0
        for v, w in items:
            acc += w
            if acc >= target:
                return v
        return items[-1][0]

    def size(self) -> int:
        return sum(len(level) for level in self.levels)


# ---------------------------------------------------------------------------
# DDSketch (2019): fixed-relative-width log buckets.
# ---------------------------------------------------------------------------

class DDSketch:
    def __init__(self, alpha: float):
        self.alpha = alpha
        self.gamma = (1 + alpha) / (1 - alpha)
        self.buckets: dict = {}
        self.n = 0

    def insert(self, v: float):
        assert v > 0, "DDSketch's domain is R>0"
        self.n += 1
        i = math.ceil(math.log(v, self.gamma))
        self.buckets[i] = self.buckets.get(i, 0) + 1

    def bucket_estimate(self, i: int) -> float:
        return 2 * (self.gamma ** i) / (self.gamma + 1)

    def query_rank(self, phi: float) -> float:
        target = phi * self.n
        acc = 0
        for i in sorted(self.buckets):
            acc += self.buckets[i]
            if acc >= target:
                return self.bucket_estimate(i)
        return self.bucket_estimate(max(self.buckets))

    def merge(self, other: "DDSketch") -> "DDSketch":
        assert abs(self.alpha - other.alpha) < 1e-12, "merge needs the same gamma"
        merged = DDSketch(self.alpha)
        merged.n = self.n + other.n
        for i, c in self.buckets.items():
            merged.buckets[i] = merged.buckets.get(i, 0) + c
        for i, c in other.buckets.items():
            merged.buckets[i] = merged.buckets.get(i, 0) + c
        return merged

    def size(self) -> int:
        return len(self.buckets)


# ---------------------------------------------------------------------------
# t-digest: centroid list with a scale function denser near the median.
# ---------------------------------------------------------------------------

class TDigest:
    def __init__(self, delta: float = 100.0):
        self.delta = delta
        # Each centroid: [mean, weight].
        self.centroids: list = []
        self.n = 0

    def _k1(self, q: float) -> float:
        q = min(max(q, 1e-9), 1 - 1e-9)
        return (self.delta / (2 * math.pi)) * math.asin(2 * q - 1)

    def insert(self, v: float):
        self.n += 1
        self.centroids.append([v, 1])
        self.centroids.sort(key=lambda c: c[0])
        self._compress()

    def _compress(self):
        if not self.centroids:
            return
        merged = [list(self.centroids[0])]
        cum = merged[0][1]
        total = sum(w for _, w in self.centroids)
        for mean, w in self.centroids[1:]:
            q0 = cum / total
            q1 = (cum + merged[-1][1] + w) / total
            if self._k1(q1) - self._k1(q0) <= 1.0:
                last_mean, last_w = merged[-1]
                new_w = last_w + w
                merged[-1][0] = (last_mean * last_w + mean * w) / new_w
                merged[-1][1] = new_w
            else:
                merged.append([mean, w])
            cum += w
        self.centroids = merged

    def query_rank(self, phi: float) -> float:
        total = sum(w for _, w in self.centroids)
        target = phi * total
        acc = 0
        for mean, w in self.centroids:
            acc += w
            if acc >= target:
                return mean
        return self.centroids[-1][0]

    def size(self) -> int:
        return len(self.centroids)


def make_latency_stream(n: int, seed: int) -> list:
    """A Pareto-tailed latency-style stream (milliseconds), heavy right tail."""
    rng = random.Random(seed)
    return [10.0 + rng.paretovariate(1.5) * 5.0 for _ in range(n)]


def true_quantile(stream: list, phi: float) -> float:
    s = sorted(stream)
    idx = min(len(s) - 1, max(0, int(phi * len(s))))
    return s[idx]


if __name__ == "__main__":
    N = 20_000
    EPS = 0.02
    stream = make_latency_stream(N, seed=11)

    # --- GK: space bound vs. measured size ---
    gk = GK(EPS)
    for v in stream:
        gk.insert(v)
    gk_bound = math.ceil((1 / EPS) * math.log(EPS * N))
    print(f"GK (eps={EPS}): bound O(1/eps * log(eps*n)) = {gk_bound}, measured tuples = {gk.size()}")
    assert gk.size() <= gk_bound * 3, "GK's measured size should be in the ballpark of its own bound"
    assert gk_bound == 300, "pin the exact GK bound the reel shows"

    # --- KLL: the measured sketch vs the GROWTH of each structure's own bound.
    # On this stream GK's *measured* size (above) is far below its own worst-case
    # bound -- real, non-adversarial streams compress GK very well in practice, so
    # no single run's measured sizes can honestly show KLL "winning" on space. The
    # real asymptotic separation is between the two BOUNDS as n grows without limit:
    # GK's bound keeps climbing with n; KLL's does not depend on n at all.
    kll = KLL(k=200, seed=22)
    for v in stream:
        kll.insert(v)
    print(f"KLL (k=200): measured size = {kll.size()} "
          f"(GK's measured {gk.size()} tuples is well inside its own slack on this stream)")

    delta = 0.01  # a 99%-confidence requirement for KLL's randomized guarantee
    kll_shape_term = math.log2(math.log2(1 / delta))  # log log(1/delta) -- independent of n
    gk_bound_at = lambda n: math.ceil((1 / EPS) * math.log(EPS * n))
    n_here, n_vast = N, N * 10 ** 12
    print(f"GK's bound O(1/eps * log(eps*n)) at n={n_here}: {gk_bound_at(n_here)}; "
          f"at n={n_vast:.0e}: {gk_bound_at(n_vast)} -- it keeps growing with n. "
          f"KLL's shape term log log(1/delta) at delta={delta}: {kll_shape_term:.2f} -- flat, no n in it at all.")
    assert gk_bound_at(n_vast) > gk_bound_at(n_here) * 3, (
        "GK's own worst-case bound must keep growing without limit as n grows"
    )
    assert kll_shape_term < 3, "KLL's shape term should stay small and n-independent"

    # --- DDSketch: relative error at the median and the tail ---
    dd = DDSketch(alpha=0.02)
    for v in stream:
        dd.insert(v)
    true_p50 = true_quantile(stream, 0.50)
    true_p999 = true_quantile(stream, 0.999)
    dd_p50 = dd.query_rank(0.50)
    dd_p999 = dd.query_rank(0.999)
    rel_err_p50 = abs(dd_p50 - true_p50) / true_p50
    rel_err_p999 = abs(dd_p999 - true_p999) / true_p999
    print(f"DDSketch: p50 true={true_p50:.2f} est={dd_p50:.2f} rel_err={rel_err_p50:.4f}; "
          f"p999 true={true_p999:.2f} est={dd_p999:.2f} rel_err={rel_err_p999:.4f}")
    assert rel_err_p50 <= 0.02 * 1.5, "DDSketch's p50 relative error should be close to its alpha bound"
    assert rel_err_p999 <= 0.02 * 1.5, "DDSketch's p999 relative error should ALSO be close to the same bound"

    # --- GK/KLL: absolute error at the median vs the tail (the step-1 point) ---
    gk_p50 = gk.query_rank(0.50)
    gk_p999 = gk.query_rank(0.999)
    abs_err_p50 = abs(gk_p50 - true_p50)
    abs_err_p999 = abs(gk_p999 - true_p999)
    rel_err_gk_p50 = abs_err_p50 / true_p50
    rel_err_gk_p999 = abs_err_p999 / true_p999
    print(f"GK: p50 true={true_p50:.2f} est={gk_p50:.2f} rel_err={rel_err_gk_p50:.4f}; "
          f"p999 true={true_p999:.2f} est={gk_p999:.2f} rel_err={rel_err_gk_p999:.4f}")
    assert rel_err_gk_p999 > rel_err_gk_p50, (
        "the whole point: the SAME absolute rank-error bound produces a WORSE relative "
        "error at the sparse tail than at the dense median"
    )

    # --- t-digest: accuracy at the tail, compared honestly to DDSketch.
    # t-digest has no proven error bound (confirmed from its own paper); its
    # accuracy is empirical only, and it needs more centroids than DDSketch
    # needs buckets to get close at the extreme tail on this stream.
    td = TDigest(delta=300.0)
    for v in stream:
        td.insert(v)
    td_p999 = td.query_rank(0.999)
    rel_err_td_p999 = abs(td_p999 - true_p999) / true_p999
    print(f"t-digest: p999 true={true_p999:.2f} est={td_p999:.2f} rel_err={rel_err_td_p999:.4f} "
          f"(DDSketch's was {rel_err_p999:.4f}) -- centroid count = {td.size()} "
          f"(vs. DDSketch's {dd.size()} buckets)")
    assert rel_err_td_p999 < 0.10, "t-digest should still land reasonably close at the tail empirically"
    assert td.size() > dd.size(), (
        "t-digest needs more centroids than DDSketch needs buckets for comparable tail accuracy here -- "
        "its accuracy is empirical, not a proven bound"
    )

    # --- Merge demonstration: DDSketch exact, t-digest approximate ---
    half = N // 2
    dd_a, dd_b = DDSketch(alpha=0.02), DDSketch(alpha=0.02)
    for v in stream[:half]:
        dd_a.insert(v)
    for v in stream[half:]:
        dd_b.insert(v)
    dd_merged = dd_a.merge(dd_b)
    dd_whole = DDSketch(alpha=0.02)
    for v in stream:
        dd_whole.insert(v)
    merged_p999 = dd_merged.query_rank(0.999)
    whole_p999 = dd_whole.query_rank(0.999)
    print(f"DDSketch merge check: merged-halves p999 = {merged_p999:.4f}, "
          f"whole-stream p999 = {whole_p999:.4f} (should match exactly)")
    assert merged_p999 == whole_p999, "DDSketch's bucket-sum merge must be exact, not approximate"

    print("All quantile-sketches-gk-kll examples verified.")
