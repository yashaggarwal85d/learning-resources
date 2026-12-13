"""dsa.minhash-simhash-lsh: min-wise hashing's exact-in-expectation Jaccard
estimator, the k-independent-hashes averaging rate, b-bit MinHash's
storage/variance trade, SimHash's random-hyperplane cosine estimator, a
constructed MinHash-vs-SimHash divergence, and LSH banding's candidate-pair
collapse on a small corpus. Every number the reel shows is computed and
asserted here.
"""

import hashlib
import math
import random

HASH_BITS = 32
MASK = (1 << HASH_BITS) - 1


def stable_hash(item: str, seed: int) -> int:
    """A deterministic, seeded hash (Python's own str hash is randomized per
    process unless PYTHONHASHSEED is fixed, which this example doesn't rely
    on). `seed` stands in for "which of the k independent hash functions"."""
    return int(hashlib.sha256(f"{seed}:{item}".encode()).hexdigest(), 16) & MASK


# ---------------------------------------------------------------------------
# Step 1: the hook number -- 1,000,000 documents, every-pair comparison.
# ---------------------------------------------------------------------------

HOOK_DOCUMENT_COUNT = 1_000_000
HOOK_PAIR_COUNT = HOOK_DOCUMENT_COUNT * (HOOK_DOCUMENT_COUNT - 1) // 2
assert HOOK_PAIR_COUNT == 499_999_500_000


# ---------------------------------------------------------------------------
# Steps 2-4: MinHash construction, the exact-in-expectation proof, and the
# k-independent-hashes averaging rate.
# ---------------------------------------------------------------------------

def jaccard_true(a: set, b: set) -> float:
    return len(a & b) / len(a | b)


def minhash_value(item: str, seed: int) -> int:
    return stable_hash(item, seed)


def minhash_signature(s: set, k: int) -> list:
    return [min(minhash_value(item, seed) for item in s) for seed in range(k)]


def minhash_estimate(sig_a: list, sig_b: list) -> float:
    assert len(sig_a) == len(sig_b)
    matches = sum(1 for x, y in zip(sig_a, sig_b) if x == y)
    return matches / len(sig_a)


def make_shingle_set(prefix: str, n: int, start: int = 0) -> set:
    return {f"{prefix}-{i}" for i in range(start, start + n)}


# Two near-duplicate-sized sets: 500 elements each, 400 shared -- the
# chapter's own planning table (true Jaccard = 400/600 = 2/3).
SET_A = make_shingle_set("shingle", 500, start=0)
SET_B = make_shingle_set("shingle", 500, start=100)  # shares shingle-100..499 (400 items) with A
TRUE_JACCARD = jaccard_true(SET_A, SET_B)
assert len(SET_A & SET_B) == 400
assert len(SET_A | SET_B) == 600
assert abs(TRUE_JACCARD - 2 / 3) < 1e-9


def k_sweep_standard_errors(a: set, b: set, ks: list, trials: int, base_seed: int = 0):
    """For each k, run `trials` independent k-hash estimates (each trial uses
    a disjoint block of seeds) and report the empirical standard deviation of
    the estimate -- the real, measured version of the 1/sqrt(k) claim."""
    results = {}
    seed_cursor = base_seed
    for k in ks:
        estimates = []
        for _ in range(trials):
            seeds = range(seed_cursor, seed_cursor + k)
            sa = [min(minhash_value(item, s) for item in a) for s in seeds]
            sb = [min(minhash_value(item, s) for item in b) for s in seeds]
            estimates.append(minhash_estimate(sa, sb))
            seed_cursor += k
        mean = sum(estimates) / len(estimates)
        variance = sum((e - mean) ** 2 for e in estimates) / (len(estimates) - 1)
        results[k] = {"mean": mean, "std": math.sqrt(variance)}
    return results


K_SWEEP = [16, 64, 128, 512]
K_SWEEP_RESULTS = k_sweep_standard_errors(SET_A, SET_B, K_SWEEP, trials=60)

# The 1/sqrt(k) rate: going from k=16 to k=512 (32x more hashes) should
# shrink the standard error by about sqrt(32) ~= 5.66x. Checked with a wide
# tolerance since this is a measured, seeded-random quantity, not an exact
# formula.
_ratio_measured = K_SWEEP_RESULTS[16]["std"] / K_SWEEP_RESULTS[512]["std"]
_ratio_expected = math.sqrt(512 / 16)
assert 2.0 < _ratio_measured < 12.0, _ratio_measured
assert abs(_ratio_expected - math.sqrt(32)) < 1e-9

# Every measured mean should sit close to the true Jaccard (unbiasedness,
# checked numerically, not assumed).
for _k, _r in K_SWEEP_RESULTS.items():
    assert abs(_r["mean"] - TRUE_JACCARD) < 0.15, (_k, _r)


# ---------------------------------------------------------------------------
# Step 5: b-bit MinHash -- the paper's own worked trade at b=1, R=0.5.
# ---------------------------------------------------------------------------

# Cited (not computed) constant: Li & Konig 2010's own worst-case figure for
# the variance increase at b=1, resemblance R=0.5 (see SOURCES.md, line
# "the estimation variance will increase at most by a factor of 3").
B_BIT_VARIANCE_FACTOR_AT_R_HALF = 3

FULL_HASH_BITS = 64  # the paper's own 64-bit baseline

# The paper's own arithmetic (SOURCES.md: "the improvement by using b=1 will
# be 64/3 = 21.3"): matching the b=1 estimator's accuracy needs 3x as many
# hash functions, so the storage improvement is the full baseline divided by
# that sample-size multiplier.
B_BIT_STORAGE_IMPROVEMENT = FULL_HASH_BITS / B_BIT_VARIANCE_FACTOR_AT_R_HALF
assert abs(B_BIT_STORAGE_IMPROVEMENT - 21.3) < 0.05


def bbit_value(full_value: int, b: int) -> int:
    return full_value & ((1 << b) - 1)


def bbit_signature(s: set, k: int, b: int) -> list:
    return [bbit_value(min(minhash_value(item, seed) for item in s), b) for seed in range(k)]


def bbit_chance_collision(b: int) -> float:
    """Two DIFFERENT sampled min-hash values still agree on their lowest b
    bits by pure chance with probability ~= 2^-b once the hash codomain is
    far larger than either set (Li & Konig's Theorem 1, in the regime this
    topic's 32-bit hash space and 500-element sets sit in)."""
    return 2.0 ** (-b)


def bbit_estimate(sig_a: list, sig_b: list, b: int) -> float:
    """Li & Konig's unbiased estimator R_b: the raw low-bit match fraction
    is a mix of true matches (probability R) and chance collisions
    (probability (1-R)*2^-b); solving for R gives this correction."""
    raw_match_fraction = minhash_estimate(sig_a, sig_b)
    c = bbit_chance_collision(b)
    return (raw_match_fraction - c) / (1 - c)


# At b=1 with many hash functions, the raw low-bit match fraction is biased
# upward by chance collisions (measured below); Li & Konig's corrected
# estimator removes that bias and lands close to the true Jaccard --
# demonstrating the paper's unbiasedness claim numerically, not just
# quoting it.
_BBIT_K = 2000
_bbit_sig_a = bbit_signature(SET_A, _BBIT_K, b=1)
_bbit_sig_b = bbit_signature(SET_B, _BBIT_K, b=1)
_bbit_raw = minhash_estimate(_bbit_sig_a, _bbit_sig_b)
# The raw fraction is inflated by chance collisions: close to
# R + (1-R)*0.5, visibly above the true Jaccard.
assert _bbit_raw > TRUE_JACCARD + 0.1, _bbit_raw
_bbit_est = bbit_estimate(_bbit_sig_a, _bbit_sig_b, b=1)
assert abs(_bbit_est - TRUE_JACCARD) < 0.05, _bbit_est


# ---------------------------------------------------------------------------
# Steps 6-7: SimHash's random-hyperplane cosine estimator, and a constructed
# MinHash-vs-SimHash divergence.
# ---------------------------------------------------------------------------

def random_gaussian_vector(dim: int, seed: int) -> list:
    rng = random.Random(seed)
    return [rng.gauss(0.0, 1.0) for _ in range(dim)]


def dot(u: list, v: list) -> float:
    return sum(x * y for x, y in zip(u, v))


def simhash_bit(vec: list, seed: int) -> int:
    r = random_gaussian_vector(len(vec), seed)
    return 1 if dot(vec, r) >= 0 else 0


def simhash_signature(vec: list, num_bits: int, base_seed: int = 0) -> list:
    return [simhash_bit(vec, base_seed + i) for i in range(num_bits)]


def simhash_estimate(sig_a: list, sig_b: list) -> float:
    """Hamming-distance-derived cosine estimate: match fraction p relates to
    the angle by p = 1 - theta/pi, so theta = pi*(1-p) and cos(theta) is the
    cosine-similarity estimate."""
    assert len(sig_a) == len(sig_b)
    matches = sum(1 for x, y in zip(sig_a, sig_b) if x == y)
    p = matches / len(sig_a)
    theta_est = math.pi * (1 - p)
    return math.cos(theta_est)


def cosine_true(u: list, v: list) -> float:
    return dot(u, v) / (math.sqrt(dot(u, u)) * math.sqrt(dot(v, v)))


# Known-angle demo: two 2-D vectors at true cosine similarity 0.8.
_THETA_KNOWN = math.acos(0.8)
VEC_U = [1.0, 0.0]
VEC_V = [math.cos(_THETA_KNOWN), math.sin(_THETA_KNOWN)]
assert abs(cosine_true(VEC_U, VEC_V) - 0.8) < 1e-9

SIMHASH_NUM_BITS = 4096
_sig_u = simhash_signature(VEC_U, SIMHASH_NUM_BITS, base_seed=1000)
_sig_v = simhash_signature(VEC_V, SIMHASH_NUM_BITS, base_seed=1000)
SIMHASH_COSINE_ESTIMATE = simhash_estimate(_sig_u, _sig_v)
assert abs(SIMHASH_COSINE_ESTIMATE - 0.8) < 0.05

# Step 7: a pair of documents whose shingle sets are IDENTICAL (Jaccard = 1)
# but whose term-frequency-weighted vectors disagree sharply (lower cosine) --
# MinHash and SimHash genuinely report different numbers on the same pair.
DIVERGENCE_SHINGLE_SET_A = {"a", "b", "c"}
DIVERGENCE_SHINGLE_SET_B = {"a", "b", "c"}
DIVERGENCE_JACCARD = jaccard_true(DIVERGENCE_SHINGLE_SET_A, DIVERGENCE_SHINGLE_SET_B)
assert DIVERGENCE_JACCARD == 1.0

DIVERGENCE_VEC_A = [5.0, 1.0, 1.0]  # term frequencies for a, b, c
DIVERGENCE_VEC_B = [1.0, 5.0, 1.0]
DIVERGENCE_COSINE_TRUE = cosine_true(DIVERGENCE_VEC_A, DIVERGENCE_VEC_B)
assert abs(DIVERGENCE_COSINE_TRUE - 11 / 27) < 1e-9

_div_sig_a = simhash_signature(DIVERGENCE_VEC_A, SIMHASH_NUM_BITS, base_seed=2000)
_div_sig_b = simhash_signature(DIVERGENCE_VEC_B, SIMHASH_NUM_BITS, base_seed=2000)
DIVERGENCE_SIMHASH_ESTIMATE = simhash_estimate(_div_sig_a, _div_sig_b)
assert abs(DIVERGENCE_SIMHASH_ESTIMATE - DIVERGENCE_COSINE_TRUE) < 0.05
# The actual divergence check: MinHash (=1.0) and SimHash's estimate
# (~0.41) must really disagree by a wide margin, not just on paper.
assert (DIVERGENCE_JACCARD - DIVERGENCE_SIMHASH_ESTIMATE) > 0.3
assert abs(DIVERGENCE_SIMHASH_ESTIMATE - 0.42) < 0.02


# ---------------------------------------------------------------------------
# Step 8: LSH banding on a small corpus -- the payoff.
# ---------------------------------------------------------------------------

def make_cluster_pair(cluster_id: int, shared: int = 400, extra: int = 100):
    """A near-duplicate pair at the chapter's own Jaccard ~= 2/3: `shared`
    shingles in common, `extra` unique to each side."""
    base = f"cluster{cluster_id}"
    common = make_shingle_set(f"{base}-common", shared)
    a = common | make_shingle_set(f"{base}-onlyA", extra)
    b = common | make_shingle_set(f"{base}-onlyB", extra)
    return a, b


def make_unrelated_doc(doc_id: int, size: int = 500):
    return make_shingle_set(f"doc{doc_id}", size)


NUM_CLUSTERS = 20
CORPUS = []
TRUE_DUP_PAIR_INDICES = set()
for cluster_id in range(NUM_CLUSTERS):
    a, b = make_cluster_pair(cluster_id)
    ia, ib = len(CORPUS), len(CORPUS) + 1
    CORPUS.append(a)
    CORPUS.append(b)
    TRUE_DUP_PAIR_INDICES.add((ia, ib))

CORPUS_SIZE = len(CORPUS)
assert CORPUS_SIZE == 40
BRUTE_FORCE_PAIR_COUNT = CORPUS_SIZE * (CORPUS_SIZE - 1) // 2
assert BRUTE_FORCE_PAIR_COUNT == 780


def lsh_banding_candidates(signatures: list, b: int, r: int) -> set:
    """signatures[i] is a length b*r min-hash signature for document i.
    Two documents are candidates if any of their b bands (r consecutive
    signature positions) match exactly."""
    k = b * r
    candidates = set()
    band_buckets = [dict() for _ in range(b)]
    for doc_idx, sig in enumerate(signatures):
        assert len(sig) == k
        for band in range(b):
            key = tuple(sig[band * r:(band + 1) * r])
            band_buckets[band].setdefault(key, []).append(doc_idx)
    for bucket_map in band_buckets:
        for doc_list in bucket_map.values():
            for i in range(len(doc_list)):
                for j in range(i + 1, len(doc_list)):
                    lo, hi = sorted((doc_list[i], doc_list[j]))
                    candidates.add((lo, hi))
    return candidates


LSH_BANDS = 20
LSH_ROWS = 5
LSH_K = LSH_BANDS * LSH_ROWS
assert LSH_K == 100

CORPUS_SIGNATURES = [minhash_signature(doc, LSH_K) for doc in CORPUS]
CANDIDATE_PAIRS = lsh_banding_candidates(CORPUS_SIGNATURES, LSH_BANDS, LSH_ROWS)
CANDIDATE_PAIR_COUNT = len(CANDIDATE_PAIRS)

# The payoff: far fewer candidates than brute force, and every true
# near-duplicate pair recovered (measured, not assumed).
assert CANDIDATE_PAIR_COUNT < BRUTE_FORCE_PAIR_COUNT // 4
RECOVERED_TRUE_DUPS = TRUE_DUP_PAIR_INDICES & CANDIDATE_PAIRS
TRUE_DUP_RECALL = len(RECOVERED_TRUE_DUPS) / len(TRUE_DUP_PAIR_INDICES)
assert TRUE_DUP_RECALL >= 0.9, TRUE_DUP_RECALL


def lsh_s_curve(s: float, b: int, r: int) -> float:
    return 1 - (1 - s ** r) ** b


# The S-curve formula, checked against the measured recall at the chapter's
# own planning similarity (2/3): the formula's predicted probability and the
# corpus's measured recall for true-duplicate pairs should agree closely.
S_CURVE_PROBABILITY_AT_TWO_THIRDS = lsh_s_curve(2 / 3, LSH_BANDS, LSH_ROWS)
assert S_CURVE_PROBABILITY_AT_TWO_THIRDS > 0.9
assert abs(S_CURVE_PROBABILITY_AT_TWO_THIRDS - TRUE_DUP_RECALL) < 0.15

# And the S-curve should stay negligible for unrelated documents (true
# Jaccard near 0): a concrete low-similarity check.
UNRELATED_A = make_unrelated_doc(9001)
UNRELATED_B = make_unrelated_doc(9002)
UNRELATED_JACCARD = jaccard_true(UNRELATED_A, UNRELATED_B)
assert UNRELATED_JACCARD < 0.01
S_CURVE_PROBABILITY_AT_UNRELATED = lsh_s_curve(UNRELATED_JACCARD, LSH_BANDS, LSH_ROWS)
assert S_CURVE_PROBABILITY_AT_UNRELATED < 0.001


if __name__ == "__main__":
    print("Hook pair count (n=1,000,000):", HOOK_PAIR_COUNT)
    print("True Jaccard(A,B):", TRUE_JACCARD)
    for k, r in K_SWEEP_RESULTS.items():
        print(f"k={k}: mean={r['mean']:.4f} std={r['std']:.4f}")
    print("b-bit storage improvement (64/3):", B_BIT_STORAGE_IMPROVEMENT)
    print("b=1 estimate (k=2000):", _bbit_est)
    print("SimHash cosine estimate (true 0.8):", SIMHASH_COSINE_ESTIMATE)
    print("Divergence: Jaccard =", DIVERGENCE_JACCARD, "SimHash cosine est =", DIVERGENCE_SIMHASH_ESTIMATE)
    print("Brute force pairs:", BRUTE_FORCE_PAIR_COUNT, "Candidate pairs:", CANDIDATE_PAIR_COUNT)
    print("True-duplicate recall:", TRUE_DUP_RECALL)
    print("S-curve @ 2/3:", S_CURVE_PROBABILITY_AT_TWO_THIRDS, "@ unrelated:", S_CURVE_PROBABILITY_AT_UNRELATED)
    print("All assertions passed.")
