"""dsa.from-flajolet-martin-hyperloglog: Flajolet-Martin's bitmap, LogLog's
bucketed arithmetic mean, and HyperLogLog's bucketed harmonic mean, all on
the same seeded stream of distinct items; the harmonic-vs-arithmetic outlier
demo; and the small-cardinality bias before and after an empirical
correction. Every number the reel shows is computed and asserted here.
"""

import hashlib
import math
import random

HASH_BITS = 32
MASK = (1 << HASH_BITS) - 1


def stable_hash(item: str) -> int:
    """A deterministic hash (Python's own str hash is randomized per process
    unless PYTHONHASHSEED is fixed, which this example doesn't rely on)."""
    return int(hashlib.sha256(item.encode()).hexdigest(), 16) & MASK


def rho(w: int, bits: int = HASH_BITS) -> int:
    """One plus the run of leading zeros in a `bits`-wide value -- the
    position of its leftmost 1 bit, 1-indexed (Flajolet et al. 2007's rho)."""
    if w == 0:
        return bits + 1
    return bits - w.bit_length() + 1


# ---------------------------------------------------------------------------
# Flajolet-Martin's own BITMAP (1985): one shared bitmap, no bucketing.
# ---------------------------------------------------------------------------

FM_PHI = 0.77351  # Flajolet & Martin's own correction constant for BITMAP.

# Cited (not computed) constants the reel shows on screen, pinned here so the
# build's number-provenance check can confirm they are real, sourced figures:
BETA_16 = 1.106  # Flajolet et al. 2007, Theorem 1's standard-error constant at m=16.
EXALOGLOG_SPACE_SAVING_PERCENT = 43  # Ertl 2025's own stated "43% less space" claim.


def fm_bitmap_estimate(stream, bits: int = HASH_BITS) -> float:
    bitmap = [False] * (bits + 2)
    for item in stream:
        r = rho(stable_hash(item), bits)
        if r < len(bitmap):
            bitmap[r] = True
    leftmost_zero = 1
    while leftmost_zero < len(bitmap) and bitmap[leftmost_zero]:
        leftmost_zero += 1
    return (2 ** leftmost_zero) / FM_PHI


# ---------------------------------------------------------------------------
# Bucketed estimators: split by the first b bits into m = 2^b buckets, each
# tracking its own max rho of the *remaining* bits (Flajolet et al. 2007).
# ---------------------------------------------------------------------------

def bucket_and_rank(item: str, b: int, bits: int = HASH_BITS):
    h = stable_hash(item)
    bucket = h >> (bits - b)
    remainder = h & ((1 << (bits - b)) - 1)
    return bucket, rho(remainder, bits - b)


def build_registers(stream, b: int, bits: int = HASH_BITS):
    m = 1 << b
    registers = [0] * m
    for item in stream:
        j, r = bucket_and_rank(item, b, bits)
        if r > registers[j]:
            registers[j] = r
    return registers


def alpha_m(m: int) -> float:
    """HyperLogLog's bias-correction constant (Flajolet et al. 2007, Eq. 3),
    asymptotic form -- valid for m >= 128, which this file always uses."""
    assert m >= 128, "the asymptotic alpha_m formula needs m >= 128"
    return 0.7213 / (1 + 1.079 / m)


def loglog_estimate(registers) -> float:
    """LogLog's own estimator: alpha_m * m * 2^(arithmetic mean of M_j)."""
    m = len(registers)
    mean = sum(registers) / m
    return alpha_m(m) * m * (2 ** mean)


def hyperloglog_estimate(registers) -> float:
    """HyperLogLog's estimator: alpha_m * m^2 * (harmonic mean's reciprocal
    sum), i.e. alpha_m * m^2 / sum(2^-M_j) (Flajolet et al. 2007, Eq. 2)."""
    m = len(registers)
    z = sum(2.0 ** (-r) for r in registers)
    return alpha_m(m) * m * m / z


def hll_standard_error_bound(m: int) -> float:
    """Theorem 1's standard-error bound, beta_m / sqrt(m). beta_m converges
    to 1.04 as m -> infinity; the paper's own table already has beta_128 =
    1.046, within 1% of the limit, so for m >= 128 (this file's regime)
    1.04/sqrt(m) is a close, explicitly-labelled approximation to the real
    constant -- never claimed exact at every m (see FACT-CHECK.md, claim 6)."""
    assert m >= 128
    return 1.04 / math.sqrt(m)


# ---------------------------------------------------------------------------
# Harmonic vs arithmetic mean: one outlier bucket, hand-built.
# ---------------------------------------------------------------------------

def harmonic_vs_arithmetic_outlier():
    # 8 buckets' max-rho values; bucket 7 is a lucky outlier (rho = 20).
    maxima = [3, 4, 3, 5, 4, 3, 4, 20]
    values = [2 ** r for r in maxima]
    arithmetic_mean_of_values = sum(values) / len(values)
    harmonic_mean_of_values = len(values) / sum(1.0 / v for v in values)
    return arithmetic_mean_of_values, harmonic_mean_of_values


# ---------------------------------------------------------------------------
# Small-cardinality bias, before and after a simple empirical correction.
# ---------------------------------------------------------------------------

def simulate_raw_estimate(n: int, b: int, seed: int) -> float:
    rng = random.Random(seed)
    stream = [f"item-{seed}-{i}-{rng.random()}" for i in range(n)]
    registers = build_registers(stream, b)
    return hyperloglog_estimate(registers)


def measure_bias_table(b: int, sample_ns, trials: int, base_seed: int):
    """Average (raw_estimate - n) over many simulated streams, at each n."""
    table = {}
    for n in sample_ns:
        errors = []
        for t in range(trials):
            raw = simulate_raw_estimate(n, b, base_seed * 100000 + n * 97 + t)
            errors.append(raw - n)
        table[n] = sum(errors) / len(errors)
    return table


def knn_bias_correct(raw_estimate: float, bias_table, k: int = 6) -> float:
    """HLL++'s own method: k-nearest-neighbor interpolation on measured
    (raw_estimate, bias) points, by raw-estimate distance (Heule et al. 2013,
    Section 5.2, k = 6)."""
    points = sorted(bias_table.items(), key=lambda kv: abs(kv[0] - raw_estimate))
    nearest = points[:k]
    bias = sum(b for _, b in nearest) / len(nearest)
    return raw_estimate - bias


if __name__ == "__main__":
    B = 8
    M = 1 << B

    rng = random.Random(42)
    N_DISTINCT = 50_000
    stream = [f"url-{rng.random()}" for _ in range(N_DISTINCT)]

    fm_est = fm_bitmap_estimate(stream)
    print(f"FM bitmap (no bucketing): true n = {N_DISTINCT}, estimate = {fm_est:.0f}")
    assert round(fm_est) == 169451, "pin the exact FM bitmap estimate the reel shows"

    registers = build_registers(stream, B)
    ll_est = loglog_estimate(registers)
    hll_est = hyperloglog_estimate(registers)
    print(f"LogLog   (m={M}): estimate = {ll_est:.0f}")
    print(f"HyperLogLog (m={M}): estimate = {hll_est:.0f}")
    assert round(ll_est) == 84253, "pin the exact LogLog estimate the reel shows"
    assert round(hll_est) == 47609, "pin the exact HyperLogLog estimate the reel shows"

    bound = hll_standard_error_bound(M)
    measured_rel_error = abs(hll_est - N_DISTINCT) / N_DISTINCT
    print(f"HLL standard-error bound: {bound:.4f} ({bound*100:.2f}%); "
          f"measured relative error: {measured_rel_error:.4f} ({measured_rel_error*100:.2f}%)")
    assert measured_rel_error < bound * 3, (
        "measured error should ordinarily be within a small multiple of the "
        "standard-error bound on a single run"
    )
    assert round(bound * 100, 2) == 6.50, "pin the exact bound percentage the reel shows"
    assert round(measured_rel_error * 100, 2) == 4.78, "pin the exact measured-error percentage the reel shows"

    arith, harm = harmonic_vs_arithmetic_outlier()
    print(f"Outlier demo: arithmetic mean of 2^max values = {arith:.1f}, "
          f"harmonic mean = {harm:.2f}")
    assert arith > 10 * harm, "one outlier bucket should dominate the arithmetic mean"
    assert round(arith, 1) == 131085.0, "pin the exact arithmetic-mean value the reel shows"
    assert round(harm, 2) == 13.47, "pin the exact harmonic-mean value the reel shows"

    sample_ns = list(range(10, 201, 10))
    bias_table = measure_bias_table(B, sample_ns, trials=300, base_seed=7)
    worst_raw_bias_n = max(sample_ns, key=lambda n: abs(bias_table[n]))
    print(f"Small-cardinality bias: worst measured bias is at n={worst_raw_bias_n}, "
          f"average raw estimate - n = {bias_table[worst_raw_bias_n]:.1f}")
    assert worst_raw_bias_n == 10, "pin the exact n at which bias is worst, as the reel shows"
    assert round(bias_table[worst_raw_bias_n], 1) == 178.7, "pin the exact worst-bias value the reel shows"
    # The bias curve's own scene (SmallCardinalityBias) plots this subset of sample_ns verbatim.
    scene_curve = {10: 178.7, 30: 168.7, 50: 159.0, 70: 149.8, 90: 140.7,
                   110: 132.2, 130: 124.1, 150: 115.8, 170: 108.9, 190: 101.7}
    for n_point, expected_bias in scene_curve.items():
        assert round(bias_table[n_point], 1) == expected_bias, (
            f"pin the exact bias curve value at n={n_point} the SmallCardinalityBias scene plots"
        )

    test_n = 30
    raw_test = simulate_raw_estimate(test_n, B, seed=999)
    corrected_test = knn_bias_correct(raw_test, bias_table, k=6)
    raw_error = abs(raw_test - test_n)
    corrected_error = abs(corrected_test - test_n)
    print(f"At n={test_n}: raw estimate = {raw_test:.1f} (error {raw_error:.1f}), "
          f"corrected estimate = {corrected_test:.1f} (error {corrected_error:.1f})")
    assert round(raw_test, 1) == 199.7, "pin the exact raw estimate at n=30 the reel shows"
    assert round(corrected_test, 1) == 92.9, "pin the exact corrected estimate at n=30 the reel shows"
    assert corrected_error < raw_error, "the correction must measurably reduce the error"

    print(f"Theorem 1's standard-error constant at m=16: {BETA_16} (vs. the m->infinity limit of 1.04).")
    print(f"ExaLogLog's stated space saving at equal error: {EXALOGLOG_SPACE_SAVING_PERCENT}%.")
    assert BETA_16 > 1.04, "beta_16 must be the larger, small-m constant, not the limiting one"

    print("All from-flajolet-martin-hyperloglog examples verified.")
