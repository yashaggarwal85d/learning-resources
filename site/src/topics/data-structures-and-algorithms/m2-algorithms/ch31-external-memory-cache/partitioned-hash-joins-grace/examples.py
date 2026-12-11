"""dsa.partitioned-hash-joins-grace: Grace hash join's I/O-bound passes, the
same block-transfer counting argument Chapter 1 used for external sorting,
hybrid hash join's measured one-pass saving, a partition-overflow fixed by
recursive re-partitioning, a single dominant key that recursive
re-partitioning provably cannot fix, and subset-replicate's correctness
against a brute-force join on the same tiny data. Every number the reel
shows is computed and asserted here.
"""

import hashlib
import random


def stable_hash(item, seed=0):
    """A deterministic, seeded hash (Python's own hash() is randomized per
    process unless PYTHONHASHSEED is fixed, which this example doesn't rely
    on)."""
    return int(hashlib.sha256(f"{seed}:{item}".encode()).hexdigest(), 16)


# ---------------------------------------------------------------------------
# Step 4: the I/O-bound shape -- the same block-transfer counting argument
# Chapter 1 used for external sorting, applied to a recursively-partitioned
# hash join. A relation of N blocks, block size B, memory M: one pass
# partitions it into pieces that must each themselves fit in M once the
# recursion bottoms out, so the number of passes is the number of times N
# must be divided by (M/B) before a piece is at most M blocks.
# ---------------------------------------------------------------------------

def io_passes_grace(n_blocks: int, memory_blocks: int) -> int:
    """Number of partitioning passes needed before every resulting piece
    fits in memory_blocks. Each pass splits every oversized piece into
    memory_blocks roughly-equal children (the most partitions one pass can
    usefully produce with memory_blocks buffers available)."""
    passes = 0
    size = n_blocks
    while size > memory_blocks:
        size = -(-size // memory_blocks)  # ceil division: size per child
        passes += 1
    return passes


# Worked example at two memory sizes, same N and B.
HOOK_N_BLOCKS = 1_000_000_000   # relation size, in blocks
B_AT_M1 = 1_000                 # memory, in blocks (M1)
B_AT_M2 = 2_000                 # memory, in blocks (M2 = 2 * M1)

PASSES_AT_M1 = io_passes_grace(HOOK_N_BLOCKS, B_AT_M1)
PASSES_AT_M2 = io_passes_grace(HOOK_N_BLOCKS, B_AT_M2)
assert PASSES_AT_M1 == 2
assert PASSES_AT_M2 == 2  # doubling M does NOT halve the pass count here --
# it only shrinks the base of the log; the pass count only drops once M/B
# crosses a power threshold of N.

# A bigger jump makes the log_(M/B) shape visible: squaring the memory
# budget (not just doubling it) drops the pass count, confirming the shape
# is logarithmic in N/B over log(M/B), not linear in M.
B_SQUARED = B_AT_M1 * B_AT_M1
PASSES_AT_SQUARED_M = io_passes_grace(HOOK_N_BLOCKS, B_SQUARED)
assert PASSES_AT_SQUARED_M == 1


# ---------------------------------------------------------------------------
# Step 5: hybrid hash join's measured I/O saving over plain Grace. Plain
# Grace writes both relations to disk once (the partitioning pass) and reads
# every partition back once (the join pass): 4 * N block transfers total for
# two relations of N blocks each (write R, write S, read R, read S). Hybrid
# keeps one partition's share of the build side resident, so that share
# never gets written or read back -- it saves 2 blocks (one write, one read)
# for every block of the build relation the resident partition covers.
# ---------------------------------------------------------------------------

def io_cost_grace(n_r_blocks: int, n_s_blocks: int) -> int:
    """Total block transfers for plain Grace: write R, write S (partition
    pass), read R, read S (join pass)."""
    return 2 * (n_r_blocks + n_s_blocks)


def io_cost_hybrid(n_r_blocks: int, n_s_blocks: int, memory_blocks: int) -> int:
    """Total block transfers for hybrid hash join: the resident partition's
    share of R (and the matching share of S) is never written to or read
    from disk; the rest is a normal Grace pass."""
    resident_fraction = memory_blocks / n_r_blocks
    resident_r = round(resident_fraction * n_r_blocks)
    resident_s = round(resident_fraction * n_s_blocks)
    disk_r = n_r_blocks - resident_r
    disk_s = n_s_blocks - resident_s
    return 2 * (disk_r + disk_s)


N_R_BLOCKS = 10_000
N_S_BLOCKS = 40_000
M_RESIDENT_BLOCKS = 1_000  # 10% of R's blocks stay resident

GRACE_IO = io_cost_grace(N_R_BLOCKS, N_S_BLOCKS)
HYBRID_IO = io_cost_hybrid(N_R_BLOCKS, N_S_BLOCKS, M_RESIDENT_BLOCKS)
assert GRACE_IO == 100_000
assert HYBRID_IO == 90_000
IO_SAVED = GRACE_IO - HYBRID_IO
assert IO_SAVED == 10_000  # exactly 2x the resident blocks' share of both
# relations: 10% of R resident -> 10% of R's AND S's blocks never touch disk.


# ---------------------------------------------------------------------------
# Step 6: partition overflow fixed by recursive re-partitioning. A synthetic
# partition whose rows don't fit the memory budget gets re-hashed into two
# sub-partitions using a second hash function; measure that both now fit.
# ---------------------------------------------------------------------------

OVERFLOW_PARTITION_ROWS = [f"row-{i}" for i in range(1_200)]
OVERFLOW_MEMORY_CAPACITY_ROWS = 700  # the partition's hash table doesn't fit

assert len(OVERFLOW_PARTITION_ROWS) > OVERFLOW_MEMORY_CAPACITY_ROWS


def repartition(rows, num_children, seed):
    children = [[] for _ in range(num_children)]
    for row in rows:
        children[stable_hash(row, seed) % num_children].append(row)
    return children


OVERFLOW_CHILDREN = repartition(OVERFLOW_PARTITION_ROWS, 2, seed=1)
assert all(len(child) <= OVERFLOW_MEMORY_CAPACITY_ROWS for child in OVERFLOW_CHILDREN)
assert sum(len(child) for child in OVERFLOW_CHILDREN) == len(OVERFLOW_PARTITION_ROWS)


# ---------------------------------------------------------------------------
# Step 7: recursive re-partitioning fails on a single dominant key. A
# partition where one join-key value accounts for most of the rows: no
# matter how many times it is re-hashed, every row sharing that key value
# hashes to the same child (a hash function is a function of the key alone),
# so the oversized sub-partition never shrinks below the dominant key's own
# row count.
# ---------------------------------------------------------------------------

DOMINANT_KEY = "popular-key"
DOMINANT_KEY_ROW_COUNT = 900
OTHER_ROW_COUNT = 300
SKEWED_PARTITION_ROWS = (
    [(DOMINANT_KEY, i) for i in range(DOMINANT_KEY_ROW_COUNT)]
    + [(f"rare-key-{i}", i) for i in range(OTHER_ROW_COUNT)]
)
assert len(SKEWED_PARTITION_ROWS) == DOMINANT_KEY_ROW_COUNT + OTHER_ROW_COUNT


def repartition_by_key(rows, num_children, seed):
    children = [[] for _ in range(num_children)]
    for row in rows:
        key = row[0]
        children[stable_hash(key, seed) % num_children].append(row)
    return children


def max_child_size_after_recursion(rows, num_children, depth):
    """Recursively re-partition up to `depth` times (a fresh hash function,
    i.e. a different seed, each level), and return the largest resulting
    sub-partition's row count."""
    largest = len(rows)
    current_groups = [rows]
    for level in range(depth):
        next_groups = []
        for group in current_groups:
            next_groups.extend(repartition_by_key(group, num_children, seed=level + 1))
        current_groups = next_groups
        largest = max(len(group) for group in current_groups)
    return largest


SKEW_RECURSION_DEPTH = 6
LARGEST_AFTER_RECURSION = max_child_size_after_recursion(
    SKEWED_PARTITION_ROWS, num_children=2, depth=SKEW_RECURSION_DEPTH
)
# Every row sharing the dominant key hashes to the same child at every
# level (the hash depends only on the key), so the largest sub-partition
# never drops below the dominant key's own row count, however many times
# the partition is split.
assert LARGEST_AFTER_RECURSION >= DOMINANT_KEY_ROW_COUNT
assert LARGEST_AFTER_RECURSION == DOMINANT_KEY_ROW_COUNT + sum(
    1 for row in SKEWED_PARTITION_ROWS
    if row[0] != DOMINANT_KEY
    and all(
        stable_hash(row[0], level + 1) % 2 == stable_hash(DOMINANT_KEY, level + 1) % 2
        for level in range(SKEW_RECURSION_DEPTH)
    )
)


# ---------------------------------------------------------------------------
# Step 8: subset-replicate, checked for correctness against a brute-force
# join on the same tiny synthetic data. The build (larger) side's rows for
# the dominant key get split across several sub-partitions (unavoidable);
# the probe (smaller) side's matching rows are instead replicated into
# every one of those sub-partitions.
# ---------------------------------------------------------------------------

def brute_force_join(build_rows, probe_rows):
    result = []
    for b_key, b_val in build_rows:
        for p_key, p_val in probe_rows:
            if b_key == p_key:
                result.append((b_key, b_val, p_val))
    return sorted(result)


def subset_replicate_join(build_rows, probe_rows, dominant_key, num_splits):
    """Split the dominant key's build-side rows across num_splits buckets
    (round-robin, standing in for however many pieces re-partitioning
    produced); replicate every probe-side row matching the dominant key
    into all num_splits buckets; join every other key normally (single
    bucket, bucket 0)."""
    build_buckets = [[] for _ in range(num_splits)]
    probe_buckets = [[] for _ in range(num_splits)]

    dominant_build_rows = [r for r in build_rows if r[0] == dominant_key]
    other_build_rows = [r for r in build_rows if r[0] != dominant_key]
    for i, row in enumerate(dominant_build_rows):
        build_buckets[i % num_splits].append(row)
    for row in other_build_rows:
        build_buckets[0].append(row)

    dominant_probe_rows = [r for r in probe_rows if r[0] == dominant_key]
    other_probe_rows = [r for r in probe_rows if r[0] != dominant_key]
    for bucket in probe_buckets:
        bucket.extend(dominant_probe_rows)  # replicated into every bucket
    for row in other_probe_rows:
        probe_buckets[0].append(row)

    result = []
    for b_bucket, p_bucket in zip(build_buckets, probe_buckets):
        result.extend(brute_force_join(b_bucket, p_bucket))
    return sorted(result)


random.seed(7)
TEST_BUILD_ROWS = (
    [("hot", f"b{i}") for i in range(12)]
    + [("cold-1", "b-c1"), ("cold-2", "b-c2"), ("cold-3", "b-c3")]
)
TEST_PROBE_ROWS = (
    [("hot", f"p{i}") for i in range(5)]
    + [("cold-1", "p-c1"), ("cold-2", "p-c2")]
)

EXPECTED_JOIN_RESULT = brute_force_join(TEST_BUILD_ROWS, TEST_PROBE_ROWS)
SUBSET_REPLICATE_RESULT = subset_replicate_join(
    TEST_BUILD_ROWS, TEST_PROBE_ROWS, dominant_key="hot", num_splits=3
)
assert SUBSET_REPLICATE_RESULT == EXPECTED_JOIN_RESULT
RESULT_ROW_COUNT = len(EXPECTED_JOIN_RESULT)
assert RESULT_ROW_COUNT == 12 * 5 + 1 + 1  # 60 hot matches, 1 cold-1, 1 cold-2
assert RESULT_ROW_COUNT == 62


if __name__ == "__main__":
    print(f"Grace passes at M={B_AT_M1}: {PASSES_AT_M1}")
    print(f"Grace passes at M={B_AT_M2}: {PASSES_AT_M2}")
    print(f"Grace passes at M={B_SQUARED}: {PASSES_AT_SQUARED_M}")
    print(f"Grace I/O: {GRACE_IO}, hybrid I/O: {HYBRID_IO}, saved: {IO_SAVED}")
    print(f"Overflow children sizes: {[len(c) for c in OVERFLOW_CHILDREN]}")
    print(f"Largest sub-partition after {SKEW_RECURSION_DEPTH} recursive splits: {LARGEST_AFTER_RECURSION}")
    print(f"Subset-replicate result rows: {RESULT_ROW_COUNT} (matches brute force)")
