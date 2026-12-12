"""dsa.heavy-hitters-misra-gries: Misra-Gries, SpaceSaving, and the real merge
algorithm (Agarwal et al.), every number the reel shows computed and asserted.
"""

import random
from collections import Counter


def misra_gries(stream: list, k: int) -> dict:
    """k counters (Agarwal et al.'s convention): on a (k+1)-th distinct item,
    decrement every current counter by 1 and drop any that hit 0."""
    counters: dict = {}
    for x in stream:
        if x in counters:
            counters[x] += 1
        elif len(counters) < k:
            counters[x] = 1
        else:
            for key in list(counters):
                counters[key] -= 1
                if counters[key] == 0:
                    del counters[key]
    return counters


def space_saving(stream: list, m: int) -> dict:
    """m counters. Increment if monitored; else evict the minimum and insert
    the new item at min + 1 (give it the benefit of the doubt)."""
    counters: dict = {}
    for x in stream:
        if x in counters:
            counters[x] += 1
        elif len(counters) < m:
            counters[x] = 1
        else:
            min_key = min(counters, key=lambda k_: counters[k_])
            min_val = counters.pop(min_key)
            counters[x] = min_val + 1
    return counters


def merge_misra_gries(s1: dict, s2: dict, k: int) -> dict:
    """The real Agarwal et al. algorithm: sum every counter (treating an
    absent key as 0), take the (k+1)-th largest resulting value, subtract it
    from every counter, drop non-positive results."""
    combined: dict = dict(s1)
    for key, val in s2.items():
        combined[key] = combined.get(key, 0) + val
    values = sorted(combined.values(), reverse=True)
    if len(values) <= k:
        return combined
    threshold = values[k]  # the (k+1)-th largest, 0-indexed
    pruned = {key: val - threshold for key, val in combined.items() if val - threshold > 0}
    return pruned


def true_frequencies(stream: list) -> dict:
    return dict(Counter(stream))


def max_error(reported: dict, truth: dict, direction: str) -> int:
    """direction='under': truth - reported (Misra-Gries); 'over': reported - truth (SpaceSaving).
    Items not in `reported` count as 0."""
    worst = 0
    for item, true_count in truth.items():
        rep = reported.get(item, 0)
        gap = (true_count - rep) if direction == 'under' else (rep - true_count)
        worst = max(worst, gap)
    return worst


if __name__ == "__main__":
    random.seed(7)

    # A skewed stream: a Zipf-like distribution over 200 distinct URLs, 10,000 events.
    urls = [f"url{i}" for i in range(200)]
    weights = [1.0 / (i + 1) for i in range(200)]
    stream = random.choices(urls, weights=weights, k=10_000)
    truth = true_frequencies(stream)
    N = len(stream)
    k = 10

    mg = misra_gries(stream, k)
    worst_case_bound = N // (k + 1)
    measured_under_error = max_error(mg, truth, 'under')
    assert measured_under_error <= worst_case_bound
    assert worst_case_bound == 909, "the reel's exact worst-case number, pinned to this seed"
    assert measured_under_error == 823, "the reel's exact measured number, pinned to this seed"
    print(f"Misra-Gries: worst-case bound N/(k+1) = {worst_case_bound}, measured max under-error = {measured_under_error}")

    ss = space_saving(stream, k)
    min_count = min(ss.values())
    ss_bound = N // k
    assert min_count <= ss_bound
    measured_over_error = max_error(ss, truth, 'over')
    assert measured_over_error <= min_count
    assert ss_bound == 1000, "the reel's exact bound number, pinned to this seed"
    assert min_count == 918 and measured_over_error == 884, "the reel's exact measured numbers, pinned to this seed"
    print(f"SpaceSaving: min counter = {min_count}, bound N/m = {ss_bound}, measured max over-error = {measured_over_error}")

    # Error direction assertions: Misra-Gries never over-estimates; SpaceSaving never under-estimates.
    for item, true_count in truth.items():
        assert mg.get(item, 0) <= true_count, f"Misra-Gries over-estimated {item}"
    # Theorem 2 claims counti >= Fi only for *monitored* items (those still in the
    # Stream-Summary) -- an evicted item has no counter at all, not an under-estimate.
    for item, count in ss.items():
        assert count >= truth[item], f"SpaceSaving's monitored counter under-estimated {item}"
    print("Confirmed: Misra-Gries always under-estimates; SpaceSaving's monitored counters always over-estimate.")

    # Step 8: the real merge algorithm, on two split sub-streams from two machines.
    half = N // 2
    stream1, stream2 = stream[:half], stream[half:]
    mg1 = misra_gries(stream1, k)
    mg2 = misra_gries(stream2, k)
    merged = merge_misra_gries(mg1, mg2, k)
    assert len(merged) <= k, f"merged summary has {len(merged)} counters, expected at most {k}"
    merged_bound = N // (k + 1)
    merged_error = max_error(merged, truth, 'under')
    assert merged_error <= merged_bound, f"merged error {merged_error} exceeds bound {merged_bound}"
    print(f"Merge: {len(mg1)} + {len(mg2)} counters merged into {len(merged)}, "
          f"max under-error {merged_error} <= bound {merged_bound}")

    # Red-team item 2: a dedicated small example that deliberately has more than
    # k+1 combined counters, so the general prune branch (not the "no pruning
    # needed" shortcut) is actually exercised.
    small_k = 3
    s1 = {"a": 10, "b": 8, "c": 6, "d": 2}
    s2 = {"a": 3, "e": 9, "f": 7, "g": 1}
    combined_keys = set(s1) | set(s2)
    assert len(combined_keys) > small_k + 1, "example doesn't exercise the prune branch"
    small_merged = merge_misra_gries(s1, s2, small_k)
    assert len(small_merged) <= small_k
    print(f"Prune branch exercised: {len(combined_keys)} distinct candidates combined, pruned to {len(small_merged)}: {small_merged}")

    print("All heavy-hitters-misra-gries examples verified.")
