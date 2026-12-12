"""dsa.correctness-arguments-edge-cases: the six structures built from scratch
in the last topic (implement-once-from-scratch), reused here verbatim, now
argued correct (invariant + termination) and run against a shared edge-case
table. Every number the reel shows is computed and asserted here.
"""
import heapq
import random
import sys
from bisect import bisect_left

# ---------------------------------------------------------------------------
# The six structures, reused verbatim from implement-once-from-scratch
# (topic 125's examples.py) — this topic argues about this exact code, not a
# textbook's generic version of it.
# ---------------------------------------------------------------------------

_EMPTY = object()
_PERTURB_SHIFT = 5
_LOAD_FACTOR_THRESHOLD = 2 / 3


class HashMap:
    """Open-addressed hash map. Invariant: right after any insert, the load
    factor (filled slots / table size) never exceeds 2/3."""

    def __init__(self):
        self._size = 8
        self._slots = [_EMPTY] * self._size
        self._filled = 0
        self.resizes = 0

    def _probe(self, key):
        h = hash(key)
        mask = self._size - 1
        i = h & mask
        perturb = h
        while self._slots[i] is not _EMPTY and self._slots[i][0] != key:
            perturb >>= _PERTURB_SHIFT
            i = (i * 5 + perturb + 1) & mask
        return i

    def insert(self, key, value):
        i = self._probe(key)
        if self._slots[i] is _EMPTY:
            self._filled += 1
        self._slots[i] = (key, value)
        if self._filled / self._size > _LOAD_FACTOR_THRESHOLD:
            self._resize()

    def lookup(self, key):
        i = self._probe(key)
        if self._slots[i] is _EMPTY:
            raise KeyError(key)
        return self._slots[i][1]

    def _resize(self):
        old = [s for s in self._slots if s is not _EMPTY]
        self._size *= 2
        self._slots = [_EMPTY] * self._size
        self._filled = 0
        for key, value in old:
            i = self._probe(key)
            self._slots[i] = (key, value)
            self._filled += 1
        self.resizes += 1


class BinaryHeap:
    """heap[k] <= heap[2*k+1] and heap[k] <= heap[2*k+2] for all k."""

    def __init__(self):
        self._a = []

    def push(self, item):
        self._a.append(item)
        i = len(self._a) - 1
        while i > 0:
            parent = (i - 1) // 2
            if self._a[parent] <= self._a[i]:
                break
            self._a[parent], self._a[i] = self._a[i], self._a[parent]
            i = parent

    def pop(self):
        a = self._a
        last = a.pop()
        if not a:
            return last
        top, a[0] = a[0], last
        i, n = 0, len(a)
        while True:
            l, r = 2 * i + 1, 2 * i + 2
            smallest = i
            if l < n and a[l] < a[smallest]:
                smallest = l
            if r < n and a[r] < a[smallest]:
                smallest = r
            if smallest == i:
                break
            a[i], a[smallest] = a[smallest], a[i]
            i = smallest
        return top

    def __len__(self):
        return len(self._a)


class _BTreeNode:
    __slots__ = ("keys", "children", "leaf")

    def __init__(self, leaf=True):
        self.keys = []
        self.children = []
        self.leaf = leaf


class BTree:
    """A disk-oriented B-tree with branching factor t: every non-root node
    holds between t-1 and 2t-1 keys. Note: no delete/remove method exists."""

    def __init__(self, t=32):
        self.t = t
        self.root = _BTreeNode(leaf=True)

    def insert(self, key):
        root = self.root
        if len(root.keys) == 2 * self.t - 1:
            new_root = _BTreeNode(leaf=False)
            new_root.children.append(root)
            self._split_child(new_root, 0)
            self.root = new_root
        self._insert_nonfull(self.root, key)

    def _split_child(self, parent, i):
        t = self.t
        child = parent.children[i]
        sibling = _BTreeNode(leaf=child.leaf)
        sibling.keys = child.keys[t:]
        mid = child.keys[t - 1]
        child.keys = child.keys[: t - 1]
        if not child.leaf:
            sibling.children = child.children[t:]
            child.children = child.children[:t]
        parent.keys.insert(i, mid)
        parent.children.insert(i + 1, sibling)

    def _insert_nonfull(self, node, key):
        if node.leaf:
            i = bisect_left(node.keys, key)
            node.keys.insert(i, key)
            return
        i = bisect_left(node.keys, key)
        if len(node.children[i].keys) == 2 * self.t - 1:
            self._split_child(node, i)
            if key > node.keys[i]:
                i += 1
        self._insert_nonfull(node.children[i], key)

    def range_query(self, lo, hi):
        out = []
        self._range(self.root, lo, hi, out)
        return out

    def _range(self, node, lo, hi, out):
        i = 0
        n = len(node.keys)
        while i < n and node.keys[i] < lo:
            i += 1
        while i < n and node.keys[i] <= hi:
            if not node.leaf:
                self._range(node.children[i], lo, hi, out)
            out.append(node.keys[i])
            i += 1
        if not node.leaf:
            self._range(node.children[i], lo, hi, out)


def dijkstra_with_heap(graph, source):
    """The visited-set optimisation: once a node is popped, it is never
    re-explored as a source, even if a later edge would improve its distance."""
    dist = {source: 0}
    pq = [(0, source)]
    visited = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in visited:
            continue
        visited.add(u)
        for v, w in graph.get(u, ()):
            nd = d + w
            if v not in dist or nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist


def _brute_force_shortest_paths(graph, source):
    """Relaxation-until-fixpoint (Bellman-Ford shaped), the slow oracle —
    correct even with negative edges, as long as there's no negative cycle."""
    nodes = set(graph) | {v for edges in graph.values() for v, _ in edges}
    dist = {n: float("inf") for n in nodes}
    dist[source] = 0
    for _ in range(len(nodes)):
        changed = False
        for u, edges in graph.items():
            if dist[u] == float("inf"):
                continue
            for v, w in edges:
                if dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
                    changed = True
        if not changed:
            break
    return dist


def _make_graph(n, extra_edges, rng):
    graph = {i: [] for i in range(n)}
    for i in range(n - 1):
        graph[i].append((i + 1, rng.randrange(1, 10)))
    for _ in range(extra_edges):
        u, v = rng.randrange(n), rng.randrange(n)
        if u != v:
            graph[u].append((v, rng.randrange(1, 10)))
    return graph


class _Node:
    __slots__ = ("key", "value", "prev", "next")

    def __init__(self, key=None, value=None):
        self.key, self.value = key, value
        self.prev = self.next = None


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self._map = {}
        self._head = _Node()
        self._tail = _Node()
        self._head.next = self._tail
        self._tail.prev = self._head

    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_front(self, node):
        node.next = self._head.next
        node.prev = self._head
        self._head.next.prev = node
        self._head.next = node

    def get(self, key):
        if key not in self._map:
            return None
        node = self._map[key]
        self._unlink(node)
        self._push_front(node)
        return node.value

    def put(self, key, value):
        if key in self._map:
            node = self._map[key]
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return
        if len(self._map) >= self.capacity:
            lru = self._tail.prev
            self._unlink(lru)
            del self._map[lru.key]
        node = _Node(key, value)
        self._map[key] = node
        self._push_front(node)


def quickselect(arr, k):
    """Returns the k-th smallest element (0-indexed). Lomuto partition."""
    a = list(arr)
    lo, hi = 0, len(a) - 1
    while True:
        if lo == hi:
            return a[lo]
        pivot = a[hi]
        store = lo
        for i in range(lo, hi):
            if a[i] < pivot:
                a[store], a[i] = a[i], a[store]
                store += 1
        a[store], a[hi] = a[hi], a[store]
        if k == store:
            return a[store]
        elif k < store:
            hi = store - 1
        else:
            lo = store + 1


# ---------------------------------------------------------------------------
# This topic's own code: invariant checks, termination measurements, the
# edge-case table, and the failure-mode demonstrations.
# ---------------------------------------------------------------------------


def quickselect_counted(arr, k):
    """Identical algorithm to quickselect, instrumented to count how many
    times the loop body runs — the termination measure's actual value."""
    a = list(arr)
    lo, hi = 0, len(a) - 1
    iterations = 0
    while True:
        iterations += 1
        if lo == hi:
            return a[lo], iterations
        pivot = a[hi]
        store = lo
        for i in range(lo, hi):
            if a[i] < pivot:
                a[store], a[i] = a[i], a[store]
                store += 1
        a[store], a[hi] = a[hi], a[store]
        if k == store:
            return a[store], iterations
        elif k < store:
            hi = store - 1
        else:
            lo = store + 1


def _check_hash_map_invariant_never_exceeds_threshold():
    """Direct check of the resize invariant: after every single insert, the
    load factor never exceeds 2/3, checked at every step, not just at the end."""
    hm = HashMap()
    rng = random.Random(20)
    for i in range(5_000):
        hm.insert(rng.randrange(20_000), i)
        assert hm._filled / hm._size <= _LOAD_FACTOR_THRESHOLD, (
            f"invariant broken after insert {i}: load factor "
            f"{hm._filled / hm._size:.3f} exceeds {_LOAD_FACTOR_THRESHOLD:.3f}"
        )
    assert hm.resizes == 10, f"expected exactly 10 resizes over 5,000 pinned-seed inserts, got {hm.resizes}"
    return hm.resizes


def _measure_quickselect_duplicates_vs_random():
    """The termination measure still strictly shrinks on an all-duplicate
    array — by exactly one element per comparison tie — so the search is
    correct but visits far more states than on a random array of the same size."""
    n, k = 5_000, 2_500
    dup_arr = [7] * n
    _, dup_iterations = quickselect_counted(dup_arr, k)
    assert dup_iterations == n - k + 1 == 2501, (
        f"expected exactly 2501 iterations on an all-duplicate array of {n}, got {dup_iterations}"
    )

    rng = random.Random(21)
    rand_arr = [rng.randrange(n) for _ in range(n)]
    _, rand_iterations = quickselect_counted(rand_arr, k)
    assert rand_iterations == 19, f"expected 19 iterations on this pinned random array, got {rand_iterations}"

    ratio = round(dup_iterations / rand_iterations)
    assert ratio == 132, f"expected the ratio to round to 132, got {ratio}"

    return dup_iterations, rand_iterations


def _verify_heap_pop_empty_crashes():
    h = BinaryHeap()
    try:
        h.pop()
    except IndexError as e:
        return "IndexError", str(e)
    raise AssertionError("expected BinaryHeap().pop() on empty to raise IndexError")


def _verify_quickselect_empty_crashes():
    try:
        quickselect([], 0)
    except IndexError as e:
        return "IndexError", str(e)
    raise AssertionError("expected quickselect([], 0) to raise IndexError")


def _verify_lru_zero_capacity_crashes():
    cache = LRUCache(0)
    try:
        cache.put(1, 1)
    except AttributeError as e:
        return "AttributeError", str(e)
    raise AssertionError("expected LRUCache(0).put(...) to raise AttributeError")


def _verify_btree_has_no_delete():
    public_methods = {name for name in dir(BTree) if not name.startswith("_")}
    assert "delete" not in public_methods and "remove" not in public_methods, (
        f"expected BTree to have no delete/remove method, found: {sorted(public_methods)}"
    )
    return sorted(public_methods)


def _dijkstra_negative_edge_silent_wrong_answer():
    """The textbook counterexample shape: a negative edge that would correct a
    node's distance after that node has already been marked visited with a
    worse one. No crash, no infinite loop — node 3's distance is just wrong."""
    graph = {0: [(1, 1), (2, 2)], 1: [(3, 5)], 2: [(1, -100)], 3: []}
    got = dijkstra_with_heap(graph, 0)
    want = _brute_force_shortest_paths(graph, 0)
    assert got[3] == 6, f"expected this implementation to report node 3 at distance 6, got {got[3]}"
    assert want[3] == -93, f"expected the oracle to report node 3 at distance -93, got {want[3]}"
    assert got[0] == want[0] == 0
    return got, want


def _check_quickselect_still_correct_on_duplicates_and_empty_boundary():
    rng = random.Random(22)
    for _ in range(100):
        n = rng.randrange(1, 50)
        arr = [rng.randrange(10) for _ in range(n)]
        k = rng.randrange(n)
        assert quickselect(arr, k) == sorted(arr)[k]


def main():
    print(f"Python: {sys.version}")

    resizes = _check_hash_map_invariant_never_exceeds_threshold()
    print(f"hash map resize invariant: held after every insert across {resizes} resizes")

    dup_iterations, rand_iterations = _measure_quickselect_duplicates_vs_random()
    print(
        f"quickselect on 5,000 all-duplicates, k=2500: {dup_iterations} iterations; "
        f"on a random array of the same size: {rand_iterations} iterations "
        f"({dup_iterations / rand_iterations:.0f}x more)"
    )

    _check_quickselect_still_correct_on_duplicates_and_empty_boundary()

    heap_exc, heap_msg = _verify_heap_pop_empty_crashes()
    print(f"BinaryHeap().pop() on empty: {heap_exc}: {heap_msg!r}")

    qs_exc, qs_msg = _verify_quickselect_empty_crashes()
    print(f"quickselect([], 0): {qs_exc}: {qs_msg!r}")

    lru_exc, lru_msg = _verify_lru_zero_capacity_crashes()
    print(f"LRUCache(0).put(1, 1): {lru_exc}: {lru_msg!r}")

    btree_methods = _verify_btree_has_no_delete()
    print(f"BTree's public methods (no delete/remove): {btree_methods}")

    got, want = _dijkstra_negative_edge_silent_wrong_answer()
    print(f"Dijkstra with a negative edge: this implementation says node 3 is at distance {got[3]}, "
          f"oracle says {want[3]} — no crash, no infinite loop, just wrong")


if __name__ == "__main__":
    main()
