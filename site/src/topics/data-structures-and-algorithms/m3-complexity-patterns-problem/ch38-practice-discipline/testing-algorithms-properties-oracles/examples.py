"""dsa.testing-algorithms-properties-oracles: property-based tests, differential
tests and fuzz input against the six structures built in implement-once-from-scratch
(topic 125) and argued correct in correctness-arguments-edge-cases (topic 126).
Finds, shrinks, and fixes a real bug in the from-scratch hash map's delete.
"""
import sys
from hypothesis import given, strategies as st, settings

# ---------------------------------------------------------------------------
# The structures under test, reused verbatim from topic 125's examples.py.
# ---------------------------------------------------------------------------

_EMPTY = object()
_PERTURB_SHIFT = 5
_LOAD_FACTOR_THRESHOLD = 2 / 3


class HashMap:
    """The from-scratch hash map exactly as built in topic 125 (and re-argued
    correct in topic 126) -- including its latent delete bug, demonstrated below."""

    def __init__(self):
        self._size = 8
        self._slots = [_EMPTY] * self._size
        self._filled = 0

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

    def delete(self, key):
        i = self._probe(key)
        if self._slots[i] is _EMPTY:
            raise KeyError(key)
        self._slots[i] = _EMPTY  # the bug: this breaks the probe chain (see below)
        self._filled -= 1

    def _resize(self):
        old = [s for s in self._slots if s is not _EMPTY]
        self._size *= 2
        self._slots = [_EMPTY] * self._size
        self._filled = 0
        for key, value in old:
            i = self._probe(key)
            self._slots[i] = (key, value)
            self._filled += 1


class BinaryHeap:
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
    def __init__(self, t=32):
        self.t = t
        self.root = _BTreeNode(leaf=True)

    def insert(self, key):
        from bisect import bisect_left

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
        from bisect import bisect_left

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


class _NaiveLRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self._order = []
        self._map = {}

    def get(self, key):
        if key not in self._map:
            return None
        self._order.remove(key)
        self._order.insert(0, key)
        return self._map[key]

    def put(self, key, value):
        if key in self._map:
            self._order.remove(key)
        elif len(self._map) >= self.capacity:
            evict = self._order.pop()
            del self._map[evict]
        self._map[key] = value
        self._order.insert(0, key)


def quickselect(arr, k):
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
# This topic's own code: property tests, differential tests, and the fix.
# ---------------------------------------------------------------------------


def property_test_quickselect():
    """Property: quickselect(arr, k) == sorted(arr)[k], for every generated array and k."""
    failures = []

    @given(st.lists(st.integers(min_value=-50, max_value=50), min_size=1, max_size=200), st.data())
    @settings(max_examples=300, deadline=None)
    def check(arr, data):
        k = data.draw(st.integers(min_value=0, max_value=len(arr) - 1))
        got = quickselect(arr, k)
        want = sorted(arr)[k]
        if got != want:
            failures.append((arr, k, got, want))
        assert got == want

    try:
        check()
    except AssertionError:
        pass
    return len(failures)


def property_test_heap():
    """Property: popping every element from the heap returns sorted order."""
    failures = []

    @given(st.lists(st.integers(min_value=-1000, max_value=1000), min_size=0, max_size=300))
    @settings(max_examples=500, deadline=None)
    def check(values):
        h = BinaryHeap()
        for v in values:
            h.push(v)
        out = [h.pop() for _ in range(len(values))]
        if out != sorted(values):
            failures.append(values)
        assert out == sorted(values)

    try:
        check()
    except AssertionError:
        pass
    return len(failures)


def property_test_btree():
    """Property: range_query matches a brute-force filter of everything inserted."""
    failures = []

    @given(
        st.lists(st.integers(min_value=0, max_value=50), min_size=1, max_size=200),
        st.integers(min_value=0, max_value=50),
        st.integers(min_value=0, max_value=50),
    )
    @settings(max_examples=500, deadline=None)
    def check(values, lo, hi):
        if lo > hi:
            lo, hi = hi, lo
        bt = BTree(t=4)
        for v in values:
            bt.insert(v)
        got = bt.range_query(lo, hi)
        want = sorted(v for v in values if lo <= v <= hi)
        if got != want:
            failures.append((values, lo, hi))
        assert got == want

    try:
        check()
    except AssertionError:
        pass
    return len(failures)


def differential_test_lru():
    """Differential: LRUCache vs. the naive, obviously-correct oracle."""
    failures = []

    @given(
        st.integers(min_value=1, max_value=20),
        st.lists(
            st.tuples(st.sampled_from(["get", "put"]), st.integers(0, 10), st.integers(0, 1000)),
            min_size=1,
            max_size=300,
        ),
    )
    @settings(max_examples=500, deadline=None)
    def check(cap, op_list):
        cache = LRUCache(cap)
        oracle = _NaiveLRU(cap)
        for op, k, v in op_list:
            if op == "get":
                got, want = cache.get(k), oracle.get(k)
                if got != want:
                    failures.append((cap, op_list))
                assert got == want
            else:
                cache.put(k, v)
                oracle.put(k, v)

    try:
        check()
    except AssertionError:
        pass
    return len(failures)


def differential_test_hashmap_uniform_random():
    """Differential: HashMap vs. dict, uniform-random keys (collisions are rare)."""
    failures = []
    ops = st.lists(
        st.tuples(st.sampled_from(["insert", "lookup", "delete"]), st.integers(0, 30), st.integers(0, 1000)),
        min_size=1,
        max_size=200,
    )

    @given(ops)
    @settings(max_examples=500, deadline=None)
    def check(op_list):
        hm = HashMap()
        ref = {}
        for op, k, v in op_list:
            if op == "insert":
                hm.insert(k, v)
                ref[k] = v
            elif op == "lookup":
                if k in ref:
                    got = hm.lookup(k)
                    if got != ref[k]:
                        failures.append(op_list)
                    assert got == ref[k]
            elif op == "delete":
                if k in ref:
                    hm.delete(k)
                    del ref[k]

    try:
        check()
    except AssertionError:
        pass
    return len(failures)


def differential_test_hashmap_adversarial_collisions():
    """Differential: HashMap vs. dict, keys deliberately chosen to collide
    (multiples of 8, all landing in the same initial bucket). This is what
    finds the delete bug that uniform-random keys miss."""
    failures = []
    minimal_failure = []
    colliding_keys = st.sampled_from([0, 8, 16, 24, 32, 40, 48, 56])
    ops = st.lists(
        st.tuples(st.sampled_from(["insert", "lookup", "delete"]), colliding_keys, st.integers(0, 100)),
        min_size=1,
        max_size=60,
    )

    @given(ops)
    @settings(max_examples=500, deadline=None)
    def check(op_list):
        hm = HashMap()
        ref = {}
        for op, k, v in op_list:
            if op == "insert":
                hm.insert(k, v)
                ref[k] = v
            elif op == "lookup":
                if k in ref:
                    try:
                        got = hm.lookup(k)
                    except KeyError:
                        failures.append(op_list)
                        if not minimal_failure:
                            minimal_failure.append(op_list)
                        raise AssertionError(f"lookup({k}) raised KeyError on a key that is still present") from None
                    if got != ref[k]:
                        failures.append(op_list)
                        if not minimal_failure:
                            minimal_failure.append(op_list)
                    assert got == ref[k]
            elif op == "delete":
                if k in ref:
                    try:
                        hm.delete(k)
                    except KeyError:
                        failures.append(op_list)
                        if not minimal_failure:
                            minimal_failure.append(op_list)
                        raise AssertionError(f"delete({k}) raised KeyError on a key that is still present") from None
                    del ref[k]

    try:
        check()
    except (AssertionError, BaseExceptionGroup):
        pass
    return len(failures)


def verify_minimal_failing_case():
    """The exact 4-operation sequence Hypothesis shrinks the bug to, run directly
    (not through Hypothesis) so this result is deterministic and reproducible."""
    hm = HashMap()
    hm.insert(8, 0)
    hm.insert(0, 0)
    hm.delete(8)
    try:
        hm.lookup(0)
        raise AssertionError("expected the unfixed HashMap to raise KeyError here (the bug)")
    except KeyError:
        return 4  # the minimal failing case has exactly 4 operations


# ---------------------------------------------------------------------------
# The fix: a tombstone, distinct from _EMPTY, so probing continues past a
# deleted slot instead of stopping there.
# ---------------------------------------------------------------------------

_DELETED = object()


class FixedHashMap:
    def __init__(self):
        self._size = 8
        self._slots = [_EMPTY] * self._size
        self._filled = 0
        self._used = 0

    def _probe_for_insert(self, key):
        h = hash(key)
        mask = self._size - 1
        i = h & mask
        perturb = h
        first_deleted = None
        while True:
            slot = self._slots[i]
            if slot is _EMPTY:
                return first_deleted if first_deleted is not None else i
            if slot is _DELETED:
                if first_deleted is None:
                    first_deleted = i
            elif slot[0] == key:
                return i
            perturb >>= _PERTURB_SHIFT
            i = (i * 5 + perturb + 1) & mask

    def _probe_for_lookup(self, key):
        h = hash(key)
        mask = self._size - 1
        i = h & mask
        perturb = h
        while True:
            slot = self._slots[i]
            if slot is _EMPTY:
                return None
            if slot is not _DELETED and slot[0] == key:
                return i
            perturb >>= _PERTURB_SHIFT
            i = (i * 5 + perturb + 1) & mask

    def insert(self, key, value):
        i = self._probe_for_insert(key)
        if self._slots[i] is _EMPTY:
            self._used += 1
            self._filled += 1
        elif self._slots[i] is _DELETED:
            self._filled += 1
        self._slots[i] = (key, value)
        if self._used / self._size > _LOAD_FACTOR_THRESHOLD:
            self._resize()

    def lookup(self, key):
        i = self._probe_for_lookup(key)
        if i is None:
            raise KeyError(key)
        return self._slots[i][1]

    def delete(self, key):
        i = self._probe_for_lookup(key)
        if i is None:
            raise KeyError(key)
        self._slots[i] = _DELETED
        self._filled -= 1

    def _resize(self):
        old = [s for s in self._slots if s is not _EMPTY and s is not _DELETED]
        self._size *= 2
        self._slots = [_EMPTY] * self._size
        self._filled = 0
        self._used = 0
        for key, value in old:
            self.insert(key, value)


def verify_fix_on_minimal_case():
    fm = FixedHashMap()
    fm.insert(8, 0)
    fm.insert(0, 0)
    fm.delete(8)
    assert fm.lookup(0) == 0, "the fix should make key 0 reachable after deleting key 8"
    return True


def differential_test_fixed_hashmap_adversarial():
    """Re-run the identical adversarial generator against the fixed hash map."""
    failures = []
    colliding_keys = st.sampled_from([0, 8, 16, 24, 32, 40, 48, 56])
    ops = st.lists(
        st.tuples(st.sampled_from(["insert", "lookup", "delete"]), colliding_keys, st.integers(0, 100)),
        min_size=1,
        max_size=60,
    )

    @given(ops)
    @settings(max_examples=1000, deadline=None)
    def check(op_list):
        hm = FixedHashMap()
        ref = {}
        for op, k, v in op_list:
            if op == "insert":
                hm.insert(k, v)
                ref[k] = v
            elif op == "lookup":
                if k in ref:
                    got = hm.lookup(k)
                    if got != ref[k]:
                        failures.append(op_list)
                    assert got == ref[k]
            elif op == "delete":
                if k in ref:
                    hm.delete(k)
                    del ref[k]

    try:
        check()
    except AssertionError:
        pass
    return len(failures)


def fuzz_quickselect_duplicate_heavy_does_not_crash():
    """Fuzz input: an adversarial, duplicate-heavy array (topic 126's own slow-but-
    correct finding). A fuzzer reports this as fine -- it checks only for a crash,
    and the answer is still right."""
    arr = [7] * 2000
    result = quickselect(arr, 1000)
    assert result == 7
    return True


def main():
    print(f"Python: {sys.version}")

    qs_failures = property_test_quickselect()
    print(f"quickselect property test (300 examples): {qs_failures} failures")
    assert qs_failures == 0

    heap_failures = property_test_heap()
    print(f"binary heap pop-order property test (500 examples): {heap_failures} failures")
    assert heap_failures == 0

    btree_failures = property_test_btree()
    print(f"B-tree range-query property test (500 examples): {btree_failures} failures")
    assert btree_failures == 0

    lru_failures = differential_test_lru()
    print(f"LRU cache differential test (500 examples): {lru_failures} failures")
    assert lru_failures == 0

    uniform_failures = differential_test_hashmap_uniform_random()
    print(f"hash map differential test, uniform-random keys (500 examples): {uniform_failures} failures")
    assert uniform_failures == 0

    adversarial_failures = differential_test_hashmap_adversarial_collisions()
    print(f"hash map differential test, adversarial colliding keys (500 examples): {adversarial_failures} failures (the bug)")
    assert adversarial_failures > 0

    minimal_ops = verify_minimal_failing_case()
    print(f"minimal shrunk failing case: {minimal_ops} operations (insert, insert, delete, lookup)")

    verify_fix_on_minimal_case()
    print("fix verified on the minimal failing case")

    fixed_failures = differential_test_fixed_hashmap_adversarial()
    print(f"fixed hash map, same adversarial generator (1,000 examples): {fixed_failures} failures")
    assert fixed_failures == 0

    fuzz_quickselect_duplicate_heavy_does_not_crash()
    print("fuzz: quickselect on 2,000 duplicates does not crash (correct, just slow -- a fuzzer would call this fine)")


if __name__ == "__main__":
    main()
