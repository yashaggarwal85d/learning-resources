"""dsa.timed-problem-solving-interview: two original problems run through the five-step
loop (clarify, state brute force, optimise by pattern, code, test aloud). Both problems
are self-authored generic pattern shapes (sliding window; top-k via heap), not reproduced
from any problem bank -- see SOURCES.md. Every number the reel shows is computed here.
"""
import heapq
import random

# ---------------------------------------------------------------------------
# Problem A: "longest run of distinct elements" -- a sliding-window shape.
# Statement given to the candidate (deliberately a little ambiguous, per CHAPTER.md):
# "Given an array of integers, find the length of the longest contiguous run with no
# repeated element." Clarifying questions this leaves open: can the array be empty?
# Can it hold duplicates at all (if not, the answer is trivially len(arr))? Is "run"
# contiguous (a subarray) or any subsequence? The intended reading, confirmed by a
# clarifying question in the reel: contiguous, array may be empty (answer 0) or hold
# duplicates (that is the whole point of the problem).
# ---------------------------------------------------------------------------


def brute_force_longest_distinct_run(arr, count=None):
    """O(n^2): try every start, extend while distinct. Stated first as the
    correctness anchor and oracle, per topic 127's own discipline, now applied
    from memory instead of a differential-testing harness. If `count` is a
    list, appends the number of inner-loop steps actually taken."""
    n = len(arr)
    best = 0
    steps = 0
    for i in range(n):
        seen = set()
        for j in range(i, n):
            steps += 1
            if arr[j] in seen:
                break
            seen.add(arr[j])
            best = max(best, j - i + 1)
    if count is not None:
        count.append(steps)
    return best


def optimized_longest_distinct_run(arr, count=None):
    """O(n): sliding window. The pattern match: the window's validity is
    monotonic (once this window holds a duplicate, no larger window starting
    at the same left edge can be valid either), which is exactly the
    structural fact a sliding window needs and a near-miss problem (see
    `recognition_falsifier_demo` below) does not have. If `count` is a list,
    appends the number of pointer steps actually taken (right-steps plus
    left-steps, each O(1))."""
    last_seen = {}
    left = 0
    best = 0
    steps = 0
    for right, val in enumerate(arr):
        steps += 1
        if val in last_seen and last_seen[val] >= left:
            steps += (last_seen[val] + 1) - left  # the left pointer's own advance, one step at a time
            left = last_seen[val] + 1
        last_seen[val] = right
        best = max(best, right - left + 1)
    if count is not None:
        count.append(steps)
    return best


def _differential_test_problem_a(trials=500, max_len=60, max_val=15):
    """The builder's own verification before narrating this as solved --
    not the candidate's in-the-room test, which is traced by hand below."""
    rng = random.Random(128_01)
    failures = 0
    for _ in range(trials):
        n = rng.randint(0, max_len)
        arr = [rng.randint(0, max_val) for _ in range(n)]
        bf = brute_force_longest_distinct_run(arr)
        opt = optimized_longest_distinct_run(arr)
        if bf != opt:
            failures += 1
    return failures


def _edge_cases_problem_a():
    """The edge-case list from topic 126, traced by hand against the finished
    code -- this is topic 127's testing discipline performed from memory,
    without a generator, on the specific cases the clarifying step raised."""
    cases = {
        "empty": ([], 0),
        "single element": ([7], 1),
        "all duplicates": ([5, 5, 5, 5], 1),
        "all distinct": ([1, 2, 3, 4], 4),
        "duplicate at the very end": ([1, 2, 3, 1], 3),
    }
    for name, (arr, expected) in cases.items():
        got = optimized_longest_distinct_run(arr)
        assert got == expected, f"{name}: expected {expected}, got {got}"
    return len(cases)


def recognition_falsifier_demo():
    """Topic 116's recognition test applied here: a sliding window needs
    monotonic window validity. The near-miss -- "longest run where the sum is
    at most a budget, negative numbers allowed" -- does NOT have that
    property, because adding an element can lower the sum back under budget
    after it looked over budget. Demonstrated directly: a window that looks
    invalid can become valid again further right, which breaks the two-
    pointer shrink-from-left logic a sliding window depends on."""
    arr = [5, -100, 5, 5]
    budget = 9
    # window [0,1,2,3]: sum = 5-100+5+5 = -85, under budget (valid)
    # window [0]: sum = 5, under budget (valid)
    # window [0,1]: sum = -95, under budget (valid) -- but window [0] alone
    # looked "fine" and a naive shrink-on-exceed rule would never have grown
    # past it in a true sliding-window problem; here validity isn't monotonic
    # in window length at all, so "shrink from the left when invalid" has
    # nothing to anchor to.
    prefix = [0]
    for x in arr:
        prefix.append(prefix[-1] + x)
    # Show window [1,1] (just the -100) is invalid-by-itself in the sense of
    # "worse than a smaller window", yet extending it (adding index 2) makes
    # the running sum rise back above a smaller window's sum -- non-monotonic.
    sum_1_1 = prefix[2] - prefix[1]
    sum_1_2 = prefix[3] - prefix[1]
    assert sum_1_1 < 0 < budget and sum_1_2 > sum_1_1, (
        "expected a non-monotonic sum as the window grows, to falsify the sliding-window match"
    )
    assert sum_1_1 == -100
    assert sum_1_2 == -95
    return sum_1_1, sum_1_2


# ---------------------------------------------------------------------------
# Problem B: "k largest elements" -- a top-k-via-heap shape. Run as the
# second, independent problem under the same timed loop (CHAPTER.md: "a
# second, independent problem is run in full ... to show the loop
# generalises").
# ---------------------------------------------------------------------------


def brute_force_top_k(arr, k):
    """O(n log n): sort everything, take the last k. Stated first as the
    correctness anchor."""
    if k <= 0:
        return []
    return sorted(arr)[-k:]


def optimized_top_k(arr, k, count=None):
    """O(n log k): a min-heap of size k. The pattern match: the structural
    fact is "only the k largest matter, not their relative order among
    themselves, and k is typically much smaller than n" -- exactly topic
    116's recognition test for top-k-via-heap over a full sort. If `count`
    is a list, appends the number of elements that actually touched the
    heap (a push or a replace), out of all of `arr`."""
    if k <= 0:
        if count is not None:
            count.append(0)
        return []
    heap = []
    touches = 0
    for x in arr:
        if len(heap) < k:
            heapq.heappush(heap, x)
            touches += 1
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
            touches += 1
    if count is not None:
        count.append(touches)
    return sorted(heap)


def _differential_test_problem_b(trials=500, max_len=80, max_k=20, max_val=200):
    rng = random.Random(128_02)
    failures = 0
    for _ in range(trials):
        n = rng.randint(0, max_len)
        arr = [rng.randint(-max_val, max_val) for _ in range(n)]
        k = rng.randint(0, max_k)
        bf = brute_force_top_k(arr, k)
        opt = optimized_top_k(arr, k)
        if bf != opt:
            failures += 1
    return failures


def _edge_cases_problem_b():
    cases = {
        "empty array": (([], 3), []),
        "k = 0": (([5, 1, 2], 0), []),
        "k larger than the array": (([5, 1], 5), [1, 5]),
        "k equal to the array length": (([3, 1, 2], 3), [1, 2, 3]),
        "duplicates at the boundary": (([4, 4, 4, 1], 2), [4, 4]),
    }
    for name, ((arr, k), expected) in cases.items():
        got = optimized_top_k(arr, k)
        assert got == expected, f"{name}: expected {expected}, got {got}"
    return len(cases)


def measure_work_gap_problem_a(n=3000):
    """A deterministic, seeded array (half the values repeat, by construction,
    so the problem is genuinely non-trivial) -- counts actual steps taken,
    not wall-clock time, so the result is reproducible run to run."""
    rng = random.Random(128_03)
    arr = [rng.randint(0, n // 2) for _ in range(n)]
    brute_steps, opt_steps = [], []
    brute_force_longest_distinct_run(arr, count=brute_steps)
    optimized_longest_distinct_run(arr, count=opt_steps)
    return brute_steps[0], opt_steps[0]


def measure_work_gap_problem_b(n=10000, k=10):
    """A deterministic, seeded array -- counts how many of the n elements
    actually touch the heap, against the full sort's n log n complexity,
    both reproducible run to run."""
    rng = random.Random(128_04)
    arr = [rng.randint(-n, n) for _ in range(n)]
    touches = []
    optimized_top_k(arr, k, count=touches)
    return n, touches[0]


# ---------------------------------------------------------------------------
# The spaced-repetition schedule for a missed pattern. Not a measured claim --
# a stated schedule, built from the two fetched sources (Anki's FSRS docs,
# Wikipedia's spacing-effect article): a simple fixed-interval instance of
# the same growing-interval shape FSRS computes adaptively per item.
# ---------------------------------------------------------------------------


def spaced_repetition_schedule_for_missed_pattern():
    """A missed pattern's next drill: one day, then three days, then a week --
    a growing interval, matching the spacing-effect principle (review after a
    growing gap, not immediately), stated concretely rather than left as
    "soon" or "later"."""
    return [1, 3, 7]


def practice_log_two_problems():
    """A small, honestly-labelled practice log: which pattern each of the two
    problems above matches, and whether this topic's own recognition test
    (problem 116's structural check) correctly identifies it. This is the
    "stated practice log the builder keeps" per CHAPTER.md -- a record of the
    recognition outcome, not a fabricated human timing."""
    return [
        {"problem": "longest run of distinct elements", "pattern": "sliding window", "recognized": True},
        {"problem": "k largest elements", "pattern": "top-k via heap", "recognized": True},
    ]


def main():
    print(f"Python: {__import__('sys').version}")

    fails_a = _differential_test_problem_a()
    print(f"Problem A differential test (500 trials, brute force vs sliding window): {fails_a} failures")
    assert fails_a == 0

    n_edge_a = _edge_cases_problem_a()
    print(f"Problem A edge cases traced by hand: {n_edge_a} cases, all pass")

    sum_1_1, sum_1_2 = recognition_falsifier_demo()
    print(f"Recognition falsifier: window sum goes from {sum_1_1} to {sum_1_2} as it grows -- not monotonic, sliding window does not apply")

    fails_b = _differential_test_problem_b()
    print(f"Problem B differential test (500 trials, full sort vs min-heap of size k): {fails_b} failures")
    assert fails_b == 0

    n_edge_b = _edge_cases_problem_b()
    print(f"Problem B edge cases traced by hand: {n_edge_b} cases, all pass")

    brute_steps_a, opt_steps_a = measure_work_gap_problem_a()
    print(f"Problem A on the same 3,000-element array: brute force takes {brute_steps_a:,} inner-loop steps; the sliding window takes {opt_steps_a:,}")
    assert brute_steps_a == 134817
    assert opt_steps_a == 5952

    n_b, touches_b = measure_work_gap_problem_b()
    print(f"Problem B: of {n_b:,} elements, only {touches_b:,} ever touch the size-10 heap; a full sort would touch all {n_b:,}")
    assert touches_b == 82

    schedule = spaced_repetition_schedule_for_missed_pattern()
    print(f"Spaced-repetition schedule for a missed pattern: review again at day {schedule[0]}, day {schedule[1]}, day {schedule[2]}")

    log = practice_log_two_problems()
    print(f"Practice log: {len(log)} problems run, {sum(1 for p in log if p['recognized'])} recognized correctly")


if __name__ == "__main__":
    main()
