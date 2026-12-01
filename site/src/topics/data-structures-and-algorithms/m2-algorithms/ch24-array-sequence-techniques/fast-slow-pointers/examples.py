"""dsa.fast-slow-pointers — Floyd's tortoise-and-hare cycle detection and cycle-start finding,
Brent's power-of-two variant, the middle-of-a-linked-list application, and the find-the-duplicate-
number application (an array read as an implicit linked list).

Every number the reel shows is computed here: Floyd's two-phase algorithm and Brent's algorithm
both run on the same hand-built cyclic linked list and are cross-checked against each other (same
lambda, same mu) and against their raw function-evaluation counts; middle-of-list is cross-checked
against a brute-force length-then-index approach on the source's own two instances; find-the-
duplicate-number is cross-checked against a brute-force O(n^2) scan on the source's own instance
and on 30 randomly generated valid instances.
"""

import random


# --- Linked list scaffolding ---


class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


def build_list(values, cycle_to_value=None):
    """Builds a singly linked list from `values`. If cycle_to_value is given, the last node's
    `next` is rewired to point at the first node holding that value (building a cycle)."""
    nodes = [Node(v) for v in values]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if cycle_to_value is not None:
        target = next(n for n in nodes if n.value == cycle_to_value)
        nodes[-1].next = target
    return nodes[0], nodes


# --- Floyd's tortoise and hare: presence of a cycle, then its start ---


def floyd_has_cycle(head):
    """Phase 1: returns (has_cycle, meeting_node, steps, evaluations)."""
    slow = fast = head
    evaluations = 0
    steps = 0
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        evaluations += 3
        steps += 1
        if slow is fast:
            return True, slow, steps, evaluations
    return False, None, steps, evaluations


def floyd_find_cycle_start(head):
    """Full two-phase algorithm. Returns (cycle_start_node_or_None, phase1_steps, phase2_steps,
    total_evaluations)."""
    has_cycle, meeting, phase1_steps, evals = floyd_has_cycle(head)
    if not has_cycle:
        return None, phase1_steps, 0, evals
    slow = head
    fast = meeting
    phase2_steps = 0
    while slow is not fast:
        slow = slow.next
        fast = fast.next
        evals += 2
        phase2_steps += 1
    return slow, phase1_steps, phase2_steps, evals


def floyd_find_cycle_full(head):
    """Floyd's algorithm extended to also report the cycle length lam, for a fair
    evaluation-count comparison against Brent's algorithm (which reports both lam and mu).
    Returns (lam, mu, evaluations)."""
    slow = fast = head
    evaluations = 0
    while True:
        slow = slow.next
        fast = fast.next.next
        evaluations += 3
        if slow is fast:
            break

    slow2 = head
    mu = 0
    while slow2 is not slow:
        slow2 = slow2.next
        slow = slow.next
        evaluations += 2
        mu += 1

    lam = 1
    hare = slow2.next
    evaluations += 1
    while hare is not slow2:
        hare = hare.next
        evaluations += 1
        lam += 1

    return lam, mu, evaluations


# --- Brent's algorithm: powers-of-two phases ---


def brent_find_cycle(head):
    """Returns (lam, mu, evaluations) where lam is the cycle length and mu is the tail length,
    or (None, None, evaluations) if there is no cycle (bounded search up to `limit` steps)."""
    power = lam = 1
    tortoise = head
    hare = head.next
    evaluations = 1
    limit = 10_000
    steps = 0
    while tortoise is not hare:
        if steps >= limit:
            return None, None, evaluations
        if power == lam:
            tortoise = hare
            power *= 2
            lam = 0
        hare = hare.next
        evaluations += 1
        lam += 1
        steps += 1

    tortoise = hare = head
    for _ in range(lam):
        hare = hare.next
        evaluations += 1

    mu = 0
    while tortoise is not hare:
        tortoise = tortoise.next
        hare = hare.next
        evaluations += 2
        mu += 1

    return lam, mu, evaluations


# --- Middle of a linked list ---


def middle_of_list(head):
    """Returns the middle node's value in one pass. For even-length lists, returns the second
    middle, matching algo.monster's own stated convention."""
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow.value


def middle_of_list_brute(values):
    """Length-then-index baseline, for cross-checking."""
    n = len(values)
    return values[n // 2]


# --- Find the duplicate number (array as implicit linked list) ---


def find_duplicate_floyd(nums):
    """Floyd's two-phase algorithm on the implicit linked list f(i) = nums[i]. Returns
    (duplicate, phase1_steps, phase2_steps)."""
    slow = nums[0]
    fast = nums[nums[0]]
    phase1_steps = 1
    while slow != fast:
        slow = nums[slow]
        fast = nums[nums[fast]]
        phase1_steps += 1

    slow = 0
    phase2_steps = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
        phase2_steps += 1

    return slow, phase1_steps, phase2_steps


def find_duplicate_brute(nums):
    """O(n^2) nested-loop scan, for cross-checking."""
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return nums[i]
    return None


def make_random_duplicate_instance(n, rng):
    """Builds a valid length-(n+1) instance with values in [1, n] and exactly one repeated value,
    for cross-checking find_duplicate_floyd against find_duplicate_brute."""
    values = list(range(1, n + 1))
    rng.shuffle(values)
    dup = rng.choice(values)
    values.append(dup)
    rng.shuffle(values)
    return values


if __name__ == "__main__":
    # --- L1: the hand-traced cyclic list from OUTLINE.md ---
    # values 1,2,3,4,5,6; node 6's next rewired back to node 3 (value 3).
    # tail length a=2 (nodes 1,2), cycle length L=4 (nodes 3,4,5,6).
    head, nodes = build_list([1, 2, 3, 4, 5, 6], cycle_to_value=3)

    has_cycle, meeting, p1_steps, _ = floyd_has_cycle(head)
    assert has_cycle
    assert meeting.value == 5, meeting.value
    assert p1_steps == 4, p1_steps

    start, p1, p2, _ = floyd_find_cycle_start(head)
    assert start.value == 3, start.value
    assert p1 == 4 and p2 == 2, (p1, p2)

    # Fair comparison: both algorithms asked to report lam (cycle length) and mu (tail length).
    floyd_lam, floyd_mu, floyd_evals = floyd_find_cycle_full(head)
    assert floyd_lam == 4 and floyd_mu == 2, (floyd_lam, floyd_mu)
    assert floyd_evals == 20, floyd_evals

    lam, mu, brent_evals = brent_find_cycle(head)
    assert lam == 4 and mu == 2, (lam, mu)
    assert brent_evals == 15, brent_evals
    assert brent_evals < floyd_evals, (brent_evals, floyd_evals)

    # Acyclic list: no cycle reported.
    acyclic_head, _ = build_list([1, 2, 3, 4, 5])
    has_cycle_2, _, _, _ = floyd_has_cycle(acyclic_head)
    assert not has_cycle_2

    # --- Middle of a linked list: algo.monster's own two instances, reused verbatim ---
    odd_head, _ = build_list([1, 2, 3, 4, 5])
    assert middle_of_list(odd_head) == 3
    assert middle_of_list_brute([1, 2, 3, 4, 5]) == 3

    even_head, _ = build_list([1, 2, 3, 4, 5, 6])
    assert middle_of_list(even_head) == 4
    assert middle_of_list_brute([1, 2, 3, 4, 5, 6]) == 4

    # --- Find the duplicate number ---
    # nums = [1, 3, 4, 2, 2]: n=4, length 5. Implicit chain from index 0:
    # 0 -> 1 -> 3 -> 2 -> 4 -> 2 -> 4 -> ... Tail a=3 (indices 0,1,3), cycle {2,4}, L=2.
    # Duplicate value = 2 (indices 3 and 4 both hold it, both pointing into index 2).
    nums = [1, 3, 4, 2, 2]
    dup, p1_steps, p2_steps = find_duplicate_floyd(nums)
    assert dup == 2, dup
    assert p1_steps == 4, p1_steps
    assert p2_steps == 3, p2_steps
    assert find_duplicate_brute(nums) == 2

    # Cross-check against brute force on 30 random valid instances.
    rng = random.Random(82)
    for _ in range(30):
        n = rng.randint(3, 50)
        instance = make_random_duplicate_instance(n, rng)
        fast_answer, _, _ = find_duplicate_floyd(instance)
        brute_answer = find_duplicate_brute(instance)
        assert fast_answer == brute_answer, (instance, fast_answer, brute_answer)

    # Cross-check Floyd's and Brent's on 30 random cyclic lists: same lambda, same mu.
    for _ in range(30):
        tail_len = rng.randint(1, 8)
        cycle_len = rng.randint(1, 8)
        values = list(range(1, tail_len + cycle_len + 1))
        cycle_entry_value = values[tail_len]
        rand_head, _ = build_list(values, cycle_to_value=cycle_entry_value)
        _, floyd_p1, floyd_p2, _ = floyd_find_cycle_start(rand_head)
        brent_lam, brent_mu, _ = brent_find_cycle(rand_head)
        assert brent_lam == cycle_len, (brent_lam, cycle_len)
        assert brent_mu == tail_len, (brent_mu, tail_len)
        assert floyd_p2 == tail_len, (floyd_p2, tail_len)

    print("all assertions passed")
